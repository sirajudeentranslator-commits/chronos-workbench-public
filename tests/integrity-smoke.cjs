"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const {IDBFactory}=require("fake-indexeddb");
const html=fs.readFileSync("app/index.html","utf8"),match=html.match(/<script>([\s\S]*)<\/script>/);
assert(match,"app script found");
class Element{
 constructor(id){this.id=id;this._html="";this.children=[];this.textContent="";this.className="";this.value="";this.files=[];this.selectedOptions=[];this.hidden=false;this.dataset={};this.disabled=false;}
 set innerHTML(v){this._html=String(v);this.children=[];} get innerHTML(){return this._html;}
 append(x){this.children.push(x);} click(){} querySelector(){return {disabled:false};}
}
async function tab(){
 const els=new Map(),document={getElementById(id){if(!els.has(id))els.set(id,new Element(id));return els.get(id);},createElement(){return new Element("");}};
 const sb={document,indexedDB:new IDBFactory(),crypto:crypto.webcrypto,TextEncoder,Uint8Array,ArrayBuffer,Blob,File,atob,btoa,setTimeout,clearTimeout,console,URL:{createObjectURL(){return "blob:test";},revokeObjectURL(){}}};
 vm.createContext(sb);vm.runInContext(match[1],sb);
 for(let i=0;i<200&&!/ready|unavailable/.test(document.getElementById("status").textContent);i++)await new Promise(r=>setTimeout(r,5));
 assert.match(document.getElementById("status").textContent,/Local workbench ready/);
 const api=vm.runInContext("({createCase,addEvidence,addRecord,all,one,localVerify,hash,db,render})",sb);
 return {api,dom:document};
}
const file=(s,name="evidence.txt")=>new File([s],name,{type:"text/plain"});
(async()=>{
 let passed=0;
 const ok=(name,condition)=>{assert.ok(condition,name);passed++;console.log("PASS",name);};
 {
  const t=await tab();await t.api.createCase("Case A","Scope");const c=(await t.api.all("cases"))[0];
  await t.api.addEvidence(file("original evidence"),c.id);
  const e=(await t.api.all("evidence"))[0];
  await t.api.addRecord("observation","Observed","Recorded fact",[e.id],c.id);
  ok("normal case/evidence/record chain verifies",(await t.api.localVerify()).ok);
 }
 {
  const t=await tab();await t.api.createCase("Case A","");const c=(await t.api.all("cases"))[0];
  await t.api.addEvidence(file("bytes"),c.id);const e=(await t.api.all("evidence"))[0];
  e.bytes=await file("forged").arrayBuffer();e.size=e.bytes.byteLength;e.sha256=await t.api.hash(e.bytes);
  let tx=t.api.db.transaction("evidence","readwrite");tx.objectStore("evidence").put(e);
  await new Promise((r,j)=>{tx.oncomplete=r;tx.onabort=()=>j(tx.error);});
  ok("bytes plus replacement digest are detected",(await t.api.localVerify()).ok===false);
 }
 {
  const t=await tab();await t.api.createCase("Case A","");const c=(await t.api.all("cases"))[0];
  let rejected=false;try{await t.api.addRecord("conclusion","Unsupported","No source",[],c.id);}catch(e){rejected=/supporting evidence/.test(e.message);}
  ok("unsupported conclusion rejected",rejected);
 }
 {
  const t=await tab();ok("empty database cannot verify",(await t.api.localVerify()).ok===false);
 }
 {
  const t=await tab();await t.api.createCase("Case A","");const c=(await t.api.all("cases"))[0];
  await t.api.addEvidence(file("source"),c.id);const r=(await t.api.all("records"))[0];
  const rec={id:"x",caseId:c.id,type:"observation",title:"Tamper",body:"Changed",evidenceIds:[],meta:{},createdAt:new Date().toISOString()};
  let tx=t.api.db.transaction(["records","events","meta"],"readwrite");tx.objectStore("records").put(rec);
  await new Promise((r,j)=>{tx.oncomplete=r;tx.onabort=()=>j(tx.error);});
  ok("record content tampering is detected",(await t.api.localVerify()).ok===false);
 }
 console.log("TOTAL",passed,"PASS");
})().catch(e=>{console.error(e);process.exitCode=1;});
