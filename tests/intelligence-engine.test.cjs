"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const Engine = require("../app/chronos-engine.js");

test("extracts candidate claims with source provenance, entities, dates and numbers", () => {
  const result = Engine.analyze([{id:"ev-1",label:"Report A",text:"Acme Corporation shipped 120 units on 2026-12-01. The delivery was recorded by Maya Singh."}]);
  assert.equal(result.summary.sourceCount, 1);
  assert.ok(result.claims.length >= 1);
  assert.equal(result.claims[0].sourceId, "ev-1");
  assert.ok(result.claims.some(c => c.entities.includes("Acme Corporation")));
  assert.ok(result.claims.some(c => c.dates.includes("2026-12-01")));
  assert.ok(result.claims.some(c => c.numbers.includes("120")));
  assert.equal(result.claims[0].reviewRequired, true);
});

test("flags cross-source polarity differences as possible contradictions", () => {
  const result = Engine.analyze([
    {id:"ev-a",label:"A",text:"The shipment arrived at the central warehouse on Monday."},
    {id:"ev-b",label:"B",text:"The shipment did not arrive at the central warehouse on Monday."}
  ]);
  assert.equal(result.contradictions.length, 1);
  assert.equal(result.contradictions[0].type, "polarity_difference");
  assert.deepEqual(result.contradictions[0].sourceIds, ["ev-a","ev-b"]);
  assert.equal(result.contradictions[0].reviewRequired, true);
});

test("flags different numbers in otherwise similar cross-source claims", () => {
  const result = Engine.analyze([
    {id:"ev-a",label:"A",text:"The contract specifies delivery of 120 units to the central warehouse."},
    {id:"ev-b",label:"B",text:"The contract specifies delivery of 150 units to the central warehouse."}
  ]);
  assert.equal(result.contradictions.length, 1);
  assert.equal(result.contradictions[0].type, "numeric_difference");
});

test("records similar cross-source statements as corroboration candidates, not facts", () => {
  const result = Engine.analyze([
    {id:"ev-a",label:"A",text:"The committee approved the revised safety plan."},
    {id:"ev-b",label:"B",text:"The committee approved the revised safety plan yesterday."}
  ]);
  assert.equal(result.corroborations.length, 1);
  assert.match(result.corroborations[0].explanation, /not proof of truth/);
});

test("does not compare claims from the same source as independent corroboration", () => {
  const result = Engine.analyze([
    {id:"ev-a",label:"A",text:"The committee approved the revised safety plan. The committee approved the revised safety plan yesterday."}
  ]);
  assert.equal(result.corroborations.length, 0);
  assert.equal(result.contradictions.length, 0);
});

test("rejects missing sources, empty text, duplicate IDs and oversized input", () => {
  assert.throws(() => Engine.analyze([]), /at least one/);
  assert.throws(() => Engine.analyze([{id:"ev-a",text:"  "}]), /no readable text/);
  assert.throws(() => Engine.analyze([{id:"ev-a",text:"A sufficiently long sentence exists here."},{id:"ev-a",text:"Another sufficiently long sentence exists here."}]), /duplicate/i);
  assert.throws(() => Engine.analyze([{id:"ev-a",text:"x".repeat(40)}], {maxCharacters:10}), /exceeds/);
});


test("extracted candidate claims retain stable source character offsets",()=>{
 const r=Engine.analyze([{id:"ev-offset",label:"offset.txt",text:"Introductory evidence statement with enough words. Second evidence statement also contains enough words."}]);
 assert.equal(r.claims.length,2);
 assert.equal(r.claims[0].sourceOffset,0);
 assert.ok(r.claims[1].sourceOffset>r.claims[0].sourceOffset);
});
