# Test drawing assets

Files in this folder are consumed by the Graphical Takeoff seed spec
(`apps/hcui-e2e/src/tests/est-mep/Drawing.seed.spec.ts`, HON-38503).

## `foundation-grid.pdf` — required, not committed to git

A single-page PDF used by the seed spec to create the **shared
drawing-bearing estimate** that all graphical takeoff tests reuse. The
file is **not** tracked in this repository — you must drop a PDF here
once before running the seed for the first time.

### Requirements

- Single page (multi-page PDFs work but are out of scope for HON-38503).
- File size under 5 MB (the Stage conversion service throttles large
  uploads on shared infrastructure).
- Any geometry / content. The downstream tests pick annotation
  coordinates as static constants in
  `apps/hcui-e2e/src/pages/canvas-annotation-actions.page.ts` — they
  do not inspect or rely on the PDF's visual content. A blank page or
  a simple grid is fine; a real architectural drawing also works.
- License-clean: do NOT use copyrighted construction drawings.

### When to refresh

Replace the file whenever you want downstream graphical takeoff tests
to render against a different drawing (e.g. a real CAD drawing for
visual regression review). After replacing:

1. Delete the existing shared estimate
   (`SharedDrawingTakeoffEstimateId` from your env config) via the API
   or UI.
2. Clear the `SharedDrawingTakeoffEstimateId` and
   `SharedDrawingTakeoffProjectId` fields from the active env JSON.
3. Re-run `Drawing.seed.spec.ts`.

### Why this file is not in git

The PDF asset is intentionally `.gitignore`-d (see
`apps/hcui-e2e/.gitignore`) so that:

- License-sensitive customer drawings can be used locally without
  accidentally being committed.
- Different reviewers can experiment with their own reference drawings
  while iterating on the canvas POMs.
- The seed step is a per-environment manual provisioning task — the
  same as setting up `app-execution-env.json` for a new tenant.

The seed spec fails with a clear remediation message if the PDF is
missing.
