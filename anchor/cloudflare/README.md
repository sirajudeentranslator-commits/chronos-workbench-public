# CHRONOS Cloudflare Workers + D1 (zero-budget deployment option)

This adapter preserves the browser client's existing HTTP contract while moving the independent checkpoint service to Cloudflare Workers and D1. It is an alternative deployment target; the Node.js service remains unchanged.

## Free-tier fit

Cloudflare's Workers Free plan currently includes up to 100,000 requests/day. D1's Free plan includes 5 GB total storage, 5 million rows read/day and 100,000 rows written/day. Limits are enforced; exceeding a D1 daily read/write limit causes queries to fail until reset. This is a no-cost tier, not a service-level guarantee. See:
- https://developers.cloudflare.com/workers/platform/limits/
- https://developers.cloudflare.com/d1/reference/faq/
- https://developers.cloudflare.com/workers/platform/pricing/

## Provisioning

1. Create a Cloudflare account and select the Workers Free plan. Do not add a paid Workers plan.
2. Create a D1 database named `chronos-anchor`.
3. Replace `database_id` in `wrangler.toml` with the database ID shown by Cloudflare.
4. Set the three public variables in `wrangler.toml`: the exact CHRONOS app origin, workspace ID and log ID.
5. Set the bearer token as a Worker secret: `npx wrangler secret put CHRONOS_ANCHOR_TOKEN`. Generate a unique 32+ character token locally; never commit it.
6. Apply the schema: `npx wrangler d1 migrations apply chronos-anchor --remote`.
7. Deploy: `npx wrangler deploy`.
8. Call authenticated `/v1/info`, record the returned Ed25519 public key, and configure the CHRONOS browser with the Worker URL, workspace/log IDs, token and public key.

## D1 schema and migrations

The initial schema is in `migrations/0001_initial.sql`. D1 stores signed receipt metadata and the service's Ed25519 private key. Keep account access tightly restricted and export independent backups. D1 is durable database storage, but it is not hardware-enforced WORM storage and Cloudflare account administrators remain in the trust boundary.

## Important assurance limits

- Free-tier quotas can be exhausted; requests then fail closed and CHRONOS remains UNANCHORED.
- This adapter is not production-certified. The deployment must pass live integration, restart/persistence, concurrency, signature and browser-origin tests before it can be trusted.
- The original Node service remains the reference implementation and its tests are unchanged.
- A signed receipt attests only that the anchor service issued a checkpoint for the supplied event hash; it does not prove evidence truth or legal admissibility.
