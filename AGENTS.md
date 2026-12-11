# Compraê agent operating rules

- Implement only what is backed by code; never claim an unverified feature is complete.
- Never commit database credentials, user data, tokens, or .env files.
- Always validate tenant and household membership **server-side**, not just in Vue UI.
- Monetary calculations use integer cents or exact decimal types and explicit rounding policy.
- Keep work on feature branches; no force pushes, no self-approval, no bypass of required checks or reviews.
- Verify typecheck, unit tests, and build when a capable runtime is available; document any unavailable verification honestly.
- Never provision paid resources or delete resources without explicit authorization.
- Prioritize mobile accessibility and low-friction shopping interactions.
