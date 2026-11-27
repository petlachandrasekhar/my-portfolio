# Chandrasekhar Petla — Portfolio

A React/Vite portfolio and Express API in an npm-workspaces monorepo. Requires
Node.js 18 or newer.

## Setup

```sh
npm run install:all
```

Copy `server/.env.example` to `server/.env`. MongoDB is optional; when it is
running at the example URI, contact messages are persisted. Without MongoDB,
the API starts normally, but contact submissions return HTTP 503 until the
database connects.

## Admin and project data

The public projects endpoint reads MongoDB when connected and uses the existing
fallback list when the database is unavailable or has not been seeded. Configure
one administrator in `server/.env` with `ADMIN_EMAIL`, a bcrypt-generated
`ADMIN_PASSWORD_HASH`, and a strong `ADMIN_JWT_SECRET` (at least 32 characters).
Generate the hash locally with the installed `bcryptjs` package; keep the raw
password out of `.env` and version control. The admin dashboard is at
`http://localhost:5173/admin`; login uses a 30-minute httpOnly, same-site
cookie. Never commit `.env` files or credentials.

With `MONGODB_URI` set, import or update the six built-in projects with:

```sh
npm run seed:projects
```

GitHub metadata (stars, languages, and update time) is exposed at
`/api/github/projects` and cached for 15 minutes. `GITHUB_TOKEN` is optional
and remains server-side; authenticated requests receive GitHub's higher rate
limit. Contact email notifications are optional; configure
`RESEND_API_KEY`, `CONTACT_NOTIFICATION_TO`, and `RESEND_FROM_EMAIL` to enable
non-blocking Resend delivery.

The client uses `VITE_RESUME_URL` and `VITE_PUBLIC_EMAIL` when explicitly
configured. The résumé button stays disabled until a local PDF path is supplied.
The LinkedIn profile defaults to the profile supplied for the portfolio and can
be overridden with `VITE_LINKEDIN_URL`.

## Development

```sh
npm run dev
```

This starts the Vite client at `http://localhost:5173` and the Express API at
`http://localhost:5000`. The API health check is available at
`http://localhost:5000/api/health`.

## Other scripts

- `npm run build` — build the client for production.
- `npm start` — start the Express server.
- `npm test` — run server and client unit tests.
- `npm run test:e2e` — run Playwright end-to-end tests.
- See [TESTING.md](./TESTING.md) for the T-01–T-12 test plan and manual checklist.
