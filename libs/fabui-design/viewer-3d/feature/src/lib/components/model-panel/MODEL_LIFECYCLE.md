# Model lifecycle (3D viewer — Models panel)

## Idea

Project models in the 3D viewer are **Trimble Connect files** that the user can **load into the iframe**, **visually classify** for workflow semantics, and optionally **convert** when the viewer needs a viewable format. Classification drives **how the model is grouped in the panel**, **how it behaves in 3D** (especially reference overlays), and **which demo integrations apply** (e.g. Westminster BOM).

This is intentionally **session-first**: overrides and "remove from project" live in memory until team-backed persistence exists.

## Inventory: where files come from

- Files are the project's TC file list (`FSObject` rows: id, name, type, etc.).
- The Models panel lists files **after** optional session filtering (e.g. models removed for this session).

Implementation: `ModelClassificationService.filterProjectFiles`, `model-panel-content` wiring.

## Classification states

The type union (`ModelClassificationType`) is: **`new` | `draft` | `corsa` | `reference` | `other`**.

| State         | Panel section                        | Meaning                                                       |
| ------------- | ------------------------------------ | ------------------------------------------------------------- |
| **New**       | "New model" (top)                    | Just arrived — the user hasn't decided where it belongs yet.  |
| **Corsa**     | "Corsa models"                       | Primary fabrication / coordination model for Corsa workflows. |
| **Reference** | "Corsa models" (badge distinguishes) | Background overlay: non-selectable, reduced-opacity in 3D.    |
| **Other**     | "Other models"                       | Not promoted — preview-oriented until the user moves it.      |
| **Draft**     | _(reserved)_                         | Future use (e.g. BOM or team workflows).                      |

### Triage: how a new model becomes classified

When the project file list arrives from TC, every model the user has **not** yet explicitly classified in this session shows as **`new`** and appears in the **"New model"** section at the top of the panel.

Each row in that section shows:

- The model thumbnail / name / size as usual.
- A **suggested classification** based on filename heuristics (e.g. "Suggested: Corsa" for Westminster-named files).
- Three quick-action buttons: **Corsa**, **Ref**, **Other** — one tap moves the model to the corresponding section.

The filename heuristic (`defaultClassificationFromFileName`) is still available as a **suggestion** but no longer auto-decides; the user has the final word.

### Two classification accessors

| Method                       | Used by                       | Returns for un-reviewed models |
| ---------------------------- | ----------------------------- | ------------------------------ |
| `getEffectiveClassification` | Panel grouping, section logic | `'new'`                        |
| `getViewerClassification`    | 3D opacity / selectability    | Filename heuristic fallback    |

This split means the panel shows models as un-triaged while the 3D viewer can still render them sensibly if the user loads one before classifying it.

### Session overrides

- **Corsa / Ref / Other** buttons (triage strip or "..." menu) set an in-memory override keyed by `projectId:modelId`.
- **Remove from project** adds the model id to a session **removed** set (and clears overrides). If the model was visible, the app unloads it. Removed files **disappear from the list** for that session — not a TC delete.

Changing classification emits **`visualRefreshRequested`** so an already-loaded model can re-apply 3D styling without a full reload.

## Panel layout vs. classification

`partitionForModelsTab` splits files into three buckets:

- **New section** — models classified as `'new'` (un-triaged).
- **Corsa section** — both **Corsa** and **Reference** (badges distinguish them in the row).
- **Other section** — **Other** only.

The section only renders when it has items, so after the user triages everything the "New model" block disappears automatically.

## 3D viewer lifecycle (load → display)

1. **Eligible format** — Supported 3D types can toggle visibility / load. Some formats require **conversion** (e.g. TRB path) before thumbnails and viewing behave as expected; the row exposes **Convert** until conversion completes.
2. **Load** — On successful iframe load, the host applies **classification-based visuals** (using `getViewerClassification`):
   - **Reference**: reduced opacity, non-selectable behavior in the iframe API, plus entity colorization where entity ids exist.
   - **Corsa / Other / New**: full opacity and normal selection (subject to viewer capabilities).
3. **Reclassify while loaded** — `visualRefreshRequested` triggers `applyModelClassificationVisuals` so reference vs. non-reference styling updates.

Key implementation: `viewer-3d.component.ts` (`applyModelClassificationVisuals`, `colorizeReferenceModelEntities`, `clearReferenceModelColorization`), constants like `REFERENCE_MODEL_OPACITY` in `model-classification.models.ts`.

## Westminster / BOM hook

If viewer classification is **Corsa** and the file name matches the Westminster demo naming rules, the app can treat the model as the **Westminster Pipe Demo** Corsa model for BOM bridging (see BOM panel docs and `isWestminsterCorsaModel`).

## Future direction

- **Persist** classifications and removals per team/project (replace session maps).
- Enrich the standalone `ModelClassification` interface (e.g. `bomStatus`, audit fields) when server contracts exist.
- Auto-accept the suggested classification for models where confidence is very high (e.g. server-side metadata, not just filename pattern).

## Related files

| Area                         | Location                                                                   |
| ---------------------------- | -------------------------------------------------------------------------- |
| Classification service       | `libs/fabui-design/shared/data-access/.../model-classification.service.ts` |
| Types & reference opacity    | `.../model-classification.models.ts`                                       |
| Panel split & actions        | `model-panel-content.component.ts`, `models-tab`                           |
| 3D styling on load / refresh | `viewer-3d.component.ts`                                                   |
