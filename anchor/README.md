# CHRONOS independent anchor service

This service is a separate trust domain from the browser's IndexedDB. It stores checkpoint metadata only (workspace/log identity, sequence, event hash and receipt chain), not evidence bytes.

## Run separately

Use a separate host/account and persistent storage from the CHRONOS browser application. Do not deploy this service on the same machine or account whose local database it is intended to protect.

Requires Node.js 22+; no third-party runtime packages.

\`\`\`sh
export CHRONOS_ANCHOR_TOKEN="$(openssl rand -hex 32)"
export CHRONOS_ANCHOR_WORKSPACE_ID="your-provisioned-workspace-id"
export CHRONOS_ANCHOR_LOG_ID="main"
export CHRONOS_CORS_ORIGIN="https://your-chronos-app-origin"
export CHRONOS_ANCHOR_DATA_DIR="/persistent/private/chronos-anchor"
node anchor/anchor-service.mjs
\`\`\`

On first start, the service creates an Ed25519 keypair in its data directory and prints the public key. Keep the private key and append-only checkpoint log outside the browser host. Back them up independently. Configure the browser with the HTTPS endpoint, the provisioned workspace/log IDs, token, and public key. Verify the public key fingerprint out-of-band before trusting it.

The service is deliberately provisioned for one workspace and one log per instance. It enforces strictly increasing sequence numbers and event-hash predecessor continuity. Exact replay is idempotent; conflicting replay, rollback, sequence gaps, unknown identities and invalid requests are rejected. Each accepted checkpoint receives an Ed25519-signed receipt chained to the previous receipt hash. The service fsyncs each appended JSONL record before returning success.

## Assurance limits

- A signed receipt proves that this service issued a checkpoint for the stated event hash. It does not prove evidence truth, source authorship, or legal admissibility.
- The service must be operated in a genuinely independent trust domain. A host administrator who can rewrite both the signing key and checkpoint log can defeat this design.
- The JSONL file is append-only by application behaviour, not a hardware-enforced WORM store. For stronger guarantees, place it on immutable/versioned storage and maintain independent backups.
- Run a single service process for a data directory. This implementation does not provide distributed locking or multi-instance consensus.
- The browser stores its token outside IndexedDB, but browser-side secrets are not equivalent to hardware-backed credentials.
- Offline writes remain available and are marked UNANCHORED until submitted. Full verification requires an online check against the latest signed service receipt. Offline package validation is only an internal consistency check.
- CORS is restricted to the configured origin. HTTPS is mandatory for browser submission.

## Tests

\`\`\`sh
node --test tests/anchor-service.test.mjs
\`\`\`
