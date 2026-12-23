# AGENTS.md

This file provides guidance to agents when working with code in this repository.

## Architecture (standalone Express app)
- [`app.js`](app.js) builds and exports the Express app (`module.exports.app`) without listening. [`server.js`](server.js) requires it, listens on `PORT` (default 3000) and exports `{server, PORT}`.
- Routes: `GET /ready` and `GET /live` (health probes used by [`app-deploy.yaml`](app-deploy.yaml)) and `GET /gethostinfo`, which returns `{hostname, region}`. `region` comes from the `REGION` env var. Static files are served from `public/`.
- `public/css` and `public/js` hold vendored Carbon bundles (`carbon-components.min.*`). Don't edit them.
- [`app-deploy.yaml`](app-deploy.yaml) is a plain Kubernetes Deployment and Service for the app.

## Commands
- Run: `npm start` runs `node server.js` (port 3000, override with `PORT`).
- Test: `npm test` runs mocha on `test/*.js`. Single test: `npx mocha test/test.js -g "status"`. [`test/test.js`](test/test.js) requires `../server` and starts the server on `PORT`, so stop anything else on that port first.
- There is no linter or formatter config and no build step.

## Code style (inferred from existing code)
- CommonJS (`require`, `module.exports`). No TypeScript.
- Double quotes in `app.js`, single quotes in `test/test.js`. Match the file you edit.
- 2-space indent in `app.js`, 4-space in `test/test.js`.
- Logs are `console.log("INFO: ...")` with an `INFO:` prefix. There is no logging library and no error-handling layer.
- Tests use mocha with chai `expect` and `request`, and callback-style `done`.
