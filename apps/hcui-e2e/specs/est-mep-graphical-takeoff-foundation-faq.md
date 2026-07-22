# EstMep — Graphical Takeoff Foundation FAQ

> Companion to [`EstMep-GraphicalTakeoffFoundation.md`](./EstMep-GraphicalTakeoffFoundation.md).
> Captures clarifications raised while finalising HON-38503 so future
> readers don't have to re-derive them from the planning doc.

## 1. What are the two ids in env config?

When `Drawing.seed.spec.ts` finishes, it prints two GUIDs you paste into
the active environment JSON (e.g. `dev-env.json`):

| Env JSON key                     | What it is                                                                                                                                   | What it's for                                                                                                                                                                                                         |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SharedDrawingTakeoffProjectId`  | The **Trimble Connect project** the seed created. The container that owns the shared estimate. The automation user is its owner.             | Project-scope cleanup or rotation (e.g. listing every estimate in the project, or wiping the project and re-running the seed). Not used during a normal test run.                                                     |
| `SharedDrawingTakeoffEstimateId` | The **estimate** the seed created inside that project. Carries the converted PDF, the calibrated scale, and is wired into the takeoff route. | This is what every graphical takeoff test opens via double-click. The `sharedDrawingTakeoffEstimate` fixture verifies it is still reachable and still has a calibrated drawing before handing the handle to the test. |

They are a **project / estimate pair** — same shape as the non-graphical
`sharedTakeoffEstimate` returns at runtime (`{ projectId, estimateId, ... }`),
except this pair is pre-seeded and persists in env config rather than
being created fresh per worker.

### Rotating the shared estimate

To swap the drawing or recreate the shared estimate from scratch:

1. Delete the existing estimate (via the All Estimates UI or
   `Estimates.deleteEstimate`).
2. Clear the two fields from the active env JSON.
3. Re-run `Drawing.seed.spec.ts` — it will detect the cleared config and
   provision a fresh estimate, then print the new ids to paste back in.

## 2. How do we verify a right-click commit succeeded without checking the audit trail?

HON-38503 explicitly excludes audit-trail assertions (those belong in
the downstream scenario tickets), but every graphical takeoff test
still needs to know its commit landed. The available signals, ranked
by reliability:

| Signal                                                                                               | Reliability                                                          | When to use                                                                           |
| ---------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| **Orchestrator HTTP response captured** (`page.waitForResponse(...)` or `page.on('response', ...)`)  | Strongest — direct evidence the saga accepted the commit             | Always. The recommended primary check.                                                |
| **Success toast** (e.g. "Takeoff added")                                                             | Strong — visible product feedback                                    | Good belt-and-braces secondary check; confirm exact wording per locale before adding. |
| **Context menu closed after Commit** (`await expect(contextMenu.menu).not.toBeVisible()`)            | Medium — only proves the menu dismissed, not that the saga succeeded | Cheap sanity check; the smoke test already does this implicitly.                      |
| **Spinner appears then retracts** (the audit-trail-grid code uses `onToggleSpinner(true)` on commit) | Medium — UI-only state                                               | Useful as a "saga in flight" indicator; less reliable for success/failure.            |
| **Annotation visual style changes** on canvas (draft → committed)                                    | Weak — implementation detail of the canvas renderer                  | Avoid; too brittle for automation.                                                    |

### Why the orchestrator response is the right signal

Right-click → Commit triggers a POST to one of these orchestrator endpoints:

- `POST /takeofforchestrators/takeofforchestrator/assembly-line-item` — assembly commit
- `POST /takeofforchestrators/takeofforchestrator/component-line-items` — catalog / trade-service / custom-library item
- `POST /takeofforchestrators/takeofforchestrator/link` — linking an annotation to an existing line item

Each responds with HTTP 200 and a JSON body shaped like `EstimateLineItem`,
including the freshly-allocated `id` and `annotationGroupId`. That response
IS the commit-success signal — the audit-trail row, the linked annotation
in the canvas, and the cleanup payload are all downstream of this single
response.

### Existing pattern this mirrors

`EstimateAssemblyTakeoff.spec.ts:202-254` already uses this exact pattern
for non-graphical assembly commits — register a `page.waitForResponse(...)`
listener BEFORE clicking Commit, await it after the click, parse the body
as `IEstimateLineItem`, then assert `created.id` is truthy. The graphical
case is identical except the endpoint URL differs.

### What the HON-38503 smoke test does today

The smoke test in this ticket installs a passive listener (`page.on('response', ...)`)
that opportunistically captures every orchestrator-commit response, walks
the payload tree (including nested assembly children), and stashes
every `(id, annotationGroupId)` pair. In the test's `finally` block it
feeds those sets into `Estimates.deleteLineItems(estimateId, ids, annotationGroupIds)`
to keep the shared estimate at baseline for the next test.

The listener doubles as the success signal: if zero orchestrator
responses are captured the smoke test logs a clear warning pointing
at `ORCHESTRATOR_CREATE_PATHS`. The lenient (warn vs fail) behaviour
is intentional because the smoke test doesn't drive a content-item
selection and may not always reach the orchestrator-create path —
scenario tickets with a real catalog selection will exercise it
deterministically and can promote the warning into a hard assertion.

## 3. Why not assert on the audit trail in the smoke test?

The planning doc puts this out of scope on purpose:

- The smoke test exists to prove the **foundation** (canvas + tools +
  context menu + scale calibration + cleanup) is wired correctly.
- Audit-trail assertions belong with a specific scenario (count vs
  length, assembly vs catalog item, etc.) where the row values
  matter — and each downstream ticket owns one such scenario.
- Asserting on the audit trail here would require selecting a content
  item to commit against, which expands the smoke test's surface
  beyond "does the foundation work" into "does this specific takeoff
  workflow work".

Keeping the smoke test scoped to foundation-only means a future
audit-trail regression doesn't trip the foundation smoke — and a
foundation regression doesn't get masked by a content-list change.
