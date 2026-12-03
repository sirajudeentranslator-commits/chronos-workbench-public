const ZERO = "0".repeat(64);
const encoder = new TextEncoder();
const json = (body, status = 200, origin = "*") => new Response(JSON.stringify(body), {
  status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": origin, "Vary": "Origin",
    "Access-Control-Allow-Headers": "Authorization, Content-Type",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS" }
});
const b64u = bytes => {
  let s = ""; for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
};
const fromB64u = value => Uint8Array.from(atob(value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=")), c => c.charCodeAt(0));
const hex = bytes => [...new Uint8Array(bytes)].map(x => x.toString(16).padStart(2, "0")).join("");
const sha256 = async bytes => hex(await crypto.subtle.digest("SHA-256", bytes));
const pem = (label, bytes) => `-----BEGIN ${label}-----\n${btoa(String.fromCharCode(...new Uint8Array(bytes))).match(/.{1,64}/g).join("\n")}\n-----END ${label}-----`;
async function signingKeys(db) {
  let row = await db.prepare("SELECT value FROM anchor_config WHERE key='keypair'").first();
  if (!row) {
    const pair = await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"]);
    const value = JSON.stringify({ privateKey: b64u(await crypto.subtle.exportKey("pkcs8", pair.privateKey)),
      publicKey: b64u(await crypto.subtle.exportKey("spki", pair.publicKey)) });
    await db.prepare("INSERT OR IGNORE INTO anchor_config(key,value) VALUES('keypair',?)").bind(value).run();
    row = await db.prepare("SELECT value FROM anchor_config WHERE key='keypair'").first();
  }
  const stored = JSON.parse(row.value);
  return { privateKey: await crypto.subtle.importKey("pkcs8", fromB64u(stored.privateKey), { name: "Ed25519" }, false, ["sign"]),
    publicPem: pem("PUBLIC KEY", fromB64u(stored.publicKey)) };
}
async function readJson(request) {
  const raw = await request.text();
  if (raw.length > 8192) throw Object.assign(new Error("Request too large"), { status: 413 });
  try { return JSON.parse(raw); } catch { throw Object.assign(new Error("Invalid JSON"), { status: 400 }); }
}
export default {
  async fetch(request, env) {
    const origin = env.CHRONOS_CORS_ORIGIN || "null";
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: {
      "Access-Control-Allow-Origin": origin, "Vary": "Origin", "Access-Control-Allow-Headers": "Authorization, Content-Type",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS" } });
    const url = new URL(request.url);
    if (url.pathname === "/health" && request.method === "GET") return json({ ok: true }, 200, origin);
    const auth = request.headers.get("Authorization") || "";
    const token = env.CHRONOS_ANCHOR_TOKEN || "";
    if (!token || auth !== "Bearer " + token) return json({ error: "Unauthorized" }, 401, origin);
    if (!env.DB || !env.CHRONOS_ANCHOR_WORKSPACE_ID || !env.CHRONOS_ANCHOR_LOG_ID)
      return json({ error: "Anchor service is not provisioned" }, 503, origin);
    const workspaceId = env.CHRONOS_ANCHOR_WORKSPACE_ID, logId = env.CHRONOS_ANCHOR_LOG_ID;
    try {
      if (url.pathname === "/v1/info" && request.method === "GET") {
        const keys = await signingKeys(env.DB);
        return json({ algorithm: "Ed25519", publicKey: keys.publicPem, workspaceId, logId }, 200, origin);
      }
      if (url.pathname === "/v1/checkpoints/latest" && request.method === "GET") {
        if (url.searchParams.get("workspaceId") !== workspaceId || url.searchParams.get("logId") !== logId)
          return json({ error: "Unknown workspace or log" }, 403, origin);
        const row = await env.DB.prepare("SELECT payload,signature FROM checkpoints WHERE workspace_id=? AND log_id=? ORDER BY seq DESC LIMIT 1")
          .bind(workspaceId, logId).first();
        return json({ receipt: row ? { payload: row.payload, signature: row.signature } : null }, 200, origin);
      }
      if (url.pathname === "/v1/checkpoints" && request.method === "POST") {
        const body = await readJson(request);
        if (body.workspaceId !== workspaceId || body.logId !== logId) return json({ error: "Unknown workspace or log" }, 403, origin);
        if (!Number.isSafeInteger(body.seq) || body.seq < 1 ||
          ![body.eventHash, body.previousEventHash].every(x => typeof x === "string" && /^[a-f0-9]{64}$/.test(x)))
          return json({ error: "Invalid checkpoint fields" }, 400, origin);
        const prior = await env.DB.prepare("SELECT seq,event_hash,payload FROM checkpoints WHERE workspace_id=? AND log_id=? ORDER BY seq DESC LIMIT 1")
          .bind(workspaceId, logId).first();
        if (prior && body.seq === prior.seq && body.eventHash === prior.event_hash &&
            body.previousEventHash === JSON.parse(new TextDecoder().decode(fromB64u(prior.payload))).previousEventHash) {
          const existing = await env.DB.prepare("SELECT signature FROM checkpoints WHERE workspace_id=? AND log_id=? AND seq=?")
            .bind(workspaceId, logId, body.seq).first();
          return json({ receipt: { payload: prior.payload, signature: existing.signature }, idempotent: true }, 200, origin);
        }
        const expectedSeq = prior ? prior.seq + 1 : 1;
        const priorPayload = prior ? JSON.parse(new TextDecoder().decode(fromB64u(prior.payload))) : null;
        const expectedPrevious = prior ? prior.event_hash : ZERO;
        if (body.seq !== expectedSeq) return json({ error: "Checkpoint sequence is not the next expected sequence" }, 409, origin);
        if (body.previousEventHash !== expectedPrevious) return json({ error: "Event-chain predecessor does not match independent checkpoint" }, 409, origin);
        const keys = await signingKeys(env.DB);
        const payload = { receiptId: crypto.randomUUID(), workspaceId, logId, seq: body.seq, eventHash: body.eventHash,
          previousEventHash: body.previousEventHash, previousReceiptHash: prior ? await sha256(fromB64u(prior.payload)) : ZERO,
          issuedAt: new Date().toISOString() };
        const bytes = encoder.encode(JSON.stringify(payload));
        const receipt = { payload: b64u(bytes), signature: b64u(await crypto.subtle.sign({ name: "Ed25519" }, keys.privateKey, bytes)) };
        const inserted = await env.DB.prepare(`INSERT INTO checkpoints(workspace_id,log_id,seq,event_hash,previous_event_hash,payload,signature)
          SELECT ?,?,?,?,?,?,? WHERE COALESCE((SELECT MAX(seq) FROM checkpoints WHERE workspace_id=? AND log_id=?),0)=?
          AND COALESCE((SELECT event_hash FROM checkpoints WHERE workspace_id=? AND log_id=? ORDER BY seq DESC LIMIT 1),?)=?`)
          .bind(workspaceId, logId, body.seq, body.eventHash, body.previousEventHash, receipt.payload, receipt.signature,
            workspaceId, logId, expectedSeq - 1, workspaceId, logId, expectedPrevious, expectedPrevious).run();
        if (!inserted.meta.changes) return json({ error: "Concurrent checkpoint update; retry against the latest receipt" }, 409, origin);
        return json({ receipt }, 201, origin);
      }
      return json({ error: "Not found" }, 404, origin);
    } catch (error) {
      return json({ error: error.message || "Internal error" }, error.status || 500, origin);
    }
  }
};
