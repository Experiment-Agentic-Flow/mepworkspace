---
issueKey: HON-36641
issueType: Story
specType: Plan
status: Draft
storyPoints: 5
sprint: 26.Mar.2 Quantum
epic: HON-3412
author: GitHub Copilot (Specs Writer)
date: 2026-03-25
version: 1.0
backendServicesRequired: false
---

# SPEC-HON-36641-Plan: Add Best Fit Options to Column Headers

> **[Audit Trail / Summary / Measurement Summary / Designations / Assembly Library]**  
> Add best-fit column resizing (context menu + double-click) to 5 grids that already consume `mep-grid`.

---

## 1. Overview

- **Jira Ticket**: HON-36641
- **Goal**: Enable column header context menus with "Fit Content" / "Fit Content (all columns)" options across five grids in the MEP Quantum web app, matching the pattern already shipped in HON-36507 (Cost Allocation). LiveCount grids additionally expose sort menu items. Double-click on a column resize handle triggers auto-fit for a single column.
- **Success Criteria**:
  - All five grids display the correct context menu options as defined in the acceptance criteria (AC-1 through AC-5).
  - Double-click auto-fit works in all five grids (AC-9).
  - No sort options appear in Audit Trail, Assembly Library, or Designations menus (AC-14).
  - Dutch (NL) translations are present and correct for all context menu labels (AC-12).
  - No regressions to existing row-level context menus or state persistence.
- **Priority**: Undecided (Sprint: 26.Mar.2 Quantum)
- **Estimated Complexity**: Low — all infrastructure already exists from HON-36507; changes are flag assignments and one null guard fix.

---

## 2. Background & Context

### Business Context

Estimators currently must manually drag to resize grid columns across multiple views. The feature delivers automatic best-fit resizing consistent with:

- **HON-36507** — Cost Allocation grid (reference implementation): already ships `MepGridColumnContextMenuService`, `MEPGridOptions.showContextMenu`, and `MEPGridOptions.showSortMenuItems` in the shared `mep-grid` library.

### How `mep-grid` Infrastructure Works

Once `showContextMenu = true` is set on a `MEPGridOptions` object:

1. `MepGridComponent.onGridContextMenuPreparing()` (line ~881 in [libs/shared/user-interface/mep-grid/src/lib/components/mep-grid/mep-grid.component.ts](libs/shared/user-interface/mep-grid/src/lib/components/mep-grid/mep-grid.component.ts)) delegates to `MepGridColumnContextMenuService.addMenuItems()`.
2. The service populates `event.items` with Fit Content items (and optionally sort items when `showSortMenuItems = true`).
3. `mep-grid` also wires double-click via `setupColumnAutoFitOnSeparatorDblClick()` in `ngAfterViewInit` — activated automatically when `showContextMenu = true`.

**No changes to the shared `mep-grid` library are needed** — only the five consuming components/configurations.

### Dependencies

| Dependency | Status |
|---|---|
| HON-36507 — Cost Allocation best-fit (reference) | ✅ Complete |
| `MepGridColumnContextMenuService` | ✅ Already in mep-grid |
| `MEPGridOptions.showContextMenu` / `showSortMenuItems` | ✅ Already available |
| FR translations (`fr.json` contextMenu section) | ✅ Already present |
| NL translations (`nl.json` contextMenu section) | ❌ Missing — added in this story |

---

## 3. Requirements

### 3.1 Functional Requirements

| ID | Requirement |
|----|-------------|
| FR-1 | **Audit Trail grid** — Context menu on column headers with exactly: *Fit Content*, *Fit Content (all columns)*. No sort items. |
| FR-2 | **Assembly Library items table** — Same context menu as FR-1. Covers both `assemblyCategory = Assembly` and `assemblyCategory = Designation` (single shared component). |
| FR-3 | **Designations items table** — Same component as Assembly Library; covered by FR-2 change. |
| FR-4 | **LiveCount Summary grid** — Context menu with: *Sort Ascending*, *Sort Descending*, *Clear Sorting*, *Fit Content*, *Fit Content (all columns)*. |
| FR-5 | **LiveCount Measurement Summary grid** — Same context menu as FR-4. |
| FR-6 | **Double-click** — Double-clicking the column resize handle triggers *Fit Content* for that column in all affected grids. |
| FR-7 | **Column width persistence** — Resulting widths are retained via existing persistence mechanisms (see Architecture §4.4 for grid-by-grid analysis). |
| FR-8 | **Icon suppression** — *Fit Content* menu item MUST NOT display a special icon. |
| FR-9 | **NL translations** — All five context menu keys present and correct in `nl.json`. |
| FR-10 | **Scope exclusion** — Sort items MUST NOT appear in Audit Trail, Assembly Library, or Designations menus. |

### 3.2 Non-Functional Requirements

- **Performance**: Column auto-resize completes in < 500 ms for typical data volumes (DevExtreme `columnOption` + `updateDimensions` are synchronous operations).
- **Accessibility**: Context menu items are keyboard-navigable (Tab / Enter / Escape) and carry appropriate ARIA roles — provided natively by DevExtreme.
- **Internationalisation**: NL and FR translations required for all new menu strings.
- **Browser Compatibility**: All browsers supported by MEP Quantum web app.
- **Security**: No server-side data transmitted; all operations are client-side.

---

## 4. Architecture & Technical Design

### 4.1 Nx Library Structure

No new libraries are created. All changes are in existing libraries:

| Library | Type | Change |
|---------|------|--------|
| `libs/hcui/takeoff/estimate/feature` | feature | Enable context menu on Audit Trail grid |
| `libs/hcui/takeoff/assemblies/feature` | feature | Enable context menu on Assembly Items grid |
| `libs/livecount/quantity-takeoff/feature` | feature | Enable context menu + sort on LiveCount Summary grid |
| `libs/shared/estimating/measurements/feature` | feature | Enable context menu + sort on Measurement Summary; fix null guard |
| `libs/shared/user-interface/mep-grid` | shared/ui | Add NL `contextMenu` translations to `nl.json` |

> Layering rules: see [.github/skills/nx-patterns/SKILL.md](.github/skills/nx-patterns/SKILL.md)

### 4.2 Component Architecture

All five grids are existing `mep-grid` consumers. No new components or services are created.

#### Angular Patterns

- `MeasurementSummaryComponent` uses a `computed()` signal for `gridOptions` — the two new flag assignments go inside this `computed()` block.
- All other grids use imperative `createGridOptions()` / `setupGridOptions()` / `initializeConfigurations()` — plain property assignments.

> Angular 21+ patterns: see [.github/copilot-instructions.md](.github/copilot-instructions.md)

### 4.3 State Management

No NgRx state changes. Column width persistence is managed per-grid by existing mechanisms (see §4.5).

### 4.4 Exact File Changes

#### Change 1 — Audit Trail Grid

**File**: [libs/hcui/takeoff/estimate/feature/src/lib/components/takeoff-audit-trail-grid/takeoff-audit-trail-grid.component.ts](libs/hcui/takeoff/estimate/feature/src/lib/components/takeoff-audit-trail-grid/takeoff-audit-trail-grid.component.ts)

In `createGridOptions()` (~line 270), add after `this.gridOptions.showFiltersCount = true;`:

```typescript
// Before
this.gridOptions.showSelectedItemsCount = true;
this.gridOptions.showFiltersCount = true;
this.gridOptions.syncLookupFilterValues = false;

// After
this.gridOptions.showSelectedItemsCount = true;
this.gridOptions.showFiltersCount = true;
this.gridOptions.showContextMenu = true;     // HON-36641: enable header fit-content context menu
this.gridOptions.syncLookupFilterValues = false;
```

`showSortMenuItems` is intentionally omitted (defaults `false`) — per FR-10 / AC-14.

#### Change 2 — Assembly Library & Designations Items Grid (one change covers both)

**File**: [libs/hcui/takeoff/assemblies/feature/src/lib/components/assembly-items-grid/assembly-items-grid.component.ts](libs/hcui/takeoff/assemblies/feature/src/lib/components/assembly-items-grid/assembly-items-grid.component.ts)

In `setupGridOptions()` (~line 274), add after `this.gridOptions.allowColumnReordering = false;`:

```typescript
// Before
this.gridOptions.allowColumnReordering = false;

// After
this.gridOptions.allowColumnReordering = false;
this.gridOptions.showContextMenu = true;     // HON-36641: enable header fit-content context menu
```

`assemblyCategory` input controls Assembly Library vs Designation display — both are served by this single change.

#### Change 3 — LiveCount Summary Grid

**File**: [libs/livecount/quantity-takeoff/feature/src/lib/components/takeoff-item-grid/configuration/takeoff-item-grid-config.ts](libs/livecount/quantity-takeoff/feature/src/lib/components/takeoff-item-grid/configuration/takeoff-item-grid-config.ts)

In `initializeConfigurations()` (~line 129), after the `storageKey` assignment:

```typescript
// Before
this.options.stateStoring.storageKey = `takeoff-manager-grid-user-state-${userId}`;

// After
this.options.stateStoring.storageKey = `takeoff-manager-grid-user-state-${userId}`;
this.options.showContextMenu = true;         // HON-36641: enable header context menu
this.options.showSortMenuItems = true;       // HON-36641: sort ascending/descending/clear (AC-4)
```

#### Change 4a — Measurement Summary Grid: enable context menu

**File**: [libs/shared/estimating/measurements/feature/src/lib/components/measurement-summary/measurement-summary.component.ts](libs/shared/estimating/measurements/feature/src/lib/components/measurement-summary/measurement-summary.component.ts)

In `readonly gridOptions = computed(...)` (~line 367), after `stateStoring.storageKey` assignment:

```typescript
// Before
gridOptions.stateStoring.storageKey = 'mep-measurement-summary_grid';
gridOptions.dataSource = this.dataSource();

// After
gridOptions.stateStoring.storageKey = 'mep-measurement-summary_grid';
gridOptions.showContextMenu = true;          // HON-36641: enable header context menu
gridOptions.showSortMenuItems = true;        // HON-36641: sort ascending/descending/clear (AC-5)
gridOptions.dataSource = this.dataSource();
```

#### Change 4b — Measurement Summary Grid: fix null guard

**Same file** (~line 485). The `onContextMenuPreparing` handler accesses `e.row.rowType` without a null check. When `showContextMenu = true`, DevExtreme fires the event for header clicks with `e.row === undefined`, causing a TypeError.

```typescript
// Before
onContextMenuPreparing(e: ContextMenuPreparingEvent) {
  if (e.row.rowType !== 'data') {
    return;
  }
  // ...row-level menu items...
}

// After
onContextMenuPreparing(e: ContextMenuPreparingEvent) {
  // Header context menu is handled by MEPGrid showContextMenu option.
  // e.row is undefined for header events — guard before accessing.
  if (!e.row || e.row.rowType !== 'data') {
    return;
  }
  // ...row-level menu items...
}
```

#### Change 5 — NL Translations

**File**: [libs/shared/user-interface/mep-grid/src/lib/assets/i18n/nl.json](libs/shared/user-interface/mep-grid/src/lib/assets/i18n/nl.json)

Add `contextMenu` section (currently absent) before the closing `}`:

```json
  "contextMenu": {
    "sortAscending": "Sorteren oplopend",
    "sortDescending": "Sorteren aflopend",
    "clearSorting": "Sortering wissen",
    "fitContent": "Auto aanpassen",
    "fitContentAllColumns": "Auto aanpassen (alle kolommen)"
  }
```

FR translations are already present at [libs/shared/user-interface/mep-grid/src/lib/assets/i18n/fr.json](libs/shared/user-interface/mep-grid/src/lib/assets/i18n/fr.json) (lines 36–42) — no changes needed.

### 4.5 Column Width Persistence Analysis

| Grid | Persistence Mechanism | State of AC-10 |
|------|-----------------------|----------------|
| Audit Trail | `createCustomSave` / `createCustomLoad` with `UserSettingsApi`, key `'auditTrailGrid'`, stateParts `['columns', 'filterValues', 'filterPanel']` | ✅ Already working |
| LiveCount Summary | `stateStoring.storageKey` per user (`takeoff-manager-grid-user-state-${userId}`); full state saved by Views system (`MepGridViewsFacade`) | ✅ Satisfies AC-10 via Views |
| LiveCount Measurement Summary | `stateStoring.storageKey = 'mep-measurement-summary_grid'` but **no `customSave`/`customLoad`** | ⚠️ Risk — see §12 |
| Assembly Library / Designations | **No `stateStoring` configured** | ⚠️ Risk — see §12 |

### 4.6 API Integration

**Not applicable.** This story has no backend impact (`Backend services required: No`).

### 4.7 Security Implementation

See §5. No authentication, routing, or data-transmission changes.

### 4.8 UI/UX Components

- **DevExtreme DataGrid** — existing grid component in all five views; context menu is a built-in DevExtreme feature activated via `onContextMenuPreparing`.
- **`mep-grid`** (`@hcworkspace/shared/user-interface/mep-grid`) — shared wrapper that orchestrates `MepGridColumnContextMenuService`.

---

## 5. Security Analysis

### 5.1 Threat Surface

This feature introduces no new attack surface:
- No new API endpoints, forms, or file operations.
- No new third-party dependencies.
- No authentication or token changes.
- Context menu actions call client-side DevExtreme APIs (`columnOption`, `updateDimensions`, `clearSorting`) only.

### 5.2 Threat Vectors

| Category | Assessment |
|----------|------------|
| XSS | No `innerHTML` or `bypassSecurityTrust*` usage introduced. Menu item labels come from the translation service (static strings), not user input. No risk. |
| Injection | No user input is included in grid API calls. Column IDs are derived from DevExtreme column metadata (`col.dataField \| col.name`). No risk. |
| Data Exposure | No sensitive data is transmitted or stored as a result of this feature. Column widths are client-side state. No risk. |
| Authentication / Authorization | No changes to guards, roles, or token handling. No risk. |
| Third-Party Libraries | No new libraries introduced. DevExtreme and `mep-grid` are already in use. No new supply chain risk. |
| Local Storage | Column state is persisted via `UserSettingsApi` (existing mechanism) or DevExtreme's built-in `stateStoring`. Not sensitive. No risk. |

> Security standards reference: [.github/instructions/security.instructions.md](.github/instructions/security.instructions.md)

---

## 6. Data Model

**Not applicable.** No data model changes. No DTOs, interfaces, or API contracts modified.

---

## 7. API Dependencies

**None.** This is a front-end-only story.

`Backend services required: No`

---

## 8. User Stories

1. **As an estimator**, I want a context menu on every column header in the Audit Trail grid so that I can quickly fit one or all column widths to cell content without manually dragging.

2. **As an estimator**, I want context menu options (Fit Content / Fit Content All Columns) in the create/edit Assembly Library item table so that I can read long content without manual resizing.

3. **As an estimator**, I want context menu options (Fit Content / Fit Content All Columns) in the create/edit Designation item table so that columns are always perfectly sized for content.

4. **As an estimator**, I want a full column-header context menu in the LiveCount Summary and Measurement Summary grids (Sort Ascending, Sort Descending, Clear Sorting, Fit Content, Fit Content All Columns) so that I can both sort and resize columns in one place.

5. **As an estimator**, I want to double-click the column resize handle to auto-fit a single column so that I can quickly adjust one column with a familiar gesture.

6. **As a Dutch-speaking estimator using LiveCount**, I want all context menu options translated to Dutch so that the UI is consistent with the rest of the application.

---

## 9. Acceptance Criteria

| AC | Description | Verified By |
|----|-------------|-------------|
| AC-1 | Right-clicking a column header in Audit Trail shows exactly: *Fit Content*, *Fit Content (all columns)* | Manual test |
| AC-2 | Right-clicking a column header in Assembly Library items table shows: *Fit Content*, *Fit Content (all columns)* | Manual test |
| AC-3 | Right-clicking a column header in Designations items table shows: *Fit Content*, *Fit Content (all columns)* | Manual test |
| AC-4 | Right-clicking a column header in LiveCount Summary shows: *Sort Ascending*, *Sort Descending*, *Clear Sorting*, *Fit Content*, *Fit Content (all columns)* | Manual test |
| AC-5 | Right-clicking a column header in LiveCount Measurement Summary shows the same five options as AC-4 | Manual test |
| AC-6 | Clicking *Fit Content* resizes only the targeted column | Manual test |
| AC-7 | Clicking *Fit Content (all columns)* resizes all visible columns | Manual test |
| AC-8 | Sort options in LiveCount grids sort the grid; *Clear Sorting* removes active sort | Manual test |
| AC-9 | Double-clicking column resize handle triggers *Fit Content* for that column in all five grids | Manual test |
| AC-10 | After fit content, column widths are retained on navigate-away-and-return | Manual test |
| AC-11 | *Fit Content* menu item has no icon | Visual check |
| AC-12 | Dutch UI — all labels shown in NL | Manual test (NL locale) |
| AC-13 | French UI — all labels shown in FR | Manual test (FR locale) |
| AC-14 | Audit Trail / Assembly Library / Designations menus have NO sort options | Manual test |

---

## 10. Implementation Plan

All steps are additions to existing files. No new files. Estimated effort: Small (fits one sprint).

### Step 1 — Audit Trail: Enable context menu

**File**: `libs/hcui/takeoff/estimate/feature/src/lib/components/takeoff-audit-trail-grid/takeoff-audit-trail-grid.component.ts`

1. Open `createGridOptions()` method (~line 270).
2. Insert after `this.gridOptions.showFiltersCount = true;`:
   ```typescript
   this.gridOptions.showContextMenu = true;     // HON-36641
   ```
3. Do **not** add `showSortMenuItems` (sort must be absent per AC-14).
4. **Verify**: Existing row context menu (edit/duplicate/replace) continues to work via `onContextMenuPreparing` consumer event — mep-grid still emits it after handling the header case.

### Step 2 — Assembly Library & Designations: Enable context menu

**File**: `libs/hcui/takeoff/assemblies/feature/src/lib/components/assembly-items-grid/assembly-items-grid.component.ts`

1. Open `setupGridOptions()` private method (~line 274).
2. Insert after `this.gridOptions.allowColumnReordering = false;`:
   ```typescript
   this.gridOptions.showContextMenu = true;     // HON-36641
   ```
3. Do **not** add `showSortMenuItems` (AC-14).
4. This single change covers both Assembly Library (`assemblyCategory = 'Assembly'`) and Designations (`assemblyCategory = 'Designation'`).

### Step 3 — LiveCount Summary: Enable context menu + sort

**File**: `libs/livecount/quantity-takeoff/feature/src/lib/components/takeoff-item-grid/configuration/takeoff-item-grid-config.ts`

1. Open `initializeConfigurations()` (~line 129).
2. Insert after `this.options.stateStoring.storageKey = ...`:
   ```typescript
   this.options.showContextMenu = true;         // HON-36641
   this.options.showSortMenuItems = true;       // HON-36641: AC-4
   ```
3. No template changes needed — `TakeoffItemGridComponent` has no `(onContextMenuPreparing)` binding to update.

### Step 4 — Measurement Summary: Enable context menu + fix null guard

**File**: `libs/shared/estimating/measurements/feature/src/lib/components/measurement-summary/measurement-summary.component.ts`

**4a.** Open `readonly gridOptions = computed(...)` (~line 367). Insert before `gridOptions.dataSource = this.dataSource();`:
```typescript
gridOptions.showContextMenu = true;          // HON-36641
gridOptions.showSortMenuItems = true;        // HON-36641: AC-5
```

**4b.** Open `onContextMenuPreparing(e: ContextMenuPreparingEvent)` (~line 485). Replace the guard:
```typescript
// Change this:
if (e.row.rowType !== 'data') {

// To this:
if (!e.row || e.row.rowType !== 'data') {
```
This prevents a `TypeError: Cannot read property 'rowType' of undefined` when the header context menu fires (DevExtreme sets `e.row = undefined` for header events).

### Step 5 — NL Translations: Add contextMenu section

**File**: `libs/shared/user-interface/mep-grid/src/lib/assets/i18n/nl.json`

Add inside the root JSON object, as a new last property before the final `}`:
```json
  "contextMenu": {
    "sortAscending": "Sorteren oplopend",
    "sortDescending": "Sorteren aflopend",
    "clearSorting": "Sortering wissen",
    "fitContent": "Auto aanpassen",
    "fitContentAllColumns": "Auto aanpassen (alle kolommen)"
  }
```

### Step 6 — Column Width Persistence: Risk Assessment & Optional Fixes

> These steps are **conditional** based on AC-10 acceptance decisions (see §12 Risks).

**6a. Assembly Items Grid** (optional — if cross-session persistence required):

In `assembly-items-grid.component.ts`, inject `UserSettingsApi` and configure:
```typescript
// In setupGridOptions(), after showContextMenu assignment:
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
`createCustomSave` / `createCustomLoad` are already exported from `@hcworkspace/shared/user-interface/mep-grid`.

**6b. Measurement Summary Grid** (optional — if `UserSettingsApi` persistence required):

In `measurement-summary.component.ts`, inside the `computed()` block, after `storageKey` assignment:
```typescript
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
`UserSettingsApi` is already imported in this component.

**6c. LiveCount Summary Grid** — No change needed. The Views system (`MepGridViewsFacade`) saves full grid state to `ApplicationSettingsGroup` when the user explicitly saves a view — this satisfies AC-10 under existing LiveCount conventions.

### Step 7 — Unit Tests

See §11 Testing Strategy for full test matrix. Write or update the following spec files:

1. `takeoff-audit-trail-grid.component.spec.ts` — assert `gridOptions.showContextMenu === true`
2. `assembly-items-grid.component.spec.ts` — assert `gridOptions.showContextMenu === true`
3. `takeoff-item-grid-config.spec.ts` — assert both flags
4. `measurement-summary.component.spec.ts` — assert flags; test null-guard fix

### Step 8 — Manual QA

Follow the checklist in §11.3.

---

## 11. Testing Strategy

### 11.1 Unit Tests

| Component / Class | File | Test Scenario |
|---|---|---|
| `TakeoffAuditTrailGridComponent` | `takeoff-audit-trail-grid.component.spec.ts` | `gridOptions.showContextMenu === true` after `createGridOptions()` |
| `TakeoffAuditTrailGridComponent` | same | `gridOptions.showSortMenuItems` is falsy / not set |
| `AssemblyItemsGridComponent` | `assembly-items-grid.component.spec.ts` | `gridOptions.showContextMenu === true` after `setupGridOptions()` |
| `TakeoffItemGridConfig` | `takeoff-item-grid-config.spec.ts` | `options.showContextMenu === true` and `options.showSortMenuItems === true` after `initializeConfigurations()` |
| `MeasurementSummaryComponent` | `measurement-summary.component.spec.ts` | `gridOptions().showContextMenu === true` and `gridOptions().showSortMenuItems === true` |
| `MeasurementSummaryComponent` | same | `onContextMenuPreparing({ row: undefined })` does not throw |
| `MeasurementSummaryComponent` | same | `onContextMenuPreparing({ row: { rowType: 'header' } })` returns without setting items |
| `MeasurementSummaryComponent` | same | `onContextMenuPreparing({ row: { rowType: 'data' } })` populates items normally |

### 11.2 Translation Tests

| Locale | Key Path | Expected Value |
|--------|----------|----------------|
| NL | `mepGrid.contextMenu.sortAscending` | `"Sorteren oplopend"` |
| NL | `mepGrid.contextMenu.sortDescending` | `"Sorteren aflopend"` |
| NL | `mepGrid.contextMenu.clearSorting` | `"Sortering wissen"` |
| NL | `mepGrid.contextMenu.fitContent` | `"Auto aanpassen"` |
| NL | `mepGrid.contextMenu.fitContentAllColumns` | `"Auto aanpassen (alle kolommen)"` |
| FR | `mepGrid.contextMenu.fitContent` | `"Ajuster le contenu"` (already present — regression check) |

Verify `nl.json` is valid JSON after the addition (no trailing comma issues).

### 11.3 Manual QA Checklist

Verify each acceptance criterion in a browser:

| AC | Manual Test Step |
|----|-----------------|
| AC-1 | Open Audit Trail grid → right-click any column header → verify exactly 2 items: "Fit Content", "Fit Content (all columns)" |
| AC-2 | Open create/edit Assembly dialog → right-click column header in items table → verify same 2 items |
| AC-3 | Open create/edit Designation dialog → right-click column header → verify same 2 items |
| AC-4 | Open LiveCount Summary → right-click column header → verify 5 items in order: Sort Ascending, Sort Descending, Clear Sorting, Fit Content, Fit Content (all columns) |
| AC-5 | Open LiveCount Measurement Summary → right-click column header → verify same 5 items |
| AC-6 | Right-click column header → Fit Content → verify only targeted column resizes |
| AC-7 | Right-click column header → Fit Content (all columns) → verify all visible columns resize |
| AC-8 | Click Sort Ascending / Sort Descending in LiveCount grids → rows reorder → Clear Sorting restores original order |
| AC-9 | Hover column edge in each grid → double-click the resize handle → verify targeted column auto-fits |
| AC-10 | Apply fit content → navigate away → return → verify column widths are retained (where persistence is configured) |
| AC-11 | Inspect Fit Content menu item → no icon visible |
| AC-12 | Switch app to NL locale → right-click column header → labels are in Dutch |
| AC-13 | Switch app to FR locale → right-click column header → labels are in French |
| AC-14 | Right-click in Audit Trail / Assembly Library / Designation → Sort options are absent |

---

## 12. Risk & Mitigation

| # | Risk | Severity | Probability | Mitigation |
|---|------|----------|-------------|------------|
| R-1 | **Assembly Items / Designations — no column width persistence**: `AssemblyItemsGridComponent` has no `stateStoring`. After fit content, widths reset when the dialog re-opens. | Medium | High | Discuss with PO: if AC-10 must be fully satisfied for these grids, implement `UserSettingsApi`-backed persistence using `createCustomSave`/`createCustomLoad` with key `'assembly-items-grid'` (see Step 6a). If the dialog lifecycle makes reset acceptable, document as known limitation. |
| R-2 | **Measurement Summary — storageKey but no customSave/customLoad**: The grid sets `stateStoring.storageKey` but persistence handlers are undefined, making the column width save a no-op. | Medium | High | Implement `customSave`/`customLoad` using existing `UserSettingsApi` in the component (see Step 6b). `UserSettingsApi` is already imported. |
| R-3 | **Measurement Summary — TypeError on header events without null guard**: Without Change 4b, enabling `showContextMenu` causes an immediate TypeError in `onContextMenuPreparing` when any column header is right-clicked. | High | Certain | Mitigated by Change 4b (null guard fix — mandatory). |
| R-4 | **Row-level context menu regression in Measurement Summary**: The `mep-grid` still emits `onContextMenuPreparing` to the consumer after handling header events. With the null guard in place, row menus continue to function. | Low | Low | Covered by unit tests (assert data-row path still populates items). |
| R-5 | **NL JSON syntax error**: Adding a `contextMenu` block with a missing or extra comma breaks JSON parsing and crashes the translation loader. | High | Low | Validate `nl.json` with a JSON linter before committing. |

---

## 13. Rollout & Deployment

- **Feature Flags**: None required. The change is additive — setting a boolean flag on existing grids. No user-facing feature toggle needed.
- **Backend deploys**: None.
- **Database migrations**: None.
- **Translation bundle**: `nl.json` is part of the `mep-grid` library asset bundle; it is deployed with the next web app build. No separate translation release needed.
- **Rollback**: Revert the five TypeScript property changes and the NL JSON addition. No state cleanup required.

---

## 14. Open Questions

| # | Question | Owner | Status |
|---|----------|-------|--------|
| OQ-1 | Should column width persistence (AC-10) be enforced for Assembly Library / Designations grids (which have no `stateStoring`)? If so, implement Step 6a. If dialog-lifecycle reset is acceptable, document as known limitation. | PO / Dev | Open |
| OQ-2 | Should the Measurement Summary `stateStoring.customSave`/`customLoad` be filled in as part of this story (Step 6b), or tracked as a separate ticket? | Tech Lead | Open |
| OQ-3 | Is the LiveCount Views system save mechanism sufficient to satisfy AC-10 for the LiveCount Summary grid, or is automatic per-resize persistence expected? | PO | Open |

---

## References

- HON-36507 — Cost Allocation best-fit (reference implementation)
- [libs/shared/user-interface/mep-grid/src/lib/services/mep-grid-column-context-menu.service.ts](libs/shared/user-interface/mep-grid/src/lib/services/mep-grid-column-context-menu.service.ts) — context menu service
- [libs/shared/user-interface/mep-grid/src/lib/components/mep-grid/mep-grid.component.ts](libs/shared/user-interface/mep-grid/src/lib/components/mep-grid/mep-grid.component.ts) — grid wrapper, `onGridContextMenuPreparing`, `setupColumnAutoFitOnSeparatorDblClick`
- [libs/hcui/closeout/feature/src/lib/components/cost-allocation-grid/cost-allocation-grid.component.ts](libs/hcui/closeout/feature/src/lib/components/cost-allocation-grid/cost-allocation-grid.component.ts) — reference implementation
- [.github/skills/nx-patterns/SKILL.md](.github/skills/nx-patterns/SKILL.md) — Nx library layering
- [.github/copilot-instructions.md](.github/copilot-instructions.md) — Angular 21+ patterns
- [.github/instructions/security.instructions.md](.github/instructions/security.instructions.md) — security standards
