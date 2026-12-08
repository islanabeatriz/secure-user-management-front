# FinTracky — User Management Frontend

Frontend web application for the [UserHub API](https://github.com/islanabeatriz/secure-user-management-api).
It provides sign-in and registration against the API plus a personal finance
dashboard for tracking income and expenses.

![React](https://img.shields.io/badge/react-18.3.1-61DAFB)
![TypeScript](https://img.shields.io/badge/typescript-5.7-3178C6)
![Vite](https://img.shields.io/badge/vite-6.3.5-646CFF)

## Features

- Login and registration backed by the UserHub API (JWT bearer tokens)
- Client-side password rules that mirror the API (8+ characters, letters and digits)
- Password visibility toggle, loading states and error messages
- Session restored on page reload; expired or rejected tokens log the user out
- Financial dashboard with balance, income and expense totals
- Monthly income and expense chart for the last 6 months, computed from your transactions
- Add and delete income or expense transactions
- Brazilian Real (`BRL`) currency formatting and Brazilian amount input (`1.234,56`)
- Accessible dialog (focus trap, `Esc` to close) and support for `prefers-reduced-motion`

## Tech stack

React 18, TypeScript, Vite, Tailwind CSS 4, Radix UI Dialog, Recharts,
Lucide React, Motion. Tests use Vitest and Testing Library.

## Requirements

- Node.js 20 or newer (22 recommended, see `.mise.toml`)
- pnpm 10 (npm also works)
- UserHub API running on `http://localhost:8080` for login and registration

## Getting started

```bash
git clone https://github.com/islanabeatriz/secure-user-management-front.git
cd secure-user-management-front
pnpm install
pnpm dev
```

The application is available at <http://localhost:5173>.

## Available scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm build` | Type-check and create a production build in `dist/` |
| `pnpm preview` | Preview the production build locally |
| `pnpm typecheck` | Run the TypeScript compiler |
| `pnpm lint` | Run ESLint |
| `pnpm test` | Run the test suite once |
| `pnpm test:watch` | Run tests in watch mode |
| `pnpm format` | Format the source files with Oxfmt |

CI (`.github/workflows/ci.yml`) runs lint, typecheck, tests and build on every
push to `main` and on pull requests.

## API configuration

Copy `.env.example` to `.env.local` to override the defaults.

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_URL` | `/api` | Base URL the browser uses to call the API |
| `VITE_API_PROXY_TARGET` | `http://localhost:8080` | Backend the dev server proxies `/api` to |

In development, requests to `/api/*` are forwarded by Vite to the backend with
the `/api` prefix removed.

> **CORS:** the UserHub API does not enable CORS, so the browser must reach it
> through the same origin. In production, serve the built `dist/` folder and
> the API behind the same host (for example, an Nginx `location /api/` that
> proxies to the API) and keep `VITE_API_URL=/api`.

Backend routes used by the frontend:

| Method | Endpoint | Used for |
| --- | --- | --- |
| `POST` | `/auth/login` | Authenticate and receive `{ accessToken, expiresIn }` |
| `POST` | `/users` | Register a new user (`name`, `email`, `password`) |
| `GET` | `/users/me` | Load the authenticated user's profile |

The access token is sent as a `Bearer` token. Because the API is stateless and
does not issue cookies, the token is kept in `localStorage` under
`userhub-token` together with its expiry time, and it is removed on logout,
on expiry, or when the API answers `401`.

## Transactions and persistence

The UserHub API does not have endpoints for categorized income/expense
entries, so transactions are stored in the browser, per user, under the
`fintracky-transactions:<userId>` `localStorage` key. They are not synchronized
between browsers or devices.

## Project structure

```text
src/
├── app/
│   ├── App.tsx                 # Session handling and screen selection
│   ├── api.ts                  # UserHub API client and error handling
│   ├── session.ts              # Token storage with expiry
│   ├── transactions.ts         # Transaction model, storage and aggregations
│   └── components/
│       ├── Login.tsx           # Login and registration form
│       ├── Dashboard.tsx       # Main financial dashboard (lazy-loaded)
│       ├── AddTransactionModal.tsx
│       ├── TransactionList.tsx
│       ├── FinancialChart.tsx
│       └── WavyBackground.tsx
├── lib/
│   ├── format.ts               # Currency and local-date helpers
│   └── validation.ts           # Password and amount validation
├── test/setup.ts
├── main.tsx
└── styles/
```

## License

No license has been defined for this repository yet.
