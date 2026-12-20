# E-Commerce frontend

## Setup

Use Node.js 24 LTS (see `.nvmrc`), then run `npm ci`.

- `npm start` starts the development server on `PORT` from `.env` (3000 by default).
  The backend's `CLIENT_URL` must match the frontend origin.
- `npm test` runs the Jest tests; use `npm test -- --watch` for watch mode.
- `npm run build` creates the production site in `build`.

The existing `REACT_APP_` environment variables are still used. Set them in
`.env` or the deployment environment before building. They are embedded in
the browser bundle, so never put secrets in them. `PUBLIC_URL` controls the
public asset base. Configure the host to serve `index.html` for client-side routes.
