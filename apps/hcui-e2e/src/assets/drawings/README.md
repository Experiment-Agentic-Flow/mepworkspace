# Test drawing assets

Files in this folder are consumed by the Graphical Takeoff seed spec
(`apps/hcui-e2e/src/tests/est-mep/Drawing.seed.spec.ts`, HON-38503).

## `foundation-grid.pdf` — committed to the repository

A single-page PDF used by the seed spec to create the **shared
drawing-bearing estimate** that all graphical takeoff tests reuse. The
file **is tracked in this repository** — you do not need to drop it
manually. It is committed so that CI agents and new developers can run
`Drawing.seed.spec.ts` out of the box without any additional setup step.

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

### Why this file is now in git

`foundation-grid.pdf` is a simple, license-clean reference grid with no
sensitive or proprietary content. Committing it means:

- CI agents do not need a separate artifact download step before running
  the graphical takeoff seed.
- New developers get a working seed out of the box.
- Other drawing assets (custom or license-sensitive) remain gitignored via
  the `src/assets/drawings/*.pdf` rule; `foundation-grid.pdf` is
  un-ignored by an explicit `!src/assets/drawings/foundation-grid.pdf`
  line in `.gitignore`.

### When to refresh

Replace the file whenever you want downstream graphical takeoff tests
to render against a different drawing. After replacing:

1. Delete the existing shared estimate
   (`SharedDrawingTakeoffEstimateId` from your env config) via the API
   or UI.
2. Clear the `SharedDrawingTakeoffEstimateId` and
   `SharedDrawingTakeoffProjectId` fields from the active env JSON.
3. Re-run `Drawing.seed.spec.ts`.
4. Commit the updated `foundation-grid.pdf`.


