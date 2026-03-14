# Work Packages Panel Implementation Guide

**Date**: 2026-02-12
**Feature**: Work Packages panel in 3D viewer model panel
**Status**: Implemented

## Design Decisions

- **Ownership model**: Work packages own assemblies + loose parts by reference (not raw element IDs)
- **Cardinality**: One WP per assembly, one WP per loose part
- **Creation flow**: Create empty shell (name, dates, color), then populate
- **Naming**: Auto-generated "WP-001" prefix + number
- **Delete behavior**: Assemblies become unassigned
- **Form location**: Inline in Work Packages tab (same pattern as assemblies)
- **3D viewer**: Colorize by WP color; Select & Zoom (no hover highlight, no "color by" overlay)
- **Loose parts**: Built in first pass
- **No Transloco**: Plain strings, consistent with existing viewer components
- **Sync**: Eventually syncs with standalone work-packages model, but lightweight for now

## Architecture

### Data Model

`IFabItem` with `fabItemType: 'wp'` is the core work package type. Key fields:

- `startDate` (new) — fabrication start date
- `deliveryDate` — end / need-by date
- `workPackageColor` — display color for 3D viewer colorization
- `description` — optional text description
- `children` — contains `'loose'` container with `'lc'` items for loose parts
- `fabDataWorkPackage` — WP-specific metadata (status)

New request/result interfaces:

- `WorkPackageCreateRequest` — name, startDate, endDate, color, description
- `WorkPackageUpdateRequest` — workPackageId + optional field updates

### NgRx State Management

All WP state lives in the existing `assemblyState` slice for simplicity:

- **State**: `workPackageMap: Record<string, IFabItem>`, `workPackageLoading`, `workPackageError`
- **Actions**: `createWorkPackage`, `updateWorkPackage`, `deleteWorkPackage`, `addLoosePartsToWorkPackage`, `removeLoosePartsFromWorkPackage` (each with Success/Failure)
- **Reducer**: Handlers for all CRUD + loose part actions, plus fixed `loadWorkPackageDataSuccess/Failure` handlers
- **Selectors**: `selectWorkPackageById`, `selectLoosePartsByWorkPackage`, `selectAllLoosePartElementIds`, `selectUsedWorkPackageColors`
- **Effects**: Local effects for all CRUD + loose parts (TODO: wire to actual API)
- **Facade**: Exposes new observables and methods for components

### Component Structure

```
work-packages-tab/
  work-packages-tab.component.ts         — Orchestrator with 5 modes
  work-packages-tab.component.scss
  components/
    work-package-form/                    — Create/edit form
    work-package-list/                    — Searchable list with header
    work-package-list-item/               — Individual WP card with actions
    work-package-detail/                  — Detail view with assemblies + loose parts
```

### Tab Modes

1. **list** (default): Create button + searchable WP list
2. **create**: Inline form (name, dates, color, description)
3. **edit**: Same form pre-populated with existing WP data
4. **detail**: View WP contents, manage assemblies + loose parts, colorize, zoom
5. **selectLooseParts**: 3D viewer element selection for adding loose parts

### 3D Viewer Integration

- **Colorize**: Applies WP color to all elements (assemblies + loose parts) via `ViewerIntegrationService.colorizeElements()`
- **Select & Zoom**: Selects all WP elements and zooms to fit via `ViewerIntegrationService.selectAndZoomToElements()` (new method)
- **Assembly form WP dropdown**: Already wired — shows real WP data from the store

## Files Modified

### State Management

- `libs/fabui-design/shared/data-access/src/lib/models/assembly.model.ts` — Added `startDate`, `WorkPackageCreateRequest`, `WorkPackageUpdateRequest`
- `libs/fabui-design/shared/data-access/src/lib/+state/assembly/assembly.actions.ts` — Added WP CRUD + loose part actions
- `libs/fabui-design/shared/data-access/src/lib/+state/assembly/assembly.reducer.ts` — Fixed WP data loading, added all handlers
- `libs/fabui-design/shared/data-access/src/lib/+state/assembly/assembly.selectors.ts` — Added WP selectors
- `libs/fabui-design/shared/data-access/src/lib/+state/assembly/assembly.effects.ts` — Added WP effects
- `libs/fabui-design/shared/data-access/src/lib/+state/assembly/assembly.facade.ts` — Extended with WP methods
- `libs/fabui-design/shared/data-access/src/lib/services/assembly/viewer-integration.service.ts` — Added `selectAndZoomToElements()`

### UI Components (new)

- `work-packages-tab/work-packages-tab.component.ts` (rewrite)
- `work-packages-tab/work-packages-tab.component.scss` (new)
- `work-packages-tab/components/work-package-form/` (new)
- `work-packages-tab/components/work-package-list/` (new)
- `work-packages-tab/components/work-package-list-item/` (new)
- `work-packages-tab/components/work-package-detail/` (new)

### Wiring

- `model-panel-content/model-panel-content.component.ts` — Added WP facade subscriptions
- `model-panel-content/model-panel-content.component.html` — Passes `allAssemblies` and `selectedElementIds` to WP tab

## Styling Conventions

- All SCSS files use `@import 'trimbleThemes/theme.scss'`
- Theme-aware CSS variables for colors/borders/backgrounds
- Dark mode via `:host-context([data-theme='modus-modern-dark'])`
- Modus Web Component wrappers from `@hcworkspace/fabui-design/ui-components`

## Future Enhancements

- Wire effects to actual API endpoints (currently local state only)
- Assembly dropdown in detail view (currently assigns first unassigned)
- Ghost already-assigned elements during loose part selection
- Unit tests for all new components, reducers, selectors, effects
