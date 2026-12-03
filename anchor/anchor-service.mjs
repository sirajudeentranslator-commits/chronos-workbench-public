import http from "node:http";
import {promises as fs} from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {createHash,generateKeyPairSync,sign,verify,randomUUID,timingSafeEqual} from "node:crypto";

const ZERO="0".repeat(64);
const b64u=b=>Buffer.from(b).toString("base64url");
const digest=b=>createHash("sha256").update(b).digest("hex");
const safeEqual=(a,b)=>{const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y);};
const json=(res,code,obj)=>{res.writeHead(code,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"});res.end(JSON.stringify(obj));};
async function readBody(req){let raw="";for await(const chunk of req){raw+=chunk;if(raw.length>8192)throw Object.assign(Error("Request too large"),{status:413});}try{return JSON.parse(raw);}catch{throw Object.assign(Error("Invalid JSON"),{status:400});}}
export async function createAnchorServer({dataDir,token,workspaceId,logId="main",corsOrigin="https://chronos.invalid"}){
 if(!dataDir||!token||token.length<32||!workspaceId||!logId)throw Error("dataDir, a 32+ character token, workspaceId and logId are required");
 await fs.mkdir(dataDir,{recursive:true,mode:0o700});
 const privatePath=path.join(dataDir,"anchor-private.pem"),publicPath=path.join(dataDir,"anchor-public.pem"),logPath=path.join(dataDir,"checkpoints.jsonl");
 let privatePem,publicPem;
 try{[privatePem,publicPem]=await Promise.all([fs.readFile(privatePath,"utf8"),fs.readFile(publicPath,"utf8")]);}
 catch{
  const pair=generateKeyPairSync("ed25519",{privateKeyEncoding:{type:"pkcs8",format:"pem"},publicKeyEncoding:{type:"spki",format:"pem"}});
  privatePem=pair.privateKey;publicPem=pair.publicKey;
  await fs.writeFile(privatePath,privatePem,{mode:0o600,flag:"wx"});await fs.writeFile(publicPath,publicPem,{mode:0o644,flag:"wx"});
 }
 const privateKey=Buffer.from(privatePem),publicKey=Buffer.from(publicPem);
 let rows=[];
 try{const raw=await fs.readFile(logPath,"utf8");rows=raw.split("\n").filter(Boolean).map(line=>JSON.parse(line));}
 catch(e){if(e.code!=="ENOENT")throw Error("Anchor log cannot be read safely: "+e.message);}
 const keyFor=(w,l)=>w+"\\u0000"+l;
 const latestByKey=new Map();
 for(const row of rows){
  if(!row||typeof row.key!=="string"||!row.receipt?.payload||!row.receipt?.signature)throw Error("Malformed persisted anchor row.");
  const bytes=Buffer.from(row.receipt.payload,"base64url");
  if(!verify(null,bytes,publicKey,Buffer.from(row.receipt.signature,"base64url")))throw Error("Persisted receipt signature invalid.");
  const p=JSON.parse(bytes.toString("utf8"));if(row.key!==keyFor(workspaceId,logId)||p.workspaceId!==workspaceId||p.logId!==logId)throw Error("Persisted checkpoint identity mismatch.");const prior=latestByKey.get(row.key);
  if(p.previousReceiptHash!==(prior?prior.receiptHash:ZERO)||p.seq!==(prior?prior.seq+1:1)||p.previousEventHash!==(prior?prior.eventHash:ZERO))throw Error("Persisted checkpoint continuity failure.");
  latestByKey.set(row.key,{...p,receiptHash:digest(bytes),receipt:row.receipt});
 }
 let queue=Promise.resolve();
 const keyFor=(w,l)=>w+"\u0000"+l;
 const server=http.createServer(async(req,res)=>{
  res.setHeader("Access-Control-Allow-Origin",corsOrigin);
  res.setHeader("Vary","Origin");
  res.setHeader("Access-Control-Allow-Headers","Authorization, Content-Type");
  res.setHeader("Access-Control-Allow-Methods","GET, POST, OPTIONS");
  if(req.method==="OPTIONS"){res.writeHead(204);return res.end();}
  if(req.url==="/health"&&req.method==="GET")return json(res,200,{ok:true});
  const auth=req.headers.authorization||"";
  if(!auth.startsWith("Bearer ")||!safeEqual(auth.slice(7),token))return json(res,401,{error:"Unauthorized"});
  try{
   const url=new URL(req.url,"http://localhost");
   if(url.pathname==="/v1/info"&&req.method==="GET")return json(res,200,{algorithm:"Ed25519",publicKey:publicPem,workspaceId,logId});
   if(url.pathname==="/v1/checkpoints/latest"&&req.method==="GET"){
    if(url.searchParams.get("workspaceId")!==workspaceId||url.searchParams.get("logId")!==logId)return json(res,403,{error:"Unknown workspace or log"});
    const latest=latestByKey.get(keyFor(workspaceId,logId));
    return json(res,200,{receipt:latest?.receipt||null});
   }
   if(url.pathname==="/v1/checkpoints"&&req.method==="POST"){
    const body=await readBody(req);
    if(body.workspaceId!==workspaceId||body.logId!==logId)return json(res,403,{error:"Unknown workspace or log"});
    if(!Number.isSafeInteger(body.seq)||body.seq<1||![body.eventHash,body.previousEventHash].every(x=>typeof x==="string"&&/^[a-f0-9]{64}$/.test(x)))return json(res,400,{error:"Invalid checkpoint fields"});
    const key=keyFor(workspaceId,logId);
    const action=async()=>{
     const prior=latestByKey.get(key);
     if(prior&&body.seq===prior.seq&&body.eventHash===prior.eventHash&&body.previousEventHash===prior.previousEventHash)return json(res,200,{receipt:prior.receipt,idempotent:true});
     if(body.seq!==(prior?prior.seq+1:1))return json(res,409,{error:"Checkpoint sequence is not the next expected sequence"});
     if(body.previousEventHash!==(prior?prior.eventHash:ZERO))return json(res,409,{error:"Event-chain predecessor does not match independent checkpoint"});
     const payload={receiptId:randomUUID(),workspaceId,logId,seq:body.seq,eventHash:body.eventHash,previousEventHash:body.previousEventHash,previousReceiptHash:prior?prior.receiptHash:ZERO,issuedAt:new Date().toISOString()};
     const bytes=Buffer.from(JSON.stringify(payload)),receipt={payload:b64u(bytes),signature:b64u(sign(null,bytes,privateKey))};
     const row={key,receipt};
     const handle=await fs.open(logPath,"a",0o600);try{await handle.write(JSON.stringify(row)+"\n");await handle.sync();}finally{await handle.close();}
     latestByKey.set(key,{...payload,receiptHash:digest(bytes),receipt});
     return json(res,201,{receipt});
    };
    const next=queue.then(action);queue=next.catch(()=>{});return await next;
   }
   return json(res,404,{error:"Not found"});
  }catch(e){return json(res,e.status||500,{error:e.message||"Internal error"});}
 });
 return {server,publicKeyPem:publicPem,listen:(port=Number(process.env.PORT||8787),host="0.0.0.0")=>new Promise((resolve,reject)=>{server.once("error",reject);server.listen(port,host,()=>resolve(server.address()));}),close:()=>new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()))};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const config={dataDir:process.env.CHRONOS_ANCHOR_DATA_DIR||"./anchor-data",token:process.env.CHRONOS_ANCHOR_TOKEN,workspaceId:process.env.CHRONOS_ANCHOR_WORKSPACE_ID,logId:process.env.CHRONOS_ANCHOR_LOG_ID||"main",corsOrigin:process.env.CHRONOS_CORS_ORIGIN};
 if(!config.corsOrigin)throw Error("Set CHRONOS_CORS_ORIGIN to the exact CHRONOS application origin.");
 const app=await createAnchorServer(config),address=await app.listen();
 process.stdout.write("CHRONOS anchor listening on "+JSON.stringify(address)+"\nPublic key:\n"+app.publicKeyPem+"\n");
}