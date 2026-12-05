(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChronosEngine = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const VERSION = "1.0.0";
  const NEGATIONS = new Set(["not", "never", "no", "neither", "without", "denies", "denied", "false"]);
  const STOP = new Set(["the","a","an","and","or","but","of","to","in","on","at","for","from","by","with","as","is","are","was","were","be","been","being","it","this","that","these","those","he","she","they","we","i","you","did","do","does","has","have","had","can","could","will","would","should","said","says","reported","according"]);
  const WORD = /[a-z0-9]+(?:['’-][a-z0-9]+)*/gi;

  function cleanText(value) {
    return String(value == null ? "" : value).replace(/\u0000/g, "").replace(/\r\n?/g, "\n").trim();
  }
  function words(text) {
    return (cleanText(text).toLowerCase().match(WORD) || []).map(x => x.replace(/[’']/g, ""));
  }
  function splitSentences(text) {
    const s = cleanText(text);
    if (!s) return [];
    return (s.match(/[^.!?\n]+(?:[.!?]+|$)/g) || []).map(x => x.trim()).filter(x => x.length >= 18);
  }
  function extractEntities(text) {
    const matches = cleanText(text).match(/\b(?:[A-Z][a-z]+(?:\s+(?:[A-Z][a-z]+|of|the|and)){0,3})\b/g) || [];
    const unique = [];
    for (const value of matches) {
      const v = value.trim();
      if (v.length > 1 && !unique.includes(v) && !/^(The|This|That|When|After|Before|However|According)$/.test(v)) unique.push(v);
    }
    return unique.slice(0, 40);
  }
  function extractDates(text) {
    const patterns = [
      /\b(?:\d{4}-\d{2}-\d{2})\b/g,
      /\b(?:\d{1,2}[/-]\d{1,2}[/-]\d{2,4})\b/g,
      /\b(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{1,2}(?:,?\s+\d{4})?\b/gi
    ];
    const out = [];
    for (const p of patterns) for (const m of cleanText(text).match(p) || []) if (!out.includes(m)) out.push(m);
    return out;
  }
  function extractNumbers(text) {
    const out = [];
    const re = /(?:[$€£₹]\s*)?\b\d+(?:[,.]\d+)*(?:\s?(?:%|percent|kg|g|km|miles?|hours?|days?|weeks?|months?|years?))?\b/gi;
    for (const m of cleanText(text).match(re) || []) if (!out.includes(m)) out.push(m);
    return out;
  }
  function fingerprint(sentence) {
    return words(sentence).filter(w => !STOP.has(w) && !NEGATIONS.has(w) && !/^\d+$/.test(w));
  }
  function similarity(a, b) {
    const A = new Set(fingerprint(a)), B = new Set(fingerprint(b));
    if (!A.size || !B.size) return 0;
    let overlap = 0;
    for (const x of A) if (B.has(x)) overlap++;
    return overlap / (A.size + B.size - overlap);
  }
  function polarity(sentence) {
    const w = words(sentence);
    return w.some(x => NEGATIONS.has(x)) ? "negative" : "positive";
  }
  function numericSignature(sentence) {
    return extractNumbers(sentence).map(x => x.replace(/[,$€£₹\s]/g, "").toLowerCase()).sort();
  }
  function analyze(documents, options) {
    const opts = options || {};
    const maxDocs = Number.isInteger(opts.maxDocuments) ? opts.maxDocuments : 30;
    const maxChars = Number.isInteger(opts.maxCharacters) ? opts.maxCharacters : 500000;
    if (!Array.isArray(documents) || documents.length === 0) throw new Error("Provide at least one evidence document.");
    if (documents.length > maxDocs) throw new Error("Document count exceeds the analysis limit of " + maxDocs + ".");
    let totalChars = 0;
    const seenIds = new Set();
    const normalized = documents.map((d, i) => {
      if (seenIds.has(d.id)) throw new Error("Duplicate evidence source ID: " + d.id);
      seenIds.add(d.id);
      if (!d || typeof d !== "object" || typeof d.id !== "string" || !d.id.trim()) throw new Error("Each source requires a stable evidence ID.");
      const text = cleanText(d.text);
      if (!text) throw new Error("Evidence source " + d.id + " contains no readable text.");
      totalChars += text.length;
      return { id: d.id, label: cleanText(d.label) || ("Evidence " + (i + 1)), text };
    });
    if (totalChars > maxChars) throw new Error("Combined extracted text exceeds the analysis limit of " + maxChars + " characters.");
    const claims = [];
    for (const doc of normalized) {
      const rawSentences = doc.text.match(/[^.!?\\n]+(?:[.!?]+|$)/g) || [];
      let cursor = 0;
      for (const rawSentence of rawSentences) {
        const sentence = rawSentence.trim();
        const leading = rawSentence.length - rawSentence.trimStart().length;
        const sourceOffset = cursor + leading;
        cursor += rawSentence.length;
        if (sentence.length < 18) continue;
        claims.push({
          id: "claim-" + (claims.length + 1),
          sourceId: doc.id,
          sourceLabel: doc.label,
          sourceOffset,
          text: sentence,
          polarity: polarity(sentence),
          entities: extractEntities(sentence),
          dates: extractDates(sentence),
          numbers: extractNumbers(sentence),
          reviewRequired: true
        });
      }
    }
    const contradictions = [], corroborations = [];
    for (let i = 0; i < claims.length; i++) {
      for (let j = i + 1; j < claims.length; j++) {
        const a = claims[i], b = claims[j];
        if (a.sourceId === b.sourceId) continue;
        const score = similarity(a.text, b.text);
        if (score < 0.62) continue;
        const numsA = numericSignature(a.text), numsB = numericSignature(b.text);
        const numericConflict = numsA.length > 0 && numsB.length > 0 && JSON.stringify(numsA) !== JSON.stringify(numsB);
        const polarityConflict = a.polarity !== b.polarity;
        if (numericConflict || polarityConflict) {
          contradictions.push({
            id: "conflict-" + (contradictions.length + 1),
            claimIds: [a.id, b.id],
            sourceIds: [a.sourceId, b.sourceId],
            type: numericConflict && polarityConflict ? "polarity_and_numeric_difference" : numericConflict ? "numeric_difference" : "polarity_difference",
            similarity: Number(score.toFixed(3)),
            explanation: numericConflict ? "Similar wording contains different extracted numeric values." : "Similar wording differs in negation or polarity.",
            reviewRequired: true
          });
        } else {
          corroborations.push({
            id: "corroboration-" + (corroborations.length + 1),
            claimIds: [a.id, b.id],
            sourceIds: [a.sourceId, b.sourceId],
            similarity: Number(score.toFixed(3)),
            explanation: "Similar wording appears in separate sources; this is a corroboration candidate, not proof of truth.",
            reviewRequired: true
          });
        }
      }
    }
    const sourceMap = new Map(normalized.map(d => [d.id, d.label]));
    const entityIndex = {};
    for (const claim of claims) for (const entity of claim.entities) {
      if (!entityIndex[entity]) entityIndex[entity] = [];
      entityIndex[entity].push({ claimId: claim.id, sourceId: claim.sourceId });
    }
    return {
      engine: "CHRONOS deterministic evidence analysis",
      engineVersion: VERSION,
      generatedAt: new Date().toISOString(),
      method: "heuristic_sentence_extraction_and_cross_source_similarity",
      limitations: [
        "This engine uses deterministic text heuristics, not a language model or legal/forensic examiner.",
        "Automated claim candidates are not verified facts.",
        "Possible contradictions and corroborations are review leads and may be false positives or false negatives.",
        "Text extraction is performed before analysis; binary PDF, image, audio and video extraction is not included.",
        "Similarity scores are lexical heuristics, not calibrated probabilities or confidence in truth."
      ],
      sources: normalized.map(d => ({ id: d.id, label: d.label, characterCount: d.text.length })),
      summary: {
        sourceCount: normalized.length,
        candidateClaimCount: claims.length,
        possibleContradictionCount: contradictions.length,
        possibleCorroborationCount: corroborations.length,
        extractedEntityCount: Object.keys(entityIndex).length,
        dateMentionCount: claims.reduce((n, c) => n + c.dates.length, 0),
        numericMentionCount: claims.reduce((n, c) => n + c.numbers.length, 0)
      },
      claims,
      contradictions,
      corroborations,
      entityIndex,
      sourceLabels: Object.fromEntries(sourceMap)
    };
  }
  return { VERSION, analyze, splitSentences, extractEntities, extractDates, extractNumbers, similarity };
});
