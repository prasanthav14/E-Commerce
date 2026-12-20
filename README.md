# E-Commerce frontend

## Setup

Use Node.js 24 LTS (see `.nvmrc`), then run `npm ci`.

- `npm start` starts the development server on port 3000.
  The backend's `CLIENT_URL` must match the frontend origin.
- `npm test` runs the Jest tests; use `npm test -- --watch` for watch mode.
- `npm run build` creates the production site in `build`.

The existing `REACT_APP_` environment variables are still used. Set them in
`.env` or the deployment environment before building. They are embedded in
the browser bundle, so never put secrets in them. Host the site at the domain
root and configure the host to serve `index.html` for client-side routes.

## Firebase Hosting

Firebase Hosting serves the frontend only. Deploy the backend separately over
HTTPS and set `REACT_APP_SERVER_URL` to its public URL before building. Configure
the backend's `CLIENT_URL`, CORS, authentication callbacks, and cookie settings
for the Firebase Hosting origin. Firebase Storage and payment features also need
their corresponding `REACT_APP_` settings. Never put secrets in these variables.

1. Create a Firebase project and register a web app in the
   [Firebase console](https://console.firebase.google.com/).
2. Set the required `REACT_APP_` variables in `.env`, including the Firebase
   web app configuration and your production backend URL.
3. Install the [Firebase CLI](https://firebase.google.com/docs/cli), then run:

   ```sh
   firebase login
   npm run build
   firebase deploy --only hosting --project YOUR_FIREBASE_PROJECT_ID
   ```

The CLI displays the hosting URL after deployment. Add that origin to the
backend and any authentication provider's allowed origins or callback settings.
Rebuild and redeploy after changing frontend environment variables or code.
