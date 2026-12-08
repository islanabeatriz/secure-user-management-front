# FinTracky

React + Vite + Tailwind CSS frontend for the UserHub API
(`secure-user-management-api`). See `README.md` for setup and the API contract.

## Commands

- `pnpm dev` — dev server on http://localhost:5173, proxies `/api` to `http://localhost:8080`
- `pnpm lint && pnpm typecheck && pnpm test && pnpm build` — must pass before committing

## Conventions

- UI text is in Brazilian Portuguese; code, comments and commits are in English.
- Dates are stored as local `YYYY-MM-DD` strings. Never use `new Date('YYYY-MM-DD')` or
  `toISOString()` for calendar dates; use the helpers in `src/lib/format.ts`.
- Money is formatted with `formatCurrency` from `src/lib/format.ts`.
- All HTTP calls go through `src/app/api.ts`.
