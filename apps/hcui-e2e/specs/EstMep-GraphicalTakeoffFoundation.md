# EstMep — Graphical Takeoff Foundation Test Plan

> JIRA: **HON-38503** — Graphical Takeoff Prework
> Branch: `feature/HON-38503`
> Type: Enablement / Test infrastructure (no end-user acceptance criteria)
> Blocks: HON-38489, HON-38490, HON-38492 … HON-38514 (every graphical takeoff
> scenario in the Graphical Takeoff epic)

## Why this ticket exists

The downstream graphical takeoff scenarios in this epic all need the same
primitive: an Estimate that already has a **converted, scale-calibrated
drawing** attached and is ready for canvas-side annotation + right-click
commit. Re-implementing that setup in every ticket would multiply the work
by ~25, so this enablement story lands the shared building blocks once:

1. An API-driven **one-time-per-env** seed that creates the
   **shared drawing-bearing estimate** — a single, persistent estimate
   that contains a converted drawing and a calibrated scale, owned by
   the automation user and reused across every graphical takeoff run.
2. A worker-scoped **shared fixture** that reads the shared estimate's
   ids from env config, verifies it is still reachable and still
   carries a calibrated drawing, then hands the handle to every test.
   No copy, no per-worker provisioning — same model as the existing
   `sharedTakeoffEstimate` fixture for non-graphical takeoff: one
   estimate, every test reuses it, each test cleans up its own line
   items + linked annotation groups at the end.
3. **Page-object models** for the drawings view, canvas annotation, and
   the right-click context menu.
4. A **smoke test** that exercises the foundation end-to-end (both a count
   annotation and a length annotation), proving the foundation is wired
   correctly before any real scenario consumes it, and that the cleanup
   path actually returns the shared estimate to baseline between tests.

After HON-38503 lands, each downstream ticket (HON-38489 etc.) only has to:
pick a takeoff method, draw the annotation, commit, assert the
audit-trail, and copy the smoke test's `afterEach` cleanup block — exactly
the same shape as today's grid-based takeoff specs.

## Why not "copy the estimate per worker"?

An earlier iteration of this design pre-seeded a "template" estimate and
**copied** it per worker via `POST /estimateorchestrator/copy` with
`copyDrawings: true`. That approach was retired in favour of the
shared-estimate model for three reasons:

1. **Consistency with the non-graphical pattern.** `sharedTakeoffEstimate`
   already gives every test in a worker the same estimate handle and
   leaves line-item cleanup to the test. The graphical case is the same
   workflow with one extra entity (the linked annotation group), so the
   API surface should match.
2. **Simpler fixture, fewer moving parts.** Resolving an env-config id
   and verifying it is fast and deterministic; running a copy saga is
   expensive (~5-10 s on a warm Stage env) and adds another point of
   failure (the orchestrator can drop the drawings domain if the
   `copyDrawings` flag's contract changes).
3. **Atomic cleanup is already first-class.** The orchestrator's
   `POST /takeofforchestrators/takeofforchestrator/delete` saga takes
   both `estimateLineItemIdList` and `annotationGroupIdList` in one
   payload and wipes both atomically — same call the UI's audit-trail
   "Delete" button makes
   (`libs/hcui/takeoff/estimate/feature/.../takeoff-audit-trail-grid.component.ts:690`).
   Our `Estimates.deleteLineItems(estimateId, lineItemIds, annotationGroupIds)`
   already mirrors that payload. Per-test line-item cleanup keeps the
   shared estimate clean for the next test with no estimate-level churn.

### Trade-off: multi-worker scaling

Today the suite pins `workers: 1` (see the guard in `loggedInContext`'s
factory in `Fixtures/index.ts`), so reusing a single estimate is safe.
If a future change lifts that pin, two workers annotating the same
shared estimate concurrently WOULD collide. The path forward at that
point mirrors what the non-graphical fixture would also need: a
per-worker estimate, either by re-introducing a copy saga or by making
the seed itself worker-scoped. This is a tomorrow problem, called out
here so the next person picking up multi-worker work knows where to
look.

## Application overview

The Graphical Takeoff feature is the canvas-driven sibling of the
non-graphical (audit-trail-driven) takeoff flow. The user opens a drawing,
selects a takeoff tool from the left toolbar (Count / Length / Area),
draws an annotation on the canvas with the mouse, right-clicks to summon
the context menu, and clicks **Commit**. The commit dispatches the same
`generateLineItem$` saga that non-graphical takeoff uses, with extra
metadata linking the new line item to the annotation that produced it
(via `annotationGroupId` on the resulting line item — see
`takeoff-audit-trail-grid.component.ts:690-694` for how the UI then
passes both lists into the orchestrator delete saga).

The hard part for automation is getting an Estimate to the point of being
"ready to annotate": a drawing has to be **uploaded** (multi-step,
presigned-URL flow), **converted** by the backend conversion service
(PDF → SVG + PNG tiles, asynchronous), and **scale-calibrated** so the
canvas coordinate-to-real-world mapping is deterministic.

This ticket sidesteps doing that pipeline per-test by doing it **once
per environment** in the seed spec, then **reusing** the resulting
estimate from env config across every graphical takeoff test forever.

## Backend surface mapping

### Endpoints used

| Method  | Path                                                       | Used by         |
|---------|------------------------------------------------------------|-----------------|
| GET     | `{conversion}/convert/upload?count=N`                      | Seed (upload)   |
| PUT     | `{presigned}`                                              | Seed (upload)   |
| PUT     | `{drawings}/document`                                      | Seed (register) |
| POST    | `{conversion}/convert/begin`                               | Seed (convert)  |
| GET     | `{drawings}/drawing/list/{estimateId}`                     | Seed (poll Ready) + Fixture (verify reachable) |
| POST    | `{scales}/drawings/scales`                                 | Seed (create scale) |
| PATCH   | `{drawings}/drawing/scale/{drawingId}`                     | Seed (apply scale) |
| GET     | `{estimatedata}/estimate/{id}`                             | Fixture (verify reachable) |
| POST    | `{takeofforchestrators}/takeofforchestrator/delete`        | Per-test cleanup (line items + annotation groups, atomic) |
| DELETE  | `{drawings}/drawing/{drawingId}`                           | Cleanup (defensive, on seed failure only) |

Where:

- `{conversion}` = `${estimatesApiBaseUrl}/conversion` (verified against
  `libs/shared/estimating/drawings/tokens.ts:20-28`).
- `{drawings}`   = `${estimatesApiBaseUrl}/drawings`   (same file, lines
  5-13).
- `{scales}`     = `${estimatesApiBaseUrl}` (the scales endpoint is at the
  root host; the `/drawings/scales` path lives under it — confirmed against
  `apps/hcui/src/environments/environment.dev.ts:49`).
- `{estimatedata}` = `${estimatesApiBaseUrl}/estimatedata` (existing
  convention from `Estimates.ts`).
- `{takeofforchestrators}` = `${estimatesApiBaseUrl}/takeofforchestrators`
  (existing convention from `Estimates.ts`).
- `{presigned}` = ephemeral URL returned by `/convert/upload`; carries no
  auth and is single-use.

All endpoints accept the same Bearer token from `.auth/ProjectOwner.json`
EXCEPT the presigned PUT, which must NOT send the Bearer header (the
backend rejects requests with both a query-string-signed URL and an
Authorization header).

### Upload + convert flow (seed spec only)

The seed replicates the front-end flow at
`libs/shared/estimating/drawings/data-access/src/lib/+state/drawings.facade.ts:192-236`
verbatim:

1. `GET /conversion/convert/upload?count=1` →
   `[{ uploadUrl, drawingId }]`. The `drawingId` is allocated by the
   backend **before** the blob is uploaded — the test holds onto it.
2. `PUT {uploadUrl}` with the raw PDF blob, no Authorization header.
3. `PUT /drawings/document` with body shaped per `DocumentToConvert`
   (`document-to-convert.ts`):
   ```json
   {
     "documentId":              "<drawingId from step 1>",
     "estimateId":              "<shared estimate id>",
     "scaleId":                 "Not Set",
     "connectFileId":           "",
     "runScaleDetectionOption": 0,
     "runTitleBlockExtraction": false
   }
   ```
   The `scaleId: "Not Set"` is the constant
   `NOT_SET_SCALE_ID = "Not Set"` from `scale.model.ts:1`. Scale detection
   is OFF (`0` = `RunScaleDetectionOption.No`) to keep the seed
   deterministic.
4. `POST /conversion/convert/begin` with body:
   ```json
   {
     "drawingId":           "<same as above>",
     "jobId":               "<estimateId>",
     "incomingFormat":      "pdf",
     "fileName":            "<filename without extension>",
     "outputFormat":        "svg;png",
     "dpi":                 150,
     "userId":              "<from token>",
     "supportsPageReviews": false
   }
   ```
   `dpi: 150` matches `PNG_CONVERSION_DPI` (`conversion.ts:1`).
5. **Poll** `GET /drawings/drawing/list/{estimateId}?includePreviousVersions=false`
   every ~2 s until the row matching `drawingId` has
   `status === StatusType.Complete` (`status-type.ts:1-6`, `Complete` is
   `2`). Polling timeout: 5 min — conversion of even a small PDF on a cold
   Stage backend can run 1-2 min.

### Scale calibration (seed spec only)

The fixture-side tests rely on the drawing having a **non-NoScale** scale
applied so the canvas-coordinate-to-real-world translation is
deterministic. The seed applies a known calibrated scale immediately
after conversion completes:

1. `POST /drawings/scales` to create a Scale row, body matching
   the `Scale` interface (`scales.model.ts:4-19`):
   ```json
   {
     "name":             "FoundationTestScale",
     "scaleType":        1,
     "screenLength":     1,
     "screenUnitType":   "Inches",
     "screenUoM":        { "id": "uom-in", "name": "Inches", "abbreviation": "In", "isMetric": false },
     "drawingLength":    10,
     "drawingUnitType":  "Feet",
     "drawingUoM":       { "id": "uom-ft", "name": "Feet", "abbreviation": "ft", "isMetric": false },
     "category":         "Imperial"
   }
   ```
   `scaleType: 1` = `ScaleType.Imperial`. The 1 in : 10 ft ratio is chosen
   to make downstream test math obvious (10 px = 100 ft at 1:10 scale)
   without committing to any product calibration convention.
2. `PATCH /drawings/drawing/scale/{drawingId}` with a JSON-Patch body:
   ```json
   [
     { "op": "replace", "path": "/scale",   "value": <Scale object from step 1> },
     { "op": "replace", "path": "/scaleId", "value": "<scale id from step 1>" }
   ]
   ```
   Mirrors `drawings.service.ts:73-78`.

### Per-test cleanup (every graphical takeoff test, including the smoke)

Each test in the graphical takeoff suite captures the orchestrator-commit
responses fired during its body via a `page.on('response', ...)` listener
matched against:

- `/takeofforchestrators/takeofforchestrator/assembly-line-item`
- `/takeofforchestrators/takeofforchestrator/component-line-items`
- `/takeofforchestrators/takeofforchestrator/link`

The listener walks each response body (which the product types as
`<any>` but always carries `EstimateLineItem`-shaped data — including
nested `children`/`componentViews` for assembly commits) and stashes
every `id` + `annotationGroupId`. In the test's `finally` block, those
sets feed `Estimates.deleteLineItems(estimateId, ids, annotationGroupIds)`,
which posts to
`POST /takeofforchestrators/takeofforchestrator/delete` with both lists.
The saga atomically removes both the line items and the linked
annotation groups; the canvas's `softDeleteTakeoff` livecount event then
keeps any open client's render in sync.

This is the **exact same payload** the UI's audit-trail "Delete"
button sends — see
`libs/hcui/takeoff/estimate/feature/.../takeoff-audit-trail-grid.component.ts:690-694`.
No separate annotation-cleanup endpoint is invoked anywhere in the
product code; the orchestrator handles persistence-side cleanup
server-side.

## Test plan (smoke test)

### Preconditions

- Environment configured with `SharedDrawingTakeoffEstimateId` +
  `SharedDrawingTakeoffProjectId` resolved in the env JSON (run
  `Drawing.seed.spec.ts` once per env to populate these — it prints
  the values you must paste in).
- All preconditions from `EstMep-EstimateAssemblyTakeoff.md` apply (live
  Cognito UI login, prod-guard, LayersTree).

### Steps

1. **(API setup, worker)** `sharedDrawingTakeoffEstimate` fixture reads
   `SharedDrawingTakeoffEstimateId` / `SharedDrawingTakeoffProjectId`
   from env config, GETs the estimate to confirm it is reachable, and
   lists the estimate's drawings to confirm at least one has a
   calibrated scale. Yields
   `{ projectId, estimateId, estimateName, drawingId, drawingName, scale, drawing }`.
2. **(UI)** Open All Estimates via `AllEstimatesPage.goto()`,
   wait for the shared estimate row, double-click to open it.
3. **(UI)** Land on the graphical takeoff view via
   `DrawingsViewPage.waitForReady()`. Assert the scale is applied
   (`expectScaleApplied`) — guards against the env config pointing at
   an estimate whose scale was tampered with out-of-band.
4. **(UI — Count annotation)**
   - `CanvasAnnotationActions.selectAnnotationTool("Count")`.
   - `CanvasAnnotationActions.drawPoint({ drawingX: 200, drawingY: 200 })`.
   - `CanvasContextMenuPage.openAt(point) → chooseCommit()`.
5. **(UI — Length annotation)**
   - `CanvasAnnotationActions.selectAnnotationTool("Length")`.
   - `CanvasAnnotationActions.drawLine({ from: { 200, 400 }, to: { 400, 400 } })`.
   - `CanvasContextMenuPage.openAt(midpoint) → chooseCommit()`.
6. **(Smoke assertions)** Canvas is still visible; scale is still
   applied. (No audit-trail assertions — those belong in scenario
   tickets.)
7. **(Per-test cleanup, in `finally`)** Delete every line item +
   annotation group captured by the response listener via
   `estimatesApi.deleteLineItems(...)`. The next test (here or in
   future scenario specs) sees the shared estimate at baseline.

### Out of scope (explicit)

- **No audit-trail verification** — that belongs in the downstream
  scenario tickets (HON-38489 etc.).
- **No multi-page PDF** — the seed uses a single-page PDF; multi-page is
  a follow-up if/when a scenario needs it.
- **No UI-side calibration workflow test** — scale is applied via API in
  the seed; the UI calibration tool is a separate test concern.
- **No annotation persistence across tests** — every test cleans up its
  own line items + annotation groups in `finally`, so the next test
  always starts from a clean canvas and a clean audit trail.
- **No SignalR consumption** — the seed polls instead. SignalR client
  from Node would add a websocket dep and complicate retry logic; the
  polling cost is paid once per env.

### Notes for reviewers

- The seed spec is tagged `@seed` and is excluded from normal Playwright
  runs. It runs explicitly via
  `npx playwright test src/Tests/EstMep/Drawing.seed.spec.ts`. It
  is **idempotent**: if `SharedDrawingTakeoffEstimateId` is already set
  in env config AND the estimate is reachable, the seed logs the
  existing IDs and exits without creating a duplicate.
- The placeholder PDF at `src/Assets/drawings/foundation-grid.pdf` is
  intentionally minimal (a blank single page). Downstream tests pick
  annotation coordinates as static constants in the POM — the
  coordinates are NOT derived from PDF content, so the PDF's geometry is
  irrelevant beyond being a valid convertible PDF.
- Coordinate origin: the drawing canvas uses **top-left origin** (image
  convention, not CAD's bottom-left). `DrawingsViewPage.toCanvasPixel`
  hides this so callers never deal with the axis-flip directly.
- The `sharedDrawingTakeoffEstimate` fixture is INTENTIONALLY scoped
  `worker` (not `test`) — the env-config lookup + GET + drawings-list
  preflight is cheap (~hundreds of ms) but still wasteful to repeat per
  test. The shared estimate is global state; mutating estimates from
  other test runs would race, so multi-worker scaling needs the same
  refactor `sharedTakeoffEstimate` would need (per-worker estimate
  provisioning + per-worker AUTH_FILE).
- Smoke-test cleanup uses a `page.on('response', ...)` listener rather
  than discrete `waitForResponse(...)` calls because the right-click
  → Commit menu item may NOT immediately produce an orchestrator POST
  (it can route through a content-item picker first, depending on
  catalog selection state). The listener captures whatever fires;
  the `finally` block deletes whatever was captured. The smoke test
  logs a clear message if nothing fires, pointing future scenario
  authors at the right area.
