# MAHADI AI SOCIAL MANAGER

A starter project for a free-tier-first social media workflow with a human approval gate.

## What this starter does
- Serves a simple dashboard from a Cloudflare Worker.
- Stores content drafts in Cloudflare D1.
- Supports draft creation, listing, approval, and rejection.
- Keeps publishing disabled until official platform API credentials and permissions are configured.

## Important limitations
- This is a starter, not a fully autonomous production system.
- Cloudflare Workers are not a persistent Linux VPS and cannot run Ollama or FFmpeg as a normal always-on server.
- AI generation and actual TikTok/Instagram/YouTube publishing need separate model/API setup, permissions, and credentials. Do not put secrets in GitHub.
- Free plans have usage limits and can change.

## Deploy to Cloudflare
1. Create a GitHub repository named `mahadi-ai-social-manager`.
2. Upload this folder's contents to the repository.
3. In Cloudflare, open Workers & Pages and create a Worker from your GitHub repository (or deploy using Wrangler).
4. Create a D1 database named `mahadi-social-db`.
5. Apply `migrations/0001_init.sql` to the D1 database.
6. Bind the database to the Worker using the binding name `DB`.
7. Deploy the Worker.

## Local development
Requires Node.js and Wrangler:

```bash
npm install
npx wrangler d1 create mahadi-social-db
# Put the returned database_id into wrangler.toml
npx wrangler d1 execute mahadi-social-db --local --file=migrations/0001_init.sql
npm run dev
```

## Security
- Never commit API keys, access tokens, passwords, or `.env` files.
- Keep publishing disabled until the platform account, OAuth flow, permissions, and token storage are configured.
- Approval status is stored in the database. The current starter does not publish content after approval; it marks it as approved for a later publisher integration.
