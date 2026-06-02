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

1. An API-driven **one-time** seed that creates a "template" estimate
   containing a converted drawing and a calibrated scale (lives in the dev
   tenant under the automation user's ownership).
2. A per-test **shared fixture** that COPIES the template estimate into a
   fresh per-worker estimate via `POST /estimateorchestrator/copy` with
   `copyDrawings: true` and `copyEstimateLineItems: false`. Each test
   starts from a known-clean state.
3. **Page-object models** for the drawings view, canvas annotation, and
   the right-click context menu.
4. A **smoke test** that exercises the foundation end-to-end (both a count
   annotation and a length annotation), proving the foundation is wired
   correctly before any real scenario consumes it.

After HON-38503 lands, each downstream ticket (HON-38489 etc.) only has to:
pick a takeoff method, draw the annotation, commit, and assert the
audit-trail — exactly the same shape as today's grid-based takeoff specs.

## Application overview

The Graphical Takeoff feature is the canvas-driven sibling of the
non-graphical (audit-trail-driven) takeoff flow. The user opens a drawing,
selects a takeoff tool from the left toolbar (Count / Length / Area),
draws an annotation on the canvas with the mouse, right-clicks to summon
the context menu, and clicks **Commit**. The commit dispatches the same
`generateLineItem$` saga that non-graphical takeoff uses, with extra
metadata linking the new line item to the annotation that produced it
(via `annotationGroupIdList` on the takeoff orchestrator payload — already
modelled in `Estimates.deleteLineItem`).

The hard part for automation is getting an Estimate to the point of being
"ready to annotate": a drawing has to be **uploaded** (multi-step,
presigned-URL flow), **converted** by the backend conversion service
(PDF → SVG + PNG tiles, asynchronous), and **scale-calibrated** so the
canvas coordinate-to-real-world mapping is deterministic.

This ticket sidesteps doing that pipeline per-test by doing it **once**
(in the seed spec), and then **copying** the result for each test run.

## Backend surface mapping

### Endpoints used

| Method  | Path                                                       | Used by         |
|---------|------------------------------------------------------------|-----------------|
| GET     | `{conversion}/convert/upload?count=N`                      | Seed (upload)   |
| PUT     | `{presigned}`                                              | Seed (upload)   |
| PUT     | `{drawings}/document`                                      | Seed (register) |
| POST    | `{conversion}/convert/begin`                               | Seed (convert)  |
| GET     | `{drawings}/drawing/list/{estimateId}`                     | Seed (poll Ready) |
| POST    | `{scales}/drawings/scales`                                 | Seed (create scale) |
| PATCH   | `{drawings}/drawing/scale/{drawingId}`                     | Seed (apply scale) |
| POST    | `{estimatedata}/estimateorchestrator/copy`                 | Fixture (clone) |
| GET     | `{drawings}/drawing/list/{estimateId}`                     | Fixture (verify clone) |
| DELETE  | `{drawings}/drawing/{drawingId}`                           | Cleanup (defensive) |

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
     "estimateId":              "<template estimate id>",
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

### Copy flow (per-worker fixture)

The fixture posts to `${estimatesApiBaseUrl}/estimatedata/estimateorchestrator/copy`
with the same envelope shape the UI sends
(`libs/hcui/estimates/data-access/src/lib/services/estimate-data.service.ts:25-51`):

```json
{
  "transactionId":       "<correlation guid>",
  "isNewProject":        false,
  "correlationId":       "<correlation guid>",
  "templateEstimateId":  "<from envConfig.drawingTemplateEstimateId>",
  "newEstimate": {
    "name":           "GraphicalTakeoff-<runId>",
    "region":         "<from template>",
    "industry":       "<from template>",
    "estimatorName":  "<from template>"
  },
  "workBreakdownTreeList": "<from template>",
  "physicalDrawings":      "<from template>",
  "customerForestId":      "<from envConfig>",
  "options": {
    "withTakeoffs":          true,
    "duplicateOptions": {
      "copyCloseout":           true,
      "copyDrawings":           true,
      "copyEstimateLineItems":  false,
      "copyEstimateWbs":        true
    },
    "bidBreakdownsFeatureFlag": false
  }
}
```

The endpoint returns `202 Accepted` with no body; the copy is then driven
by the orchestrator saga. The fixture polls
`GET /estimatedata/estimate/list` until the new estimate appears (same
pattern `sharedTakeoffEstimate` uses for the create saga today —
`Fixtures/index.ts:616-893`).

## Test plan (smoke test)

### Preconditions

- Environment configured with `drawingTemplateEstimateId` +
  `drawingTemplateProjectId` resolved (run `Drawing.seed.spec.ts` once
  per env to populate these).
- All preconditions from `EstMep-EstimateAssemblyTakeoff.md` apply (live
  Cognito UI login, prod-guard, LayersTree).

### Steps

1. **(API setup, worker)** `sharedDrawingTakeoffEstimate` fixture
   provisions a fresh per-worker estimate by copying the template via
   `POST /estimatedata/estimateorchestrator/copy`. Yields
   `{ projectId, projectName, estimateId, drawingId, drawingName, scale }`.
2. **(UI)** Open All Estimates via `EstimatePage.waitForReady`,
   double-click the new estimate to open it.
3. **(UI)** Navigate to the Drawings view via `DrawingsViewPage.open(drawingId)`.
   Assert the scale is applied (`expectScaleApplied`) — guards against
   the fixture having handed back a copy where the scale didn't carry.
4. **(UI — Count annotation)**
   - `CanvasAnnotationActions.selectAnnotationTool("Count")`.
   - `CanvasAnnotationActions.drawPoint({ drawingX: 200, drawingY: 200 })`.
   - `CanvasContextMenuPage.openAt(point) → chooseCommit()`.
   - Assert the assembly/library takeoff side panel appears
     (no audit-trail assertion — this is a smoke check, not a scenario).
   - Dismiss the panel (Esc).
5. **(UI — Length annotation)**
   - `CanvasAnnotationActions.selectAnnotationTool("Length")`.
   - `CanvasAnnotationActions.drawLine({ from: { 200, 300 }, to: { 400, 300 } })`.
   - `CanvasContextMenuPage.openAt(midpoint) → chooseCommit()`.
   - Assert the takeoff side panel appears.
   - Dismiss.
6. **(API teardown)** The fixture's `afterAll` deletes the per-worker
   estimate, which cascades and cleans up the copy's drawings too.

### Out of scope (explicit)

- **No audit-trail verification** — that belongs in the downstream
  scenario tickets (HON-38489 etc.).
- **No multi-page PDF** — the seed uses a single-page PDF; multi-page is
  a follow-up if/when a scenario needs it.
- **No UI-side calibration workflow test** — scale is applied via API in
  the seed; the UI calibration tool is a separate test concern.
- **No annotation persistence across tests** — each worker gets its own
  copy, annotations from one test do not leak to another within the
  worker (annotation cleanup is the per-test responsibility, following
  the same `annotationGroupIdList` pattern as
  `Estimates.deleteLineItem`).
- **No SignalR consumption** — the seed polls instead. SignalR client
  from Node would add a websocket dep and complicate retry logic; the
  polling cost is paid once per env.

### Notes for reviewers

- The seed spec is tagged `@seed` and is excluded from normal Playwright
  runs. It runs explicitly via
  `npx playwright test src/Tests/EstMep/Drawing.seed.spec.ts`. It
  is **idempotent**: if `drawingTemplateEstimateId` is already set in env
  config AND the estimate is reachable, the seed logs the existing IDs
  and exits without creating a duplicate.
- The placeholder PDF at `src/Assets/drawings/foundation-grid.pdf` is
  intentionally minimal (a blank single page). Downstream tests pick
  annotation coordinates as static constants in the POM — the
  coordinates are NOT derived from PDF content, so the PDF's geometry is
  irrelevant beyond being a valid convertible PDF.
- Coordinate origin: the drawing canvas uses **top-left origin** (image
  convention, not CAD's bottom-left). `DrawingsViewPage.toCanvasPixel`
  hides this so callers never deal with the axis-flip directly.
- The `sharedDrawingTakeoffEstimate` fixture is INTENTIONALLY scoped
  `worker` (not `test`) — copying an estimate is O(seconds) on the
  saga, so amortising the cost across a worker's tests is essential for
  any future `workers > 1` scaling. Each test inside a worker MUST clean
  up its own line items + annotations in `afterEach`; the fixture's
  teardown only deletes the estimate itself.
