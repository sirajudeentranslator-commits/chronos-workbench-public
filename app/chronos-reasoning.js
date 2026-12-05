(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ChronosReasoning = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const VERSION = "2.0.0";
  const NEGATION = /\b(?:not|never|no|neither|without|denied|denies|false)\b/i;
  const WORDS = /\b[a-z0-9]{3,}\b/gi;
  const MONTHS = {jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12};
  const STOP = new Set(["the","and","for","with","from","that","this","was","were","has","had","have","into","onto","its","their","they","them","then","than","but","not","did","does","are","was","will","would","could","should"]);

  function tokens(text) {
    return (String(text || "").toLowerCase().match(WORDS) || []).filter(w => !STOP.has(w));
  }
  function overlap(a,b) {
    const A = new Set(tokens(a)), B = new Set(tokens(b));
    if (!A.size || !B.size) return 0;
    let n = 0;
    for (const x of A) if (B.has(x)) n++;
    return n / (A.size + B.size - n);
  }
  function dateMentions(text) {
    const s = String(text || ""), found = [];
    const add = (raw, iso, start) => {
      if (!found.some(x => x.start === start && x.raw === raw)) found.push({raw, iso, start, end:start+raw.length});
    };
    for (const m of s.matchAll(/\b(20\d{2})-(\d{2})-(\d{2})\b/g)) {
      const y=+m[1], mo=+m[2], d=+m[3], dt=new Date(Date.UTC(y,mo-1,d));
      if (dt.getUTCFullYear()===y && dt.getUTCMonth()===mo-1 && dt.getUTCDate()===d) add(m[0],m[0],m.index);
    }
    for (const m of s.matchAll(/\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+(\d{1,2}),?\s+(20\d{2})\b/gi)) {
      const mo=MONTHS[m[1].slice(0,3).toLowerCase()], d=+m[2], y=+m[3], dt=new Date(Date.UTC(y,mo-1,d));
      if (dt.getUTCMonth()===mo-1 && dt.getUTCDate()===d) add(m[0],y+"-"+String(mo).padStart(2,"0")+"-"+String(d).padStart(2,"0"),m.index);
    }
    return found.sort((a,b)=>a.start-b.start);
  }
  function entitiesFor(claim) {
    if (Array.isArray(claim.entities)) return [...new Set(claim.entities.map(String).filter(Boolean))];
    const matches=String(claim.text||"").match(/\b[A-Z][a-z]+(?:\s+(?:[A-Z][a-z]+|of|the|and)){0,3}\b/g)||[];
    return [...new Set(matches.filter(x=>! /^(The|This|That|When|After|Before|However)$/.test(x)))];
  }
  function numbers(text) {
    return (String(text||"").match(/(?:[$€£₹]\s*)?\b\d+(?:[,.]\d+)*(?:\s?(?:%|percent|kg|g|km|miles?|hours?|days?|weeks?|months?|years?))?\b/gi)||[])
      .map(x=>x.replace(/\s+/g,"").toLowerCase());
  }
  function normalizeClaim(claim,index) {
    if (!claim || typeof claim !== "object" || typeof claim.sourceId !== "string" || !claim.sourceId || typeof claim.text !== "string" || !claim.text.trim())
      throw new Error("Each claim requires sourceId and non-empty text.");
    const text=claim.text.trim();
    return {
      id: typeof claim.id==="string" && claim.id ? claim.id : "reasoned-claim-"+(index+1),
      sourceId:claim.sourceId,
      sourceOffset:Number.isSafeInteger(claim.sourceOffset)&&claim.sourceOffset>=0?claim.sourceOffset:null,
      sourceLocation:claim.sourceLocation&&typeof claim.sourceLocation==="object"?claim.sourceLocation:null,
      text,
      entities:entitiesFor(claim),
      dates:dateMentions(text),
      numbers:numbers(text),
      polarity:NEGATION.test(text)?"negative":"positive",
      normalizedText:tokens(text).sort().join(" ")
    };
  }
  function build(claims, options) {
    const opts=options||{}, max=Number.isInteger(opts.maxClaims)?opts.maxClaims:1000;
    if(!Array.isArray(claims)||!claims.length) throw new Error("Provide at least one candidate claim.");
    if(claims.length>max) throw new Error("Claim count exceeds the analysis limit of "+max+".");
    const nodes=claims.map(normalizeClaim), ids=new Set();
    for(const n of nodes){if(ids.has(n.id))throw new Error("Duplicate claim ID: "+n.id);ids.add(n.id);}
    const edges=[], timeline=[];
    for(const n of nodes) for(const date of n.dates) timeline.push({
      id:"event-"+(timeline.length+1),claimId:n.id,sourceId:n.sourceId,date:date.iso,
      dateText:date.raw,dateStart:date.start,dateEnd:date.end,claimText:n.text,
      reviewRequired:true
    });
    for(let i=0;i<nodes.length;i++) for(let j=i+1;j<nodes.length;j++){
      const a=nodes[i],b=nodes[j]; if(a.sourceId===b.sourceId) continue;
      const sharedEntities=a.entities.filter(x=>b.entities.includes(x));
      const score=overlap(a.text,b.text);
      if(!sharedEntities.length && score<0.35) continue;
      const aNums=[...a.numbers].sort(), bNums=[...b.numbers].sort();
      const numericConflict=aNums.length>0&&bNums.length>0&&JSON.stringify(aNums)!==JSON.stringify(bNums);
      const polarityConflict=a.polarity!==b.polarity;
      const type=numericConflict||polarityConflict?"possible_conflict":"related_statement";
      edges.push({
        id:"edge-"+(edges.length+1),from:a.id,to:b.id,type,
        sourceIds:[a.sourceId,b.sourceId],sharedEntities,
        lexicalOverlap:Number(score.toFixed(3)),
        conflictReasons:[...(numericConflict?["different_numeric_values"]:[]),...(polarityConflict?["different_negation_polarity"]:[])],
        reviewRequired:true,
        interpretation:"Heuristic relationship only; human review is required."
      });
    }
    timeline.sort((a,b)=>a.date.localeCompare(b.date)||a.sourceId.localeCompare(b.sourceId)||a.dateStart-b.dateStart);
    return {
      engine:"CHRONOS evidence graph and timeline",
      engineVersion:VERSION,
      generatedAt:new Date().toISOString(),
      nodes,edges,timeline,
      summary:{
        claimCount:nodes.length,
        sourceCount:new Set(nodes.map(n=>n.sourceId)).size,
        relationshipCount:edges.length,
        possibleConflictCount:edges.filter(e=>e.type==="possible_conflict").length,
        timelineEventCount:timeline.length
      },
      limitations:[
        "This is deterministic heuristic analysis, not semantic or causal reasoning.",
        "Entity matching and negation detection can produce false positives and false negatives.",
        "Dates without an explicit year and ambiguous numeric dates are not normalized.",
        "A relationship edge does not establish source independence, corroboration or truth.",
        "Every graph edge and timeline event requires human review."
      ]
    };
  }
  function reviewClaim(claim, decision, reviewer, amendedText) {
    if(!claim||typeof claim.id!=="string"||typeof claim.text!=="string") throw new Error("A candidate claim is required.");
    if(!["accepted","rejected","amended"].includes(decision)) throw new Error("Decision must be accepted, rejected or amended.");
    if(typeof reviewer!=="string"||!reviewer.trim()) throw new Error("Reviewer identity or role is required.");
    if(decision==="amended"&&(typeof amendedText!=="string"||!amendedText.trim())) throw new Error("An amended claim requires replacement text.");
    return {
      claimId:claim.id,sourceId:claim.sourceId,decision,reviewer:reviewer.trim(),
      originalText:claim.text,
      reviewedText:decision==="amended"?amendedText.trim():claim.text,
      reviewedAt:new Date().toISOString(),
      sourceUnchanged:true
    };
  }
  return {VERSION,build,reviewClaim,dateMentions,overlap};
});
