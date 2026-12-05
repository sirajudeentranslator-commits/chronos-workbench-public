"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const E=require("../app/chronos-document-extract.js");
const zlib=require("node:zlib");
function zipStored(name,content){
 const enc=new TextEncoder(),n=enc.encode(name),d=enc.encode(content),crc=0;
 const local=new Uint8Array(30+n.length+d.length),v=new DataView(local.buffer);
 v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint32(14,crc,true);v.setUint32(18,d.length,true);v.setUint32(22,d.length,true);v.setUint16(26,n.length,true);local.set(n,30);local.set(d,30+n.length);
 const central=new Uint8Array(46+n.length),c=new DataView(central.buffer);c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint32(20,d.length,true);c.setUint32(24,d.length,true);c.setUint16(28,n.length,true);central.set(n,46);
 const end=new Uint8Array(22),e=new DataView(end.buffer);e.setUint32(0,0x06054b50,true);e.setUint16(8,1,true);e.setUint16(10,1,true);e.setUint32(12,central.length,true);e.setUint32(16,local.length,true);
 const all=new Uint8Array(local.length+central.length+end.length);all.set(local);all.set(central,local.length);all.set(end,local.length+central.length);return all;
}
test("extracts DOCX paragraphs with stable paragraph offsets",async()=>{
 const xml='<?xml version="1.0"?><w:document xmlns:w="x"><w:body><w:p><w:r><w:t>First paragraph evidence.</w:t></w:r></w:p><w:p><w:r><w:t>Second &amp; final paragraph.</w:t></w:r></w:p></w:body></w:document>';
 const r=await E.extractDocx(zipStored("word/document.xml",xml));
 assert.equal(r.format,"docx");assert.match(r.text,/First paragraph evidence\.\nSecond & final paragraph\./);
 assert.equal(r.segments.length,2);assert.equal(r.segments[1].paragraphIndex,2);assert.equal(r.text.slice(r.segments[1].start,r.segments[1].end),r.segments[1].text);
});
test("extracts text from a simple uncompressed PDF page with page provenance",async()=>{
 const pdf="%PDF-1.4\n1 0 obj << /Type /Page /Contents 2 0 R >> endobj\n2 0 obj << /Length 48 >> stream\nBT (Evidence on page one.) Tj ET\nendstream endobj\n%%EOF";
 const r=await E.extractPdf(new TextEncoder().encode(pdf));
 assert.equal(r.format,"pdf");assert.match(r.text,/Evidence on page one/);assert.equal(r.segments[0].pageNumber,1);
});
test("rejects encrypted and unrecognized PDFs",async()=>{
 await assert.rejects(()=>E.extractPdf(new TextEncoder().encode("%PDF-1.4 /Encrypt 8 0 R")),/Encrypted/);
 await assert.rejects(()=>E.extractPdf(new TextEncoder().encode("%PDF-1.4 %%EOF")),/No extractable text/);
});
test("rejects unsupported and empty input",async()=>{
 await assert.rejects(()=>E.extract({fileName:"scan.png",bytes:new Uint8Array([1])}),/Unsupported/);
 await assert.rejects(()=>E.extract({fileName:"a.txt",bytes:new Uint8Array([])}),/empty/);
});


function zipDeflated(name,content){
 const enc=new TextEncoder(),n=enc.encode(name),raw=enc.encode(content),packed=zlib.deflateRawSync(raw);
 const local=new Uint8Array(30+n.length+packed.length),v=new DataView(local.buffer);
 v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(8,8,true);v.setUint32(18,packed.length,true);v.setUint32(22,raw.length,true);v.setUint16(26,n.length,true);local.set(n,30);local.set(packed,30+n.length);
 const central=new Uint8Array(46+n.length),c=new DataView(central.buffer);c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(10,8,true);c.setUint32(20,packed.length,true);c.setUint32(24,raw.length,true);c.setUint16(28,n.length,true);central.set(n,46);
 const end=new Uint8Array(22),e=new DataView(end.buffer);e.setUint32(0,0x06054b50,true);e.setUint16(8,1,true);e.setUint16(10,1,true);e.setUint32(12,central.length,true);e.setUint32(16,local.length,true);
 const all=new Uint8Array(local.length+central.length+end.length);all.set(local);all.set(central,local.length);all.set(end,local.length+central.length);return all;
}
test("extracts DEFLATE-compressed DOCX document parts",async()=>{
 const xml='<w:document><w:body><w:p><w:r><w:t>Compressed Word evidence paragraph.</w:t></w:r></w:p></w:body></w:document>';
 const r=await E.extractDocx(zipDeflated("word/document.xml",xml));
 assert.match(r.text,/Compressed Word evidence paragraph/);
});
test("extracts FlateDecode-compressed PDF page content",async()=>{
 const content=Buffer.from("BT (Flate compressed PDF evidence.) Tj ET\\n");
 const packed=zlib.deflateSync(content);
 const prefix=Buffer.from("%PDF-1.4\\n1 0 obj << /Type /Page /Contents 2 0 R >> endobj\\n2 0 obj << /Length "+packed.length+" /Filter /FlateDecode >> stream\\n","latin1");
 const suffix=Buffer.from("\\nendstream endobj\\n%%EOF","latin1");
 const r=await E.extractPdf(new Uint8Array(Buffer.concat([prefix,packed,suffix])));
 assert.match(r.text,/Flate compressed PDF evidence/);
});
