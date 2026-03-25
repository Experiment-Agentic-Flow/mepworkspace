---
issueKey: HON-36641
issueType: Story
backendServicesRequired: false
backendValidationPassed: true
---

# Technical Context: HON-36641

> **[Audit Trail/Summary/Measurement Summary/Designations/Assembly Library] Add best fit options to the column headers**

---

## Backend Services Required: **No**

This is a front-end-only change. The "Fit Content" operation calls `columnOption(id, 'width', 'auto')` and `updateDimensions()` on the DevExtreme DataGrid instance — no server-side data is transmitted. State persistence for column widths is handled client-side (via `UserSettingsApi` for grids that already have state storing, or via the Views system in LiveCount).

---

## Issue Type: Story

---

## 1. Reference Implementation Analysis (HON-36507 — Cost Allocation Grid)

### How best-fit was implemented

The entire fit-content infrastructure already exists in `libs/shared/user-interface/mep-grid`. Implementing it on a new grid requires setting **two boolean flags** on `MEPGridOptions`:

| Flag | Value | Effect |
|------|-------|--------|
| `showContextMenu` | `true` | Activates header right-click context menu via `MepGridColumnContextMenuService` |
| `showSortMenuItems` | `true` | Adds Sort Ascending / Sort Descending / Clear Sorting items before Fit Content |
| `showSortMenuItems` | `false` | Only Fit Content + Fit Content (all columns) |

#### Key service: `MepGridColumnContextMenuService`

**File**: [libs/shared/user-interface/mep-grid/src/lib/services/mep-grid-column-context-menu.service.ts](libs/shared/user-interface/mep-grid/src/lib/services/mep-grid-column-context-menu.service.ts)

```typescript
// Entire context menu logic is here (lines 65–130)
addMenuItems(event: ContextMenuPreparingEvent, showSortMenuItems: boolean): void {
  if (event.target !== 'header' || !event.column) return;

  if (showSortMenuItems) {
    event.items = [
      { icon: '...sort-ascending.svg', text: '...sortAscending',  onItemClick: () => columnOption(id, 'sortOrder', 'asc') },
      { icon: '...sort-descending.svg', text: '...sortDescending', onItemClick: () => columnOption(id, 'sortOrder', 'desc') },
      { text: '...clearSorting', disabled: !hasSorting, onItemClick: () => component.clearSorting() },
      { beginGroup: true, text: '...fitContent',         onItemClick: () => fitColumn(component, columnId) },
      { text: '...fitContentAllColumns', onItemClick: () => fitAllColumns(component) },
    ];
  } else {
    event.items = [
      { text: '...fitContent',         onItemClick: () => fitColumn(component, columnId) },
      { text: '...fitContentAllColumns', onItemClick: () => fitAllColumns(component) },
    ];
  }
}

fitColumn(component: any, columnId: string): void {
  component.columnOption(columnId, 'width', 'auto');  // sets column to auto-width
  component.updateDimensions();
}

fitAllColumns(component: any): void {
  const visibleColumns = component.getVisibleColumns();
  visibleColumns.forEach((col) => {
    if (col.type !== 'selection') {
      const colId = col.dataField || col.name;
      if (colId) component.columnOption(colId, 'width', 'auto');
    }
  });
  component.updateDimensions();
}
```

#### Double-click auto-fit

The double-click handler is set up automatically in `mep-grid.component.ts`'s `ngAfterViewInit()` via `setupColumnAutoFitOnSeparatorDblClick()`. It listens for `dblclick` events within 8px of a column header cell edge and calls `fitColumn()` on the matching column. **No per-grid changes needed for double-click — it activates whenever `showContextMenu = true`.**

#### How the MEP Grid wires it up

**File**: [libs/shared/user-interface/mep-grid/src/lib/components/mep-grid/mep-grid.component.ts](libs/shared/user-interface/mep-grid/src/lib/components/mep-grid/mep-grid.component.ts) (line ~462 and ~881)

```typescript
// ngAfterViewInit (~line 562)
this.setupColumnAutoFitOnSeparatorDblClick();

// onGridContextMenuPreparing (~line 881)
onGridContextMenuPreparing(e: ContextMenuPreparingEvent) {
  if (this.gridOptions.showContextMenu) {
    this.mepGridColumnContextMenuService.addMenuItems(e, this.gridOptions.showSortMenuItems);
    this.markMepGridContextMenuOverlay();
  }
  this.onContextMenuPreparing.emit(e);  // still emits to consumer for row-level context menus
}
```

#### Cost Allocation Reference (HON-36507)

**File**: [libs/hcui/closeout/feature/src/lib/components/cost-allocation-grid/cost-allocation-grid.component.ts](libs/hcui/closeout/feature/src/lib/components/cost-allocation-grid/cost-allocation-grid.component.ts) (lines 73–74)

```typescript
// Before (missing):
// (no showContextMenu setting)

// After (reference pattern):
this.gridOptions.showContextMenu = true;
this.gridOptions.showSortMenuItems = true;
```

---

## 2. Translation Files Analysis

All context menu text is translated via the `mepGrid.contextMenu.*` scope in the shared MEP Grid translation files.

### Current state

| Locale | File | Status |
|--------|------|--------|
| EN (US) | `libs/shared/user-interface/mep-grid/src/lib/assets/i18n/en-US.json` | ✅ Complete |
| EN (GB) | `libs/shared/user-interface/mep-grid/src/lib/assets/i18n/en-GB.json` | ✅ Complete |
| FR | `libs/shared/user-interface/mep-grid/src/lib/assets/i18n/fr.json` | ✅ Complete |
| DE | `libs/shared/user-interface/mep-grid/src/lib/assets/i18n/de.json` | Complete (DE not in scope) |
| **NL** | `libs/shared/user-interface/mep-grid/src/lib/assets/i18n/nl.json` | ❌ **Missing `contextMenu` section** |

### NL translation file — current (lines 1–35)

**File**: [libs/shared/user-interface/mep-grid/src/lib/assets/i18n/nl.json](libs/shared/user-interface/mep-grid/src/lib/assets/i18n/nl.json)

```json
{
  "toolbar": { ... },
  "grouping": { ... },
  "filterRow": {
    "contains": "Bevat",
    ...
    "between": "Tussen"
  }
  // ← NO contextMenu section!
}
```

### Required addition to `nl.json`

```json
{
  "toolbar": { ... },
  "grouping": { ... },
  "filterRow": { ... },
  "contextMenu": {
    "sortAscending": "Sorteren oplopend",
    "sortDescending": "Sorteren aflopend",
    "clearSorting": "Sortering wissen",
    "fitContent": "Auto aanpassen",
    "fitContentAllColumns": "Auto aanpassen (alle kolommen)"
  }
}
```

### FR translation — already present

**File**: [libs/shared/user-interface/mep-grid/src/lib/assets/i18n/fr.json](libs/shared/user-interface/mep-grid/src/lib/assets/i18n/fr.json) (lines 36–42)

```json
"contextMenu": {
  "sortAscending": "Trier par ordre croissant",
  "sortDescending": "Trier par ordre décroissant",
  "clearSorting": "Effacer le tri",
  "fitContent": "Ajuster le contenu",
  "fitContentAllColumns": "Ajuster le contenu (toutes les colonnes)"
}
```

---

## 3. Impacted Components — Exact File Paths and Code Changes

### Grid 1: Audit Trail Grid

**File**: [libs/hcui/takeoff/estimate/feature/src/lib/components/takeoff-audit-trail-grid/takeoff-audit-trail-grid.component.ts](libs/hcui/takeoff/estimate/feature/src/lib/components/takeoff-audit-trail-grid/takeoff-audit-trail-grid.component.ts)

**Change location**: `createGridOptions()` method, lines ~269-271

**Before** (lines ~269–271):
```typescript
    this.gridOptions.showSelectedItemsCount = true;
    this.gridOptions.showFiltersCount = true;
    this.gridOptions.syncLookupFilterValues = false;
```

**After**:
```typescript
    this.gridOptions.showSelectedItemsCount = true;
    this.gridOptions.showFiltersCount = true;
    this.gridOptions.showContextMenu = true;     // HON-36641: enable header fit-content context menu
    this.gridOptions.syncLookupFilterValues = false;
```

**Notes:**
- `showSortMenuItems` is intentionally NOT set (defaults to `false`), per AC-14 (sort options must NOT appear in Audit Trail)
- Row context menu (edit/duplicate/replace) already works via `onContextMenuPreparing` — this change does not break it
- State persistence: **Already working** via `createCustomSave`/`createCustomLoad` with `UserSettingsApi` (key: `'auditTrailGrid'`, stateParts: `['columns', 'filterValues', 'filterPanel']`)

---

### Grid 2 & 3: Assembly Library and Designations Items Table

Both use the same component (`AssemblyItemsGridComponent`), with `assemblyCategory` input controlling whether it's Assembly Library or Designation. A single code change covers both ACs.

**File**: [libs/hcui/takeoff/assemblies/feature/src/lib/components/assembly-items-grid/assembly-items-grid.component.ts](libs/hcui/takeoff/assemblies/feature/src/lib/components/assembly-items-grid/assembly-items-grid.component.ts)

**Change location**: `setupGridOptions()` private method, line ~274

**Before** (lines ~272–276):
```typescript
  private setupGridOptions() {
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.editing.refreshMode = 'repaint';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.noDataText = ...
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.repaintChangesOnly = true;
    this.gridOptions.allowColumnReordering = false;
```

**After**:
```typescript
  private setupGridOptions() {
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.editing.refreshMode = 'repaint';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.noDataText = ...
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.repaintChangesOnly = true;
    this.gridOptions.allowColumnReordering = false;
    this.gridOptions.showContextMenu = true;     // HON-36641: enable header fit-content context menu
```

**Notes:**
- Sort options NOT added (AC-14 — no sort options for Assembly Library / Designations)
- State persistence: **No stateStoring configured** for this grid. See Risk 1.

---

### Grid 4: LiveCount Summary Grid

The grid is configured via `TakeoffItemGridConfig.initializeConfigurations()`.

**File**: [libs/livecount/quantity-takeoff/feature/src/lib/components/takeoff-item-grid/configuration/takeoff-item-grid-config.ts](libs/livecount/quantity-takeoff/feature/src/lib/components/takeoff-item-grid/configuration/takeoff-item-grid-config.ts)

**Change location**: `initializeConfigurations()`, lines ~126–130

**Before** (lines ~126–130):
```typescript
  public async initializeConfigurations(): Promise<void> {
    this.options = createGridOptions({
      columns: this.getAllApplicableColumns(),
      toolbarOptions: createToolbarOptions(),
    });
    const userId = await firstValueFrom(this.stateService.userId$);
    this.options.stateStoring.storageKey = `takeoff-manager-grid-user-state-${userId}`;
  }
```

**After**:
```typescript
  public async initializeConfigurations(): Promise<void> {
    this.options = createGridOptions({
      columns: this.getAllApplicableColumns(),
      toolbarOptions: createToolbarOptions(),
    });
    const userId = await firstValueFrom(this.stateService.userId$);
    this.options.stateStoring.storageKey = `takeoff-manager-grid-user-state-${userId}`;
    this.options.showContextMenu = true;         // HON-36641: enable header context menu
    this.options.showSortMenuItems = true;       // HON-36641: sort ascending/descending/clear (AC-4)
  }
```

**Context**: `TakeoffItemGridComponent` (`mep-quantity-takeoff-item-grid`) is the LiveCount Summary grid. It does not currently have `(onContextMenuPreparing)` bound in its HTML template — no changes needed to the template because there is no consumer-level context menu handler for rows. The MEP Grid will handle everything internally.

**State persistence**: The grid uses `this.options.stateStoring.storageKey` set per user, but `customSave`/`customLoad` are not explicitly set —see Risk 2.

---

### Grid 5: LiveCount Measurement Summary Grid

**File**: [libs/shared/estimating/measurements/feature/src/lib/components/measurement-summary/measurement-summary.component.ts](libs/shared/estimating/measurements/feature/src/lib/components/measurement-summary/measurement-summary.component.ts)

#### Change A: Enable context menu in `gridOptions` computed signal

**Change location**: `readonly gridOptions = computed(...)`, lines ~347–370

**Before** (lines ~347–370):
```typescript
  readonly gridOptions = computed(() => {
    const gridOptions = createGridOptions({
      columns: this.columns(),
    });

    gridOptions.selection.mode = 'single';
    gridOptions.editing.mode = 'cell';
    gridOptions.sorting = this.gridOptionsSorting;
    gridOptions.scrolling.mode = 'virtual';
    gridOptions.filterRow.visible = true;
    gridOptions.filterRow.showOperationChooser = true;
    // keep grid translations for filtering
    gridOptions.filterRow = { ...(this.filterRowOptions || {}), ...gridOptions.filterRow };
    this.filterRowOptions = gridOptions.filterRow;

    gridOptions.rowDragging = { allowReordering: false, allowDropInsideItem: false, showDragIcons: false };
    gridOptions.noDataText = this.translate('noDataWithFilters');
    gridOptions.stateStoring.storageKey = 'mep-measurement-summary_grid';
    gridOptions.dataSource = this.dataSource();

    return gridOptions;
  });
```

**After**:
```typescript
  readonly gridOptions = computed(() => {
    const gridOptions = createGridOptions({
      columns: this.columns(),
    });

    gridOptions.selection.mode = 'single';
    gridOptions.editing.mode = 'cell';
    gridOptions.sorting = this.gridOptionsSorting;
    gridOptions.scrolling.mode = 'virtual';
    gridOptions.filterRow.visible = true;
    gridOptions.filterRow.showOperationChooser = true;
    // keep grid translations for filtering
    gridOptions.filterRow = { ...(this.filterRowOptions || {}), ...gridOptions.filterRow };
    this.filterRowOptions = gridOptions.filterRow;

    gridOptions.rowDragging = { allowReordering: false, allowDropInsideItem: false, showDragIcons: false };
    gridOptions.noDataText = this.translate('noDataWithFilters');
    gridOptions.stateStoring.storageKey = 'mep-measurement-summary_grid';
    gridOptions.showContextMenu = true;          // HON-36641: enable header context menu
    gridOptions.showSortMenuItems = true;        // HON-36641: sort ascending/descending/clear (AC-5)
    gridOptions.dataSource = this.dataSource();

    return gridOptions;
  });
```

#### Change B: Fix `onContextMenuPreparing` null guard

The existing handler accesses `e.row.rowType` without a null check. For header context menu events, `e.row` is `undefined` in DevExtreme, which would throw a TypeError when `showContextMenu = true` activates header events.

**File**: [libs/shared/estimating/measurements/feature/src/lib/components/measurement-summary/measurement-summary.component.ts](libs/shared/estimating/measurements/feature/src/lib/components/measurement-summary/measurement-summary.component.ts) (lines ~484–502)

**Before** (lines ~484–488):
```typescript
  onContextMenuPreparing(e: ContextMenuPreparingEvent) {
    if (e.row.rowType !== 'data') {
      return;
    }

    e.items = [
      {
        html: `<div style='...'>...</div>`,
        onItemClick: () => { ... findOnDrawing ... },
      },
    ];
  }
```

**After**:
```typescript
  onContextMenuPreparing(e: ContextMenuPreparingEvent) {
    // Header context menu is handled by MEPGrid showContextMenu option.
    // e.row is undefined for header events, so guard before accessing it.
    if (!e.row || e.row.rowType !== 'data') {
      return;
    }

    e.items = [
      {
        html: `<div style='...'>...</div>`,
        onItemClick: () => { ... findOnDrawing ... },
      },
    ];
  }
```

**State persistence**: Has `stateStoring.storageKey = 'mep-measurement-summary_grid'` but no `customSave`/`customLoad` — see Risk 2.

---

## 4. New Files

No new files are required. All changes are additions to existing files.

---

## 5. External Dependencies

No new NPM packages required. Everything is already available:
- `@hcworkspace/shared/user-interface/mep-grid` — already exports `showContextMenu`, `showSortMenuItems`
- `MepGridColumnContextMenuService` — already implements fit content and sort logic
- DevExtreme DataGrid — already supports `columnOption(field, 'width', 'auto')`

---

## 6. Backend Service Dependencies

**Not applicable.** This story has no backend impact.

---

## 7. Plan Agent Output

*(Subagent unavailable — manual plan follows with implementation-ready detail)*

### Step-by-step Implementation Plan

#### Step 1: Audit Trail — enable context menu (hcui)
**File**: `libs/hcui/takeoff/estimate/feature/src/lib/components/takeoff-audit-trail-grid/takeoff-audit-trail-grid.component.ts`

In `createGridOptions()` (~line 270), add one line:
```typescript
this.gridOptions.showContextMenu = true;
```
(After `this.gridOptions.showFiltersCount = true;`)

No sort options. No template change. State persistence already works.

---

#### Step 2: Assembly Library & Designations — enable context menu (hcui)
**File**: `libs/hcui/takeoff/assemblies/feature/src/lib/components/assembly-items-grid/assembly-items-grid.component.ts`

In `setupGridOptions()` (~line 274), add one line:
```typescript
this.gridOptions.showContextMenu = true;
```
(After `this.gridOptions.allowColumnReordering = false;`)

No sort options. Both `assemblyCategory = Assembly` and `assemblyCategory = Designation` are served by this single change.

---

#### Step 3: LiveCount Summary — enable context menu + sort (LiveCount)
**File**: `libs/livecount/quantity-takeoff/feature/src/lib/components/takeoff-item-grid/configuration/takeoff-item-grid-config.ts`

In `initializeConfigurations()` (~line 129), after `storageKey` assignment, add:
```typescript
this.options.showContextMenu = true;
this.options.showSortMenuItems = true;
```

---

#### Step 4: LiveCount Measurement Summary — enable context menu + fix handler (shared)
**File**: `libs/shared/estimating/measurements/feature/src/lib/components/measurement-summary/measurement-summary.component.ts`

4a. In `gridOptions = computed(...)` (~line 367), after `stateStoring.storageKey`, add:
```typescript
gridOptions.showContextMenu = true;
gridOptions.showSortMenuItems = true;
```

4b. In `onContextMenuPreparing()` (~line 485), add null guard:
```typescript
if (!e.row || e.row.rowType !== 'data') {
```

---

#### Step 5: Add NL translations
**File**: `libs/shared/user-interface/mep-grid/src/lib/assets/i18n/nl.json`

Add `contextMenu` section before the closing `}`:
```json
  "contextMenu": {
    "sortAscending": "Sorteren oplopend",
    "sortDescending": "Sorteren aflopend",
    "clearSorting": "Sortering wissen",
    "fitContent": "Auto aanpassen",
    "fitContentAllColumns": "Auto aanpassen (alle kolommen)"
  }
```

---

#### Step 6: Investigate state persistence for Assembly Items Grid (Risk mitigation)

The `AssemblyItemsGridComponent` has no `stateStoring` configured. If AC-10 must be fully satisfied:

**Option A** (minimal): Accept no cross-session persistence. Column widths reset when the panel re-opens. The assembly panel is instance-based, not route-based, so this may be acceptable.

**Option B** (full AC-10 compliance): Add `UserSettingsApi` persistence using a storage key like `'assembly-items-grid'`:
```typescript
// In assembly-items-grid.component.ts constructor – inject UserSettingsApi
// In setupGridOptions():
this.gridOptions.stateStoring = {
  enabled: true,
  type: 'custom',
  customSave: createCustomSave({
    userSettingsApi: this.userSettingsApi,
    storageKey: 'assembly-items-grid',
    stateParts: ['columns'],
  }),
  customLoad: createCustomLoad(
    { userSettingsApi: this.userSettingsApi, storageKey: 'assembly-items-grid' },
    this.gridOptions.columns
  ),
};
```

Note: `createCustomSave` / `createCustomLoad` are already exported from `@hcworkspace/shared/user-interface/mep-grid`.

---

#### Step 7: Investigate state persistence for Measurement Summary Grid (Risk mitigation)

The `MeasurementSummaryComponent` sets `stateStoring.storageKey` but has no `customSave`/`customLoad`. For column-width persistence to work, add:
```typescript
// The gridOptions.stateStoring already has storageKey set to 'mep-measurement-summary_grid'
// The type is 'custom' but customSave/customLoad are undefined → no-op
// To fix, inject UserSettingsApi and set:
gridOptions.stateStoring.customSave = createCustomSave({
  userSettingsApi: this.userSettingsApi,
  storageKey: 'mep-measurement-summary_grid',
  stateParts: ['columns'],
});
gridOptions.stateStoring.customLoad = createCustomLoad(
  { userSettingsApi: this.userSettingsApi, storageKey: 'mep-measurement-summary_grid' },
  gridOptions.columns
);
```

`UserSettingsApi` is already imported in the component (via `userSettingsApi` field).

---

#### Step 8: Investigate state persistence for LiveCount Summary Grid (Risk mitigation)

`TakeoffItemGridConfig` sets `stateStoring.storageKey` but no `customSave`/`customLoad`. The LiveCount app uses a **Views system** (`MepGridViewsFacade`) for grid state management. This is a dedicated feature that saves the full grid state (including column widths) to `ApplicationSettingsGroup`. Column widths from "Fit Content" will be saved as part of the view state when the user explicitly saves. **This is the existing LiveCount persistence mechanism and likely satisfies AC-10.**

No changes needed here unless explicit per-column-resize auto-save is required (which the Views system does not do automatically on API calls).

---

#### Step 9: Write/update unit tests

| Component | Test file | What to test |
|-----------|-----------|--------------|
| `TakeoffAuditTrailGridComponent` | `takeoff-audit-trail-grid.component.spec.ts` | `gridOptions.showContextMenu === true` |
| `AssemblyItemsGridComponent` | `assembly-items-grid.component.spec.ts` | `gridOptions.showContextMenu === true` |
| `TakeoffItemGridConfig` | `takeoff-item-grid-config.spec.ts` | `options.showContextMenu === true`, `options.showSortMenuItems === true` |
| `MeasurementSummaryComponent` | `measurement-summary.component.spec.ts` | `gridOptions().showContextMenu === true`; `onContextMenuPreparing` with header event does not throw |
| NL translations | Manual / snapshot | `contextMenu` keys present and correct |

---

#### Step 10: Manual QA checklist (per AC)

- AC-1: Right-click Audit Trail column header → see exactly: "Fit Content", "Fit Content (all columns)"
- AC-2: Same in Assembly Library create/edit panel
- AC-3: Same in Designation create/edit panel
- AC-4: Right-click LiveCount Summary column header → see: Sort Ascending, Sort Descending, Clear Sorting, Fit Content, Fit Content (all columns)
- AC-5: Same in Measurement Summary
- AC-6: Click Fit Content → only targeted column resizes
- AC-7: Click Fit Content (all columns) → all visible columns resize
- AC-8: Sort options in LiveCount grids work correctly
- AC-9: Double-click column separator → Fit Content for that column fires
- AC-10: After fit content, navigate away and return; verify widths persist
- AC-11: Fit Content menu item has NO icon
- AC-12: Dutch UI → all labels in NL
- AC-13: French UI → all labels in FR
- AC-14: Audit Trail / Assembly Library / Designations menus have NO sort options

---

## 8. Security Considerations

- No user data is transmitted with this change. Context menu actions call client-side DevExtreme APIs only.
- No `innerHTML` / `bypassSecurityTrust*` usage introduced.
- No authentication or token changes.

---

## 9. Feasibility Analysis

**Complexity**: Low

The feat infrastructure already exists in the shared MEP Grid library from HON-36507. All 5 grids are `mep-grid` consumers. The changes are mechanical flag assignments in existing methods. The only substantive work is:
1. The null guard in `MeasurementSummaryComponent.onContextMenuPreparing()`
2. Adding the NL translations
3. Deciding on column-width persistence for Assembly Items / Measurement Summary (see Risks below)

**Effort estimate**: Small — fits within a single sprint.

---

## 10. Risks and Open Questions

### Risk 1 — Column-width persistence for Assembly Library / Designations (Medium)

**Issue**: `AssemblyItemsGridComponent` has no `stateStoring` configuration. Column widths applied via "Fit Content" will reset when the assembly/designation panel is re-opened.

**Mitigation**: The panel is a side-drawer (instance-based, not route-based). Within a single panel session, widths are retained. If AC-10 requires cross-session persistence, Option B from Step 6 must be implemented. Recommend clarifying with the PO before starting.

---

### Risk 2 — Column-width persistence for Measurement Summary (Low-Medium)

**Issue**: `MeasurementSummaryComponent` sets `stateStoring.storageKey` but has no `customSave`/`customLoad`. Column widths applied via "Fit Content" are NOT persisted.

**Mitigation**: `UserSettingsApi` is already injected in the component. Implementing `customSave`/`customLoad` (Step 7) is straightforward and low-risk.

---

### Risk 3 — LiveCount Summary Grid persistence depends on Views system (Low)

**Issue**: `TakeoffItemGridConfig` configures a user-specific storage key but no `customSave`/`customLoad`. The LiveCount Views system (`MepGridViewsFacade`) saves full grid state explicitly when the user saves a view; it does NOT auto-save on every API column width change.

**Implication**: After "Fit Content", column widths will be visible in the current session but will only persist if the user manually saves the current view. This is the existing LiveCount persistence model.

**Mitigation**: Acceptable unless the PO specifically requires auto-save of column widths on resize. If auto-save is required, investigate `MepGridViewsFacade.updateMepGridView()`.

---

### Open Question 1 — Scope of NL translations

The brief says "In LiveCount, all options are translated to Dutch." The `mepGrid.contextMenu` translations are in a **shared library** used across all apps. Adding NL translations to `nl.json` will affect ALL apps that use MEP Grid in NL locale — not just LiveCount. This is the correct and desirable behaviour; confirming it is intentional.

### Open Question 2 — FR translations for Audit Trail / Assembly / Designations

FR translations in `fr.json` are already present (from HON-36507) and will automatically apply to all apps including Audit Trail/Assembly/Designations. This satisfies AC-13 at no extra cost.

### Open Question 3 — Column persistence for Assembly Items Grid

Clarify with PO: must column widths persist across panel open/close sessions for the Assembly Library and Designation item tables? If yes, implement Option B from Step 6.

---

## 11. Validation Gates

### General Validation

| Gate | Status |
|------|--------|
| Issue type detected | ✅ Story |
| Backend services required field declared | ✅ No |
| All 5 target grids identified with exact file paths | ✅ |
| Reference implementation analysed | ✅ Cost Allocation Grid (`HON-36507`) |
| Before/after code snippets provided | ✅ All 5 grids |
| Translation files identified and status confirmed | ✅ NL missing; FR/EN complete |
| State persistence analysed | ✅ Risk items documented |
| Implementation steps actionable without fabrication | ✅ |

### Backend Validation Gate

**Result**: PASSED (N/A — No backend services involved)

---

## 12. Affected File Summary

| File | Change Type | Scope |
|------|-------------|-------|
| [libs/hcui/takeoff/estimate/feature/src/lib/components/takeoff-audit-trail-grid/takeoff-audit-trail-grid.component.ts](libs/hcui/takeoff/estimate/feature/src/lib/components/takeoff-audit-trail-grid/takeoff-audit-trail-grid.component.ts) | Modify | Add `showContextMenu = true` in `createGridOptions()` |
| [libs/hcui/takeoff/assemblies/feature/src/lib/components/assembly-items-grid/assembly-items-grid.component.ts](libs/hcui/takeoff/assemblies/feature/src/lib/components/assembly-items-grid/assembly-items-grid.component.ts) | Modify | Add `showContextMenu = true` in `setupGridOptions()` |
| [libs/livecount/quantity-takeoff/feature/src/lib/components/takeoff-item-grid/configuration/takeoff-item-grid-config.ts](libs/livecount/quantity-takeoff/feature/src/lib/components/takeoff-item-grid/configuration/takeoff-item-grid-config.ts) | Modify | Add `showContextMenu = true` + `showSortMenuItems = true` in `initializeConfigurations()` |
| [libs/shared/estimating/measurements/feature/src/lib/components/measurement-summary/measurement-summary.component.ts](libs/shared/estimating/measurements/feature/src/lib/components/measurement-summary/measurement-summary.component.ts) | Modify | Add `showContextMenu = true` + `showSortMenuItems = true` in `gridOptions` computed; fix `onContextMenuPreparing` null guard |
| [libs/shared/user-interface/mep-grid/src/lib/assets/i18n/nl.json](libs/shared/user-interface/mep-grid/src/lib/assets/i18n/nl.json) | Modify | Add `contextMenu` section with NL translations |
| `libs/hcui/takeoff/assemblies/feature/src/lib/components/assembly-items-grid/assembly-items-grid.component.ts` | Conditionally modify | Add `UserSettingsApi` state storing (Risk 1 mitigation, if required) |
| `libs/shared/estimating/measurements/feature/src/lib/components/measurement-summary/measurement-summary.component.ts` | Conditionally modify | Add `customSave`/`customLoad` using existing `userSettingsApi` (Risk 2 mitigation, if required) |
