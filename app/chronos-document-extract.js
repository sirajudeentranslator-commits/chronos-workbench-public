(function(root,factory){
 const api=factory();
 if(typeof module==="object"&&module.exports)module.exports=api;
 if(root)root.ChronosDocumentExtract=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
 "use strict";
 const VERSION="1.0.0",MAX_BYTES=25*1024*1024,MAX_ENTRIES=5000,MAX_OUTPUT=12*1024*1024;
 function decodeEntities(s){return String(s).replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi,(m,x)=>{if(x==="amp")return"&";if(x==="lt")return"<";if(x==="gt")return">";if(x==="quot")return'"';if(x==="apos")return"'";const n=x[0]==="#"?(x[1].toLowerCase()==="x"?parseInt(x.slice(2),16):parseInt(x.slice(1),10)):0;try{return n>0&&n<=0x10ffff?String.fromCodePoint(n):m;}catch{return m;}});}
 function paragraphText(xml){
  const paras=[],re=/<w:p(?:\s[^>]*)?>([\s\S]*?)<\/w:p>/gi;let m,offset=0,parts=[];
  while((m=re.exec(xml))){let p="",t;const tr=/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>|<w:tab\s*\/?>|<w:br\s*\/?>/gi;
   while((t=tr.exec(m[1])))p+=t[1]!==undefined?decodeEntities(t[1]):"\t";
   p=p.trim();if(!p)continue;
   const start=offset;parts.push(p);offset+=p.length+1;
   paras.push({paragraphIndex:paras.length+1,start,end:start+p.length,text:p});
  }
  return {text:parts.join("\n"),segments:paras};
 }
 async function inflate(bytes,format){
  if(typeof DecompressionStream!=="function")throw Error("This browser does not support the required document decompression API.");
  const ds=new DecompressionStream(format),writer=ds.writable.getWriter();
  const write=writer.write(bytes);const close=writer.close();
  const out=await new Response(ds.readable).arrayBuffer();await write;await close;return new Uint8Array(out);
 }
 async function zipEntries(bytes){
  const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);let eocd=-1;
  for(let p=bytes.length-22;p>=Math.max(0,bytes.length-65557);p--)if(v.getUint32(p,true)===0x06054b50){eocd=p;break;}
  if(eocd<0)throw Error("DOCX ZIP directory is missing or malformed.");
  const count=v.getUint16(eocd+10,true),central=v.getUint32(eocd+16,true);
  if(count>MAX_ENTRIES)throw Error("DOCX contains too many ZIP entries.");
  const entries=new Map();let p=central;
  for(let i=0;i<count;i++){
   if(v.getUint32(p,true)!==0x02014b50)throw Error("DOCX ZIP directory entry is malformed.");
   const flags=v.getUint16(p+8,true),method=v.getUint16(p+10,true),compressed=v.getUint32(p+20,true),uncompressed=v.getUint32(p+24,true);
   const nl=v.getUint16(p+28,true),el=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),local=v.getUint32(p+42,true);
   const name=new TextDecoder().decode(bytes.subarray(p+46,p+46+nl));
   if(flags&1)throw Error("Encrypted DOCX archives are not supported.");
   entries.set(name,{method,compressed,uncompressed,local});p+=46+nl+el+cl;
  }
  return entries;
 }
 async function extractDocx(bytes){
  const entries=await zipEntries(bytes),entry=entries.get("word/document.xml");
  if(!entry)throw Error("DOCX package has no word/document.xml part.");
  if(entry.uncompressed>MAX_OUTPUT)throw Error("DOCX main document exceeds the extraction output limit.");
  const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),p=entry.local;
  if(v.getUint32(p,true)!==0x04034b50)throw Error("DOCX local ZIP header is invalid.");
  const nl=v.getUint16(p+26,true),el=v.getUint16(p+28,true),start=p+30+nl+el,packed=bytes.subarray(start,start+entry.compressed);
  let raw;
  if(entry.method===0)raw=packed;
  else if(entry.method===8)raw=await inflate(packed,"deflate-raw");
  else throw Error("DOCX uses an unsupported ZIP compression method: "+entry.method);
  if(raw.length>MAX_OUTPUT)throw Error("DOCX extracted content exceeds the output limit.");
  const xml=new TextDecoder("utf-8",{fatal:true}).decode(raw),result=paragraphText(xml);
  if(!result.text.trim())throw Error("DOCX contains no extractable paragraph text.");
  return {format:"docx",text:result.text,segments:result.segments,warnings:["Paragraph locations refer to extracted Word paragraphs, not printed page positions. Tables, headers, footers, comments and tracked-change semantics are not yet included."],extractionVersion:VERSION};
 }
 function latin1(bytes){let out="";for(let i=0;i<bytes.length;i+=8192)out+=String.fromCharCode(...bytes.subarray(i,Math.min(i+8192,bytes.length)));return out;}
 function pdfString(raw){
  let out="";
  for(let i=0;i<raw.length;i++){
   let c=raw.charCodeAt(i);
   if(c===92){const n=raw[++i];if(n===undefined)break;
    if(n==="n")out+="\n";else if(n==="r")out+="\r";else if(n==="t")out+="\t";else if(n==="b")out+="\b";else if(n==="f")out+="\f";
    else if(n==="("||n===")"||n==="\\")out+=n;else if(n==="\r"){if(raw[i+1]==="\n")i++;}else if(n==="\n"){}else if(/[0-7]/.test(n)){let oct=n;for(let k=0;k<2&&/[0-7]/.test(raw[i+1]||"");k++)oct+=raw[++i];out+=String.fromCharCode(parseInt(oct,8)&255);}else out+=n;
   }else out+=raw[i];
  }
  return out;
 }
 function hexString(hex){
  const h=hex.replace(/\s/g,"");if(!h.length)return"";const even=h.length%2?h+"0":h;
  const bytes=[];for(let i=0;i<even.length;i+=2)bytes.push(parseInt(even.slice(i,i+2),16));
  if(bytes[0]===0xfe&&bytes[1]===0xff){let s="";for(let i=2;i+1<bytes.length;i+=2)s+=String.fromCharCode(bytes[i]*256+bytes[i+1]);return s;}
  return new TextDecoder("windows-1252").decode(new Uint8Array(bytes));
 }
 function textOperators(stream){
  const out=[];let i=0;
  while(i<stream.length){
   if(stream[i]==="("){
    let j=i+1,depth=1;
    while(j<stream.length&&depth){if(stream[j]==="\\"){j+=2;continue;}if(stream[j]==="(")depth++;else if(stream[j]===")")depth--;j++;}
    if(depth===0){const raw=stream.slice(i+1,j-1),tail=stream.slice(j,j+12);if(/^\s*Tj\b/.test(tail))out.push(pdfString(raw));}
    i=j;continue;
   }
   if(stream[i]==="<"&&stream[i+1]!=="<"){
    const j=stream.indexOf(">",i+1);if(j>i){const tail=stream.slice(j+1,j+14);if(/^\s*Tj\b/.test(tail))out.push(hexString(stream.slice(i+1,j)));i=j+1;continue;}
   }
   i++;
  }
  return out.join(" ").replace(/[ \t]+/g," ").trim();
 }
 async function extractPdf(bytes){
  const raw=latin1(bytes);
  if(!raw.startsWith("%PDF-"))throw Error("File does not have a PDF header.");
  if(/\/Encrypt\b/.test(raw))throw Error("Encrypted PDFs are not supported. Provide an authorized unencrypted copy.");
  const objects=new Map(),objRe=/(\d+)\s+\d+\s+obj\b([\s\S]*?)endobj/g;let m;
  while((m=objRe.exec(raw)))objects.set(Number(m[1]),m[2]);
  const streams=new Map();
  for(const [id,body] of objects){
   const sm=/<<(?:[\s\S]*?)>>\s*stream\r?\n([\s\S]*?)\r?\nendstream/.exec(body);if(!sm)continue;
   let data=Uint8Array.from(sm[1],c=>c.charCodeAt(0)&255);
   if(/\/FlateDecode\b/.test(body)){try{data=await inflate(data,"deflate");}catch{continue;}}
   else if(/\/(?:LZWDecode|DCTDecode|JPXDecode|CCITTFaxDecode)\b/.test(body))continue;
   streams.set(id,new TextDecoder("windows-1252").decode(data));
  }
  const pageIds=[],visited=new Set();
  const catalog=[...objects.entries()].find(([,body])=>/\/Type\s*\/Catalog\b/.test(body));
  function walkPages(id){
   if(visited.has(id))return;visited.add(id);
   const body=objects.get(id)||"";
   if(/\/Type\s*\/Page\b/.test(body)&&!/\/Type\s*\/Pages\b/.test(body)){pageIds.push(id);return;}
   const kids=/\/Kids\s*\[([\s\S]*?)\]/.exec(body);
   if(kids)for(const ref of kids[1].matchAll(/(\d+)\s+\d+\s+R/g))walkPages(Number(ref[1]));
  }
  if(catalog){const rootRef=/\/Pages\s+(\d+)\s+\d+\s+R/.exec(catalog[1]);if(rootRef)walkPages(Number(rootRef[1]));}
  if(!pageIds.length)for(const [id,body] of objects)if(/\/Type\s*\/Page\b/.test(body)&&!/\/Type\s*\/Pages\b/.test(body))pageIds.push(id);
  const pages=[];
  for(const id of pageIds){
   const body=objects.get(id)||"",refs=[];const arr=/\/Contents\s*\[([\s\S]*?)\]/.exec(body);
   if(arr){for(const r of arr[1].matchAll(/(\d+)\s+\d+\s+R/g))refs.push(Number(r[1]));}
   else {const one=/\/Contents\s+(\d+)\s+\d+\s+R/.exec(body);if(one)refs.push(Number(one[1]));}
   const pageText=refs.map(x=>textOperators(streams.get(x)||"")).filter(Boolean).join("\n").trim();
   if(pageText)pages.push({pageNumber:pageIds.indexOf(id)+1,pageObjectId:id,text:pageText});
  }
  if(!pages.length)throw Error("No extractable text was found. This may be a scanned/image-only PDF, a PDF using compressed object streams, or a font encoding this basic extractor cannot decode.");
  let text="",segments=[];
  for(const page of pages){if(text)text+="\n";const start=text.length;text+=page.text;segments.push({pageNumber:page.pageNumber,pageObjectId:page.pageObjectId,start,end:text.length,text:page.text});}
  if(text.length>MAX_OUTPUT)throw Error("PDF extracted text exceeds the output limit.");
  return {format:"pdf",text,segments,warnings:["PDF extraction is best-effort. Text operators and common Flate streams are supported; object streams, complex font ToUnicode maps, unusual encodings, annotations, tables and scanned-image OCR are not. Page references are based on parsed page objects. Verify extracted text against the preserved original PDF."],extractionVersion:VERSION};
 }
 async function extract(input){
  const name=String(input.fileName||"").toLowerCase(),type=String(input.mediaType||"").toLowerCase();
  const bytes=input.bytes instanceof Uint8Array?input.bytes:new Uint8Array(input.bytes);
  if(!bytes.length)throw Error("Evidence file is empty.");
  if(bytes.length>MAX_BYTES)throw Error("Document extraction limit is 25 MiB per file.");
  if(name.endsWith(".docx")||type==="application/vnd.openxmlformats-officedocument.wordprocessingml.document")return extractDocx(bytes);
  if(name.endsWith(".pdf")||type==="application/pdf")return extractPdf(bytes);
  if(type.startsWith("text/")||/\.(txt|md|csv|json|xml|html?)$/.test(name)||/application\/(json|xml)/.test(type)){
   const text=new TextDecoder("utf-8",{fatal:true}).decode(bytes);
   return {format:"text",text,segments:[{kind:"document",start:0,end:text.length,text}],warnings:[],extractionVersion:VERSION};
  }
  throw Error("Unsupported evidence format. Supported formats: PDF, DOCX and UTF-8 text.");
 }
 return {VERSION,extract,extractDocx,extractPdf};
});
