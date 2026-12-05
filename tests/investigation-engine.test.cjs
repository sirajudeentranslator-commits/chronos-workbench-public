"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const Investigation = require("../app/chronos-investigation.js");
const evidence = [
  { id: "ev-1", sourceId: "source-A", label: "Signed delivery record" },
  { id: "ev-2", sourceId: "source-B", label: "Warehouse log" },
  { id: "ev-3", sourceId: "source-C", label: "Interview transcript" }
];

test("separates supporting and opposing evidence without declaring truth", () => {
  const result = Investigation.analyzeCase({ evidence, hypotheses: [{
    id: "h-1", statement: "The shipment reached the warehouse on the recorded date.",
    assessments: [
      { evidenceId: "ev-1", stance: "supports", strength: "strong", rationale: "Signed receipt records arrival." },
      { evidenceId: "ev-2", stance: "opposes", strength: "moderate", rationale: "Warehouse log records no intake." }
    ], tests: []
  }] });
  const h = result.hypotheses[0];
  assert.equal(h.status, "mixed_evidence");
  assert.equal(h.supportWeight, 3);
  assert.equal(h.oppositionWeight, 2);
  assert.deepEqual(h.unassessedEvidenceIds, ["ev-3"]);
  assert.equal(result.reviewRequired, true);
  assert.ok(result.limitations.some(x => /not probabilities/.test(x)));
});

test("tracks falsification tests and explicitly identifies unresolved evidence gaps", () => {
  const result = Investigation.analyzeCase({ evidence, hypotheses: [{
    id: "h-2", statement: "The reported delivery was delayed by a transport disruption.",
    assessments: [],
    tests: [
      { id: "t-1", question: "Is there a carrier incident report?", expectedObservation: "A dated disruption notice", outcome: "unknown", evidenceIds: [] },
      { id: "t-2", question: "Does the dispatch log show a departure delay?", expectedObservation: "Dispatch later than scheduled", outcome: "met", evidenceIds: ["ev-2"], rationale: "The cited log records a late dispatch." }
    ]
  }] });
  assert.equal(result.hypotheses[0].testSummary.unknown, 1);
  assert.equal(result.hypotheses[0].testSummary.met, 1);
  assert.equal(result.missingEvidence.length, 1);
  assert.equal(result.missingEvidence[0].testId, "t-1");
});

test("does not collapse alternative hypotheses into a single winner", () => {
  const result = Investigation.analyzeCase({ evidence, hypotheses: [
    { id: "h-a", statement: "The shipment was delayed by weather.", assessments: [{ evidenceId: "ev-1", stance: "supports", strength: "weak", rationale: "The document mentions adverse weather." }], tests: [] },
    { id: "h-b", statement: "The shipment was delayed by a vehicle breakdown.", assessments: [{ evidenceId: "ev-2", stance: "supports", strength: "strong", rationale: "The log mentions a vehicle fault." }], tests: [] }
  ] });
  assert.equal(result.hypotheses.length, 2);
  assert.deepEqual(result.hypotheses.map(h => h.id), ["h-a", "h-b"]);
  assert.ok(result.hypotheses.every(h => h.reviewRequired));
  assert.equal(Object.hasOwn(result, "winner"), false);
});

test("rejects unknown evidence references and duplicate evidence IDs", () => {
  assert.throws(() => Investigation.analyzeCase({ evidence, hypotheses: [{ id: "h", statement: "A testable statement.", assessments: [{ evidenceId: "missing", stance: "supports", strength: "weak", rationale: "reason" }] }] }), /unknown evidence/);
  assert.throws(() => Investigation.analyzeCase({ evidence: [{ id: "x" }, { id: "x" }], hypotheses: [{ id: "h", statement: "A testable statement." }] }), /Duplicate evidence ID/);
});

test("requires a rationale and one assessment per evidence item per hypothesis", () => {
  assert.throws(() => Investigation.analyzeCase({ evidence, hypotheses: [{ id: "h", statement: "A testable statement.", assessments: [{ evidenceId: "ev-1", stance: "supports", strength: "weak", rationale: "" }] }] }), /rationale/);
  assert.throws(() => Investigation.analyzeCase({ evidence, hypotheses: [{ id: "h", statement: "A testable statement.", assessments: [
    { evidenceId: "ev-1", stance: "supports", strength: "weak", rationale: "first" },
    { evidenceId: "ev-1", stance: "opposes", strength: "strong", rationale: "second" }
  ] }] }), /only once/);
});

test("completed falsification tests must cite evidence", () => {
  assert.throws(() => Investigation.analyzeCase({ evidence, hypotheses: [{ id: "h", statement: "A testable statement.", tests: [{ id: "t", question: "Did it happen?", expectedObservation: "A record", outcome: "met", evidenceIds: [] }] }] }), /must cite/);
});
