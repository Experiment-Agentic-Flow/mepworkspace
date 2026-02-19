# Fabui-design CommonJS Mitigation Notes

This file tracks CommonJS warnings for `npx nx build fabui-design` and the scoped mitigation applied for this app target.

## Current warning origins

- `lodash` from `libs/shared/legacy/utils-common/src/lib/services/grid-row-manager/grid-row-manager.service.ts`
- `guid-typescript` from `libs/shared/legacy/utils-common/src/lib/services/grid-row-manager/new-row.model.ts`
- `mousetrap` from `angular2-hotkeys`
- `devexpress-diagram` from `devextreme`
- `devextreme-quill` from `devextreme`
- `jszip` from `devextreme`
- `devexpress-gantt` from `devextreme`

## Scoped mitigation applied

- Added `allowedCommonJsDependencies` under `apps/fabui-design/project.json` build options.
- Scope is limited to the `fabui-design` application build target.
- This suppresses known, intentional warnings while keeping the rest of the workspace unchanged.

## Follow-up replacement candidates

- Replace `angular2-hotkeys` (mousetrap) with an ESM-friendly hotkey utility where feasible.
- Replace direct `lodash` usage in legacy shared utilities with native JS or `lodash-es`.
- Evaluate DevExtreme features in use and move away from modules that require CommonJS-only side packages.
