# Testing with Production Trimble Connect on Localhost

## Overview

The `prod-local` configuration lets you run fabui-design locally while talking to
**production** Trimble Connect, Corsa API, and Trimble Identity. This is useful for
validating changes that depend on production-only data (TC project IDs, file IDs, model
mappings) before merging a PR.

```bash
npx nx serve fabui-design --configuration=prod-local
```

The app starts at `http://localhost:4201` (or the next free port).

## Quick start (tested & verified)

Production Trimble Identity does **not** have `http://localhost:4201/login` registered as
an allowed redirect URI, so the normal OAuth login will fail with:

```json
{ "error": "invalid_grant", "error_description": "redirect_uri 'http://localhost:4201/login' is invalid." }
```

Use the **bearer token handoff** instead:

### Step 1 — Get a token from production

1. Open **`https://fabui-design.trimbleplatform.net`** in your browser and sign in normally.
2. Navigate to a page that makes API calls (e.g. **Projects**, open a project dashboard).
3. Open **DevTools** (`F12`) -> **Network** tab.
4. Click **`Fetch/XHR`** filter (top row, next to `All`).
5. If the list is empty, **reload the page** (`Cmd+R` / `Ctrl+R`) while on the projects page.
6. Click any `xhr` request whose name contains `project`, `me`, `snapshot`, `search`, etc.
7. In the right panel -> **Headers** -> scroll to **Request Headers**.
8. Find **`Authorization: Bearer eyJ...`** — copy the entire string **after** `Bearer `
   (starts with `eyJ`, very long).

### Step 2 — Use it on localhost

Open this URL in the same browser (adjust port if needed):

```
http://localhost:4201/login?accesstoken=PASTE_TOKEN_HERE
```

The `LoginComponent` picks up the `?accesstoken=` query param and calls
`MepAuthenticateFacade.authorize(token)` — no OAuth redirect needed.

You should land on `/home`, fully authenticated against production APIs.

### Step 3 — Test

Navigate to the feature you want to validate. For the prod TC ID mapping fix:

- **Projects -> Downtown Office Complex -> Dashboard**: the "3D Models" panel should show
  **CORSA MODELS** (with CORSA/REF badges) and **OTHER MODELS** — not everything behind
  "Fetch New Models".
- **3D Viewer**: clicking a WP card should colorize its parts; clicking an assembly should
  select + zoom to its entities.

## Token expiration

The bearer token expires (typically 1 hour after issue). When it expires you will see
**401** errors or get redirected to login. Repeat Step 1 to get a fresh token from prod.

## Alternative: Session storage key

On some prod builds, after a successful login, the app persists a session token to
**Session storage** under the key **`fabui_design_session_token`** (JSON with an
`accessToken` field). If you see that key in **DevTools -> Application -> Session storage
-> `https://fabui-design.trimbleplatform.net`**, you can copy the `accessToken` value from
there instead of the Network tab.

In practice, **this key is often absent** — the Network approach above is more reliable.

## If OAuth redirect registration is added later

If someone registers `http://localhost:4201/login` as an allowed redirect URI on the
production TPaaS app (consumer key `3c6e6142-528b-42c4-ab1c-8f7dea5d8d37`), the normal
login flow will work without the token workaround. Add these URIs:

- `http://localhost:4201/login`
- `http://127.0.0.1:4201/login` (optional)

## Troubleshooting

| Problem                                    | Solution                                                                                                                                               |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Port 4201 is already in use`              | Stop the other process (`lsof -i :4201`) or use `-- --port 4208`, but remember to adjust the `?accesstoken=` URL accordingly.                          |
| `Unsupported environment type: prod-local` | Rebuild — `app.module.ts` maps `prod-local` to `prod` for `ENVIRONMENT_TYPE`. Make sure your branch has the `resolvePlatformEnvironmentType()` change. |
| `invalid_grant` on login                   | Expected. Use the bearer token handoff (Steps 1-2 above).                                                                                              |
| 401 errors after a while                   | Token expired. Get a fresh one from prod (repeat Step 1).                                                                                              |
| CORS errors on Corsa API                   | Prod Corsa may reject `Origin: http://localhost:4201`. Follow-up: add a `proxy.conf.json` for the Angular dev server.                                  |
| No `xhr` requests in Network               | Navigate to a data page (Projects list, project dashboard). Static pages like the 3D viewer with "No Model Loaded" don't make API calls.               |

## Related files

- Environment: [`src/environments/environment.prod-local.ts`](../../src/environments/environment.prod-local.ts)
- Build/serve config: [`project.json`](../../project.json) (`prod-local` configuration)
- Environment type mapping: [`app.module.ts`](../../src/app/app.module.ts) (`resolvePlatformEnvironmentType`)
- Login token handler: [`login.component.ts`](../../../../libs/shared/platform/mep-authenticate/feature/src/lib/login/login.component.ts)
- Session persistence: [`fabui-design-session-restore.service.ts`](../../src/app/module-services/fabui-design-session-restore.service.ts)
