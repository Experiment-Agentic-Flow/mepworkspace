# Dev Corsa round-trip (fabui-design)

Use this when validating **Settings → Project Data Source → database** against the Trimble Corsa API (dev: `https://dev-corsaapi.mepdevelopment.net/corsaservice` from [environment.ts](../../src/environments/environment.ts)).

## Auth and HTTP

- Sign in through the app (TID). The session access token is applied to Corsa requests by:
  - [`CorsaBearerInterceptor`](../../../../libs/fabui-design/shared/data-access/src/lib/interceptors/corsa-bearer.interceptor.ts) (Corsa URL prefix only), registered **before** [`HttpInterceptService`](../../../../libs/shared/platform/mep-authenticate/data-access/src/lib/services/httpintercept.service.ts) in [`app.module.ts`](../../src/app/app.module.ts).
- `FABUI_DESIGN_CORSA_API_URI` is provided in `app.module.ts` from `environment.corsaURI` so the interceptor base URL matches `DataAccessService`.

## Pre-flight (quick)

1. `npx nx serve fabui-design`, open the app, complete login.
2. **Settings**: turn **Project Data Source** to **database** (not mock).
3. Open DevTools **Network**, go to **Projects** (`/projects`).
4. Confirm `POST …/corsaservice/project/search` returns **200** and body has `data` (and `pagination.totalItems`).

Optional: copy a Bearer token from an authenticated session and use `curl` against the same endpoints with bodies from [`project.mapper.ts`](../../../../libs/fabui-design/shared/data-access/src/lib/mappers/project.mapper.ts) (`buildProjectListSearchRequest`, `toCreateRequest`).

## Gate 3 checklist (manual)

Record pass / fail for each; attach HAR or response body on failure.

| Step    | Action                             | Expect                                                                                   |
| ------- | ---------------------------------- | ---------------------------------------------------------------------------------------- |
| List    | Load `/projects`                   | List populates; stats match response meta where shown                                    |
| Details | Open a project                     | `GET /project/{id}` 200; details show `createInfo` / `jobsiteAddress` / `trimbleConnect` |
| Create  | Wizard create flow                 | `POST /project` 200/201; new row in list                                                 |
| Edit    | Change fields in project settings  | `PUT /project/{id}` 200                                                                  |
| Delete  | Delete project (if your UX allows) | `DELETE /project/{id}` success; list refreshes                                           |

### If something fails

- **401 / 403**: Confirm you are logged in; check `Authorization` on the failing request.
- **400 on create/update**: Compare payload to `CreateProjectRequest` / `UpdateProjectRequest` in `@hcworkspace/fabui/projects/model`. Corsa accepts `'in-progress' | 'on-hold' | 'completed' | 'pending'` for `status` (see [`CORSA_DEMO_API_SPEC.md`](../CORSA_DEMO_API_SPEC.md)); [`project.mapper.ts`](../../../../libs/fabui-design/shared/data-access/src/lib/mappers/project.mapper.ts) passes status through and only defaults missing values to `'pending'`.

## Wire summary (projects)

| Operation | Method | Path                                                                                                 |
| --------- | ------ | ---------------------------------------------------------------------------------------------------- |
| Search    | POST   | `{corsa}/project/search` — body: `SearchProjectsRequest` (`pagination.type: 'offset'`, `sort`, etc.) |
| Get by id | GET    | `{corsa}/project/{id}`                                                                               |
| Create    | POST   | `{corsa}/project` — body: `CreateProjectRequest`                                                     |
| Update    | PUT    | `{corsa}/project/{id}` — body: `UpdateProjectRequest`                                                |
| Delete    | DELETE | `{corsa}/project/{id}`                                                                               |

List response shape: `SearchProjectsResponse` (`data`, `pagination.totalItems`, …), not legacy `{ projects, pagination.totalCount }`.
