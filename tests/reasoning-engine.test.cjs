"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const R=require("../app/chronos-reasoning.js");

test("builds a provenance-linked evidence graph across distinct sources",()=>{
 const r=R.build([
  {id:"c1",sourceId:"ev-a",sourceOffset:10,text:"Acme Corporation delivered 120 units on 2026-12-01."},
  {id:"c2",sourceId:"ev-b",sourceOffset:44,text:"Acme Corporation delivered 150 units on December 3, 2026."}
 ]);
 assert.equal(r.summary.claimCount,2);
 assert.equal(r.summary.relationshipCount,1);
 assert.equal(r.edges[0].type,"possible_conflict");
 assert.deepEqual(r.edges[0].sourceIds,["ev-a","ev-b"]);
 assert.equal(r.nodes[0].sourceOffset,10);
 assert.equal(r.timeline.length,2);
 assert.equal(r.timeline[0].date,"2026-12-01");
 assert.equal(r.timeline[1].date,"2026-12-03");
});

test("does not create cross-source graph edges for unrelated claims",()=>{
 const r=R.build([
  {id:"c1",sourceId:"a",text:"The railway station opened after extensive renovation."},
  {id:"c2",sourceId:"b",text:"A tropical cyclone formed over the southern ocean."}
 ]);
 assert.equal(r.edges.length,0);
});

test("does not mistake repeated claims within one source for independent relationships",()=>{
 const r=R.build([
  {id:"c1",sourceId:"a",text:"Acme Corporation delivered the shipment."},
  {id:"c2",sourceId:"a",text:"Acme Corporation delivered the shipment yesterday."}
 ]);
 assert.equal(r.edges.length,0);
});

test("review decisions preserve the original source text",()=>{
 const claim={id:"c1",sourceId:"ev-a",text:"Acme Corporation delivered 120 units."};
 const r=R.reviewClaim(claim,"amended","Human reviewer","Acme Corporation delivered approximately 120 units.");
 assert.equal(r.originalText,claim.text);
 assert.notEqual(r.reviewedText,r.originalText);
 assert.equal(r.sourceUnchanged,true);
 assert.throws(()=>R.reviewClaim(claim,"amended","Reviewer"," "),/replacement text/);
});

test("rejects malformed claims, duplicate IDs and excessive claim counts",()=>{
 assert.throws(()=>R.build([]),/at least one/);
 assert.throws(()=>R.build([{sourceId:"a",text:" "}]),/non-empty text/);
 assert.throws(()=>R.build([{id:"x",sourceId:"a",text:"First claim text."},{id:"x",sourceId:"b",text:"Second claim text."}]),/Duplicate/);
 assert.throws(()=>R.build([{id:"x",sourceId:"a",text:"Claim one."},{id:"y",sourceId:"b",text:"Claim two."}],{maxClaims:1}),/limit/);
});
