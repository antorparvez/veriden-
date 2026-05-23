# Contributing to VerIDen

Thank you for helping build a more private internet! 🔐

## Getting Started

```bash
git clone https://github.com/antorparvez/veriden-.git
cd veriden-
cp .env.example .env
npm install
npm run dev
```

## Project Structure

- `packages/core/` — Encryption logic (runs in browser, no server access)
- `packages/sdk/` — React SDK for integrating into any app
- `apps/server/` — Self-hostable Next.js auth server
- `apps/dashboard/` — Admin dashboard

## Guidelines

- All encryption must happen **client-side** in `packages/core`
- Private keys must **never** be sent to the server
- Every API route should be **stateless** and work with self-hosting
- Keep dependencies minimal

## Submitting PRs

1. Fork the repo
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Commit with clear messages
4. Open a PR against `main`

## Security Issues

Please report security vulnerabilities privately via GitHub Security Advisories —
do NOT open public issues for security bugs.

---

MIT Licensed — contributions are welcome from everyone!
