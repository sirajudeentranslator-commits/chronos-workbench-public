(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChronosInvestigation = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const VERSION = "0.1.0";
  const STANCES = new Set(["supports", "opposes", "neutral"]);
  const STRENGTHS = Object.freeze({ weak: 1, moderate: 2, strong: 3 });
  const TEST_OUTCOMES = new Set(["met", "not_met", "unknown"]);

  function requiredText(value, field) {
    if (typeof value !== "string" || !value.trim()) throw new Error(field + " must be a non-empty string.");
    return value.trim();
  }
  function uniqueId(value, field, seen) {
    const id = requiredText(value, field);
    if (seen.has(id)) throw new Error("Duplicate " + field + ": " + id);
    seen.add(id);
    return id;
  }
  function validateEvidence(evidence) {
    if (!Array.isArray(evidence) || evidence.length === 0) throw new Error("Provide at least one evidence item.");
    const ids = new Set();
    const normalized = evidence.map((item, index) => {
      if (!item || typeof item !== "object") throw new Error("Evidence item " + index + " must be an object.");
      const id = uniqueId(item.id, "evidence ID", ids);
      return { id, sourceId: requiredText(item.sourceId || id, "evidence sourceId"), label: typeof item.label === "string" && item.label.trim() ? item.label.trim() : id };
    });
    return { items: normalized, ids };
  }
  function normalizeAssessment(assessment, evidenceIds, seen) {
    if (!assessment || typeof assessment !== "object") throw new Error("Each evidence assessment must be an object.");
    const evidenceId = requiredText(assessment.evidenceId, "assessment evidenceId");
    if (!evidenceIds.has(evidenceId)) throw new Error("Assessment references unknown evidence: " + evidenceId);
    if (seen.has(evidenceId)) throw new Error("A hypothesis may assess each evidence item only once: " + evidenceId);
    seen.add(evidenceId);
    if (!STANCES.has(assessment.stance)) throw new Error("Assessment stance must be supports, opposes or neutral.");
    if (!Object.prototype.hasOwnProperty.call(STRENGTHS, assessment.strength)) throw new Error("Assessment strength must be weak, moderate or strong.");
    const rationale = requiredText(assessment.rationale, "assessment rationale");
    const result = { evidenceId, stance: assessment.stance, strength: assessment.strength, weight: STRENGTHS[assessment.strength], rationale };
    if (assessment.sourceLocation != null) {
      if (typeof assessment.sourceLocation !== "object" || Array.isArray(assessment.sourceLocation)) throw new Error("sourceLocation must be an object when supplied.");
      result.sourceLocation = { ...assessment.sourceLocation };
    }
    return result;
  }
  function normalizeTest(test, evidenceIds, seen) {
    if (!test || typeof test !== "object") throw new Error("Each falsification test must be an object.");
    const id = uniqueId(test.id, "test ID", seen);
    const outcome = test.outcome || "unknown";
    if (!TEST_OUTCOMES.has(outcome)) throw new Error("Test outcome must be met, not_met or unknown.");
    const evidence = Array.isArray(test.evidenceIds) ? [...new Set(test.evidenceIds.map(x => requiredText(x, "test evidenceId")))] : [];
    for (const evidenceId of evidence) if (!evidenceIds.has(evidenceId)) throw new Error("Test references unknown evidence: " + evidenceId);
    if (outcome !== "unknown" && evidence.length === 0) throw new Error("A completed test must cite at least one evidence item.");
    return { id, question: requiredText(test.question, "test question"), expectedObservation: requiredText(test.expectedObservation, "test expectedObservation"), outcome, evidenceIds: evidence, rationale: typeof test.rationale === "string" ? test.rationale.trim() : "" };
  }
  function normalizeHypothesis(hypothesis, evidenceIds, seenHypotheses) {
    if (!hypothesis || typeof hypothesis !== "object") throw new Error("Each hypothesis must be an object.");
    const id = uniqueId(hypothesis.id, "hypothesis ID", seenHypotheses);
    const assessmentSeen = new Set(), testSeen = new Set();
    const assessments = (hypothesis.assessments || []).map(a => normalizeAssessment(a, evidenceIds, assessmentSeen));
    const tests = (hypothesis.tests || []).map(t => normalizeTest(t, evidenceIds, testSeen));
    return { id, statement: requiredText(hypothesis.statement, "hypothesis statement"), assessments, tests };
  }
  function summarizeHypothesis(hypothesis, evidence) {
    let supportWeight = 0, oppositionWeight = 0;
    const assessed = new Set(), evidenceById = new Map(evidence.map(item => [item.id, item]));
    const supporting = [], opposing = [], neutral = [];
    for (const assessment of hypothesis.assessments) {
      assessed.add(assessment.evidenceId);
      const linked = evidenceById.get(assessment.evidenceId);
      const entry = { ...assessment, evidenceLabel: linked.label, sourceId: linked.sourceId };
      if (assessment.stance === "supports") { supportWeight += assessment.weight; supporting.push(entry); }
      else if (assessment.stance === "opposes") { oppositionWeight += assessment.weight; opposing.push(entry); }
      else neutral.push(entry);
    }
    const unassessedEvidenceIds = evidence.filter(item => !assessed.has(item.id)).map(item => item.id);
    const unknownTests = hypothesis.tests.filter(test => test.outcome === "unknown");
    const metTests = hypothesis.tests.filter(test => test.outcome === "met");
    const failedTests = hypothesis.tests.filter(test => test.outcome === "not_met");
    const status = supportWeight > 0 && oppositionWeight > 0 ? "mixed_evidence"
      : supportWeight > 0 ? "supporting_assessments_only"
      : oppositionWeight > 0 ? "opposing_assessments_only"
      : "insufficient_assessed_evidence";
    const sourceIds = [...new Set(hypothesis.assessments.map(a => evidenceById.get(a.evidenceId).sourceId))];
    return {
      id: hypothesis.id, statement: hypothesis.statement, status,
      supportWeight, oppositionWeight, netAssessmentWeight: supportWeight - oppositionWeight,
      supportingAssessments: supporting, opposingAssessments: opposing, neutralAssessments: neutral,
      assessedEvidenceCount: assessed.size, unassessedEvidenceIds,
      representedSourceCount: sourceIds.length, representedSourceIds: sourceIds,
      tests: hypothesis.tests,
      testSummary: { total: hypothesis.tests.length, met: metTests.length, notMet: failedTests.length, unknown: unknownTests.length },
      unresolvedTests: unknownTests, reviewRequired: true
    };
  }
  function analyzeCase(input) {
    if (!input || typeof input !== "object") throw new Error("A case analysis input is required.");
    const { items: evidence, ids: evidenceIds } = validateEvidence(input.evidence);
    if (!Array.isArray(input.hypotheses) || input.hypotheses.length === 0) throw new Error("Provide at least one hypothesis, including alternatives where appropriate.");
    const hypothesisIds = new Set();
    const hypotheses = input.hypotheses.map(h => normalizeHypothesis(h, evidenceIds, hypothesisIds));
    const results = hypotheses.map(h => summarizeHypothesis(h, evidence));
    const evidenceAssessmentCoverage = results.map(h => ({
      hypothesisId: h.id, assessedEvidenceCount: h.assessedEvidenceCount,
      totalEvidenceCount: evidence.length, unassessedEvidenceIds: h.unassessedEvidenceIds
    }));
    const missingEvidence = results.flatMap(h => h.unresolvedTests.map(test => ({
      hypothesisId: h.id, testId: test.id, question: test.question,
      expectedObservation: test.expectedObservation, currentStatus: "unknown",
      reason: "No outcome has been recorded for this test."
    })));
    return {
      engine: "CHRONOS structured hypothesis assessment", engineVersion: VERSION,
      generatedAt: new Date().toISOString(),
      method: "explicit_human_evidence_assessments_and_falsification_test_tracking",
      evidence: evidence.map(({ id, sourceId, label }) => ({ id, sourceId, label })),
      hypotheses: results, evidenceAssessmentCoverage, missingEvidence,
      limitations: [
        "This module does not read or interpret evidence text; an analyst must explicitly classify each evidence item and provide a rationale.",
        "Weights are transparent ordinal bookkeeping values, not probabilities, confidence scores or measurements of truth.",
        "Source IDs do not establish source independence, authenticity or reliability.",
        "A completed test records an analyst assessment, not an independently verified result.",
        "The output is decision support and does not establish causation or prove a hypothesis."
      ],
      reviewRequired: true
    };
  }
  return { VERSION, analyzeCase };
});
