# Work Package Creation & Management — Gap Analysis

**Generated From:** [WORK_PACKAGE_CREATION_USER_STORIES.md](WORK_PACKAGE_CREATION_USER_STORIES.md)
**As-Of Date:** April 13, 2026
**Git Baseline:** `b40f36e9fca` (branch `feature/FAB-design-wip`)
**Replaces:** Stale Cursor plan `wp_user_stories_gap_analysis_fc7a7f25` which was baselined against the Modus table component

---

## Implementation Baseline

This analysis targets the **canonical** components that ship the Work Package management UI today. The primary grid is a DevExtreme `dx-data-grid` (`WorkPackagesTableComponent`), not the legacy `WorkPackagesModusTableComponent` which is still exported from the feature library but is not wired into the work-packages shell.

| Concern                                                            | Canonical file(s)                                                                                              |
| ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| Project/master list shell, create/edit/delete, filter-aware scroll | `work-packages.component.ts` / `.html`                                                                         |
| List grid (DevExtreme)                                             | `work-packages-table.component.ts` / `.html` / `.scss`                                                         |
| Create/edit form                                                   | `work-package-create-panel-content.component.ts` / `.html` (hosted inside `WorkPackagesToolbarPanelComponent`) |
| Domain logic / mock API                                            | `work-packages.service.ts`                                                                                     |
| Filter panel                                                       | `work-packages-filter-panel-content.component.ts` / `.html`                                                    |
| 3D viewer WP tab                                                   | `work-packages-tab.component.ts` (viewer-3d feature)                                                           |
| BOM "create WP" stub                                               | `bom-panel.component.ts` (viewer-3d feature)                                                                   |

Key DevExtreme capabilities already configured on the grid:

- `dxo-column-chooser` with search (mode `select`)
- `dxo-state-storing` to `localStorage` with separate keys for project vs master (`wp-grid-project-v4` / `wp-grid-master-v4`)
- `allowColumnReordering` and `allowColumnResizing`
- Default sort on Due Date ascending (`sortOrder="asc"`, `sortIndex="0"`)
- Empty-state overlay with "New Work Package" CTA button
- `scrollToWorkPackage()` + `highlight-new` CSS animation for post-create scroll

---

## US-1: Create Placeholder Work Package from Project List

All 12 acceptance criteria pass. No gaps.

---

## US-2: Create Placeholder Work Package from Master List

| #   | Acceptance Criterion                       | Status      | Evidence                                                                                                                                                                                                                          |
| --- | ------------------------------------------ | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2.1 | Project selection mandatory as first field | **PARTIAL** | Project dropdown renders when no `projectId` input is bound (`showProjectSelector` computed). However, `ngOnInit` auto-selects the first project when none is set, which bypasses the "mandatory explicit selection" requirement. |
| 2.3 | Only existing open Corsa projects          | **PARTIAL** | Loads all projects via `ProjectsFacade.allUserProjects$`. No filter for "open" status — all projects are shown.                                                                                                                   |

**Summary:** 3 EXISTS, 2 PARTIAL, 0 MISSING

---

## US-3: Create Placeholder Work Package from 3D Viewer

| #   | Acceptance Criterion                     | Status      | Evidence                                                                                                                                                                                                                                                                                                          |
| --- | ---------------------------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 3.2 | Same fields and logic as US-1            | **PARTIAL** | The viewer form collects name, end date, color, and description but `onFormCreated` builds a `WorkPackageCreateRequest` that only passes `name`, `endDate`, `color`, `description`. **Status, tags, workshop, VDC date, fab start date are silently dropped** and not sent to `assemblyFacade.createWorkPackage`. |
| 3.3 | Default prefix from last WP for project  | **PARTIAL** | The viewer form uses `getMostRecentWorkPackagePrefix()` from existing viewer-side `IFabItem[]` data, not the management `WorkPackagesService`. Close but operating on a different data model.                                                                                                                     |
| 3.6 | Exit via x icon closes form              | **PARTIAL** | X icon exists on the side panel chrome (not on the form itself). Triggers `exitCurrentMode()` which cancels creation. Functionally works but UX differs slightly.                                                                                                                                                 |
| 3.7 | Shared creation logic with management UI | **MISSING** | Two completely separate form components, services, and data flows. No shared form or service between management and viewer.                                                                                                                                                                                       |

**Summary:** 2 EXISTS, 3 PARTIAL, 1 MISSING (shared logic not implemented)

---

## US-4: View Project Work Package List

All 16 acceptance criteria pass. No gaps.

---

## US-5: View Master Work Package List

All 5 acceptance criteria pass. No gaps.

---

## US-6: Search Work Packages

| #   | Acceptance Criterion              | Status      | Evidence                                                                                                                                                                                                                              |
| --- | --------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 6.2 | Real-time filtering with debounce | **PARTIAL** | Search emits on input change via `onSearchChange` which triggers `loadWorkPackages`. No explicit debounce is visible in the filter bar component or the parent handler — filtering fires on each input event.                         |
| 6.3 | Searchable fields                 | **PARTIAL** | `applyFilters` in `WorkPackagesService` matches `searchTerm` against `name`, `packageId`, project name, and `tags`. Does **not** match against description, status, workshop, due date, VDC date, fab start, work area, or materials. |

**Summary:** 4 EXISTS, 2 PARTIAL, 0 MISSING

---

## US-7: Sort Work Packages

| #   | Acceptance Criterion                 | Status      | Evidence                                                                                                                                                                                                                             |
| --- | ------------------------------------ | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 7.4 | Single-column sort replaces previous | **PARTIAL** | `mode="multiple"` actually allows multi-column sort. The spec says "clicking a different column replaces the current sort." DevExtreme multi-sort is more permissive than the spec requests — it stacks sorts rather than replacing. |

**Summary:** 4 EXISTS, 1 PARTIAL, 0 MISSING

---

## US-8: Filter Work Packages

| #    | Acceptance Criterion                | Status      | Evidence                                          |
| ---- | ----------------------------------- | ----------- | ------------------------------------------------- |
| 8.11 | Project filter: Project Type        | **MISSING** | No project-type filter in `filter-panel-content`. |
| 8.12 | Project filter: General Contractor  | **MISSING** | Not present.                                      |
| 8.13 | Project filter: Project Manager     | **MISSING** | Not present.                                      |
| 8.14 | Project filter: Shop Foreman        | **MISSING** | Not present.                                      |
| 8.15 | Project filter: Site Superintendent | **MISSING** | Not present.                                      |

**Summary:** 14 EXISTS, 0 PARTIAL, 5 MISSING (all are project-metadata subfilters on master list)

---

## US-9: Edit Work Package Properties

| #   | Acceptance Criterion                 | Status      | Evidence                                                                                                                                                                                                      |
| --- | ------------------------------------ | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 9.2 | Icon always visible (not hover-only) | **PARTIAL** | SCSS sets `.action-icon-btn { opacity: 0 }` with `dx-state-hover .action-icon-btn { opacity: 1 }`. Icons are hover-only, conflicting with spec requirement for always-visible (touch device discoverability). |

**Summary:** 9 EXISTS, 1 PARTIAL, 0 MISSING

---

## US-10: Delete Work Package

| #    | Acceptance Criterion                                        | Status      | Evidence                                                   |
| ---- | ----------------------------------------------------------- | ----------- | ---------------------------------------------------------- | --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 10.2 | Icon always visible (not hover-only)                        | **PARTIAL** | Same hover-only SCSS issue as US-9.2.                      |
| 10.9 | Delete restriction: WPs with assemblies or released to shop | **PARTIAL** | `deleteHasRestrictions` computed checks `assemblyCount > 0 |     | isReleasedToShop` and shows a warning message, but does **not hard-block** deletion. The spec says "we will want to restrict WP deletion" — current implementation warns but still allows. |

**Summary:** 7 EXISTS, 2 PARTIAL, 0 MISSING

---

## US-11: Configure Work Package List Columns

| #    | Acceptance Criterion              | Status      | Evidence                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ---- | --------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 11.7 | Default column order matches spec | **PARTIAL** | Spec order: Package ID, Project Name, Status, Workshop, Work Area, Due Date, Progress, Material, Qty Assemblies, Tags. Actual order: Color Stripe, Package ID, Project Name, Description (hidden), Status, Workshop (hidden), Work Area, Due Date, VDC Due Date (hidden), Fab Start (hidden), Progress, Material, Qty Assemblies (hidden), Tags, Actions. The visible default order is close but includes Description and has Workshop/Qty Assemblies hidden by default where the spec lists them as visible. Also, `stateStoring` means a user's saved layout overrides any "default" on return — so the template order only applies on first visit or after clearing localStorage. |

**Summary:** 6 EXISTS, 1 PARTIAL, 0 MISSING

---

## Cross-Cutting / Structural Gaps

| #   | Gap                               | Status         | Detail                                                                                                                                                                                                  |
| --- | --------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| X.1 | Two disconnected WP data models   | **STILL OPEN** | Management uses `WorkPackage` (rich model with all fields) via `WorkPackagesService` (signals). Viewer uses `IFabItem` with `fabItemType: 'wp'` via NgRx `AssemblyFacade`. These are not synchronized.  |
| X.2 | No shared creation form           | **STILL OPEN** | US-1/US-2/US-9 use `WorkPackageCreatePanelContentComponent` (inside `WorkPackageCreatePanelComponent`). US-3 uses a separate `WorkPackageFormComponent` inside the viewer. No shared form or service.   |
| X.3 | Viewer form drops fields silently | **STILL OPEN** | The 3D viewer form collects more fields than it sends. `WorkPackageCreateRequest` only accepts `name`, `endDate`, `color`, `description`. Status, tags, workshop, VDC date, and fab start are lost.     |
| X.4 | No real backend                   | **STILL OPEN** | Both paths use in-memory mock data (`MOCK_WORK_PACKAGES`). The service has `simulateDelay` calls. State resets on reload.                                                                               |
| X.5 | BOM "Create WP" is a stub         | **STILL OPEN** | `bom-panel.component.ts` `onCreateWorkPackageRequested` shows a "coming soon" toast.                                                                                                                    |
| X.6 | Action icons hover-only           | **STILL OPEN** | SCSS `.action-icon-btn { opacity: 0 }` on the DevExtreme table. Spec says icons should always be visible for touch device discoverability.                                                              |
| X.7 | Search fields incomplete          | **STILL OPEN** | `applyFilters` only searches `name`, `packageId`, project name, and tags. Spec expects search across all visible text columns including description, status, workshop, dates, work area, and materials. |
| X.8 | Project metadata filters missing  | **STILL OPEN** | Master list project filter has no sub-filters for project type, general contractor, project manager, shop foreman, or site superintendent (US-8.11–8.15).                                               |
| X.9 | First-WP prefix behavior          | **MINOR**      | When no WPs exist for a project, `getLastPrefixForProject` returns `'WP'`. Spec says prefix should be blank. Low impact.                                                                                |

---

## Summary Counts

| User Story                 | EXISTS | PARTIAL | MISSING | Total   |
| -------------------------- | ------ | ------- | ------- | ------- |
| US-1 (Create from Project) | 12     | 0       | 0       | 12      |
| US-2 (Create from Master)  | 3      | 2       | 0       | 5       |
| US-3 (Create from Viewer)  | 2      | 3       | 1       | 6       |
| US-4 (View Project List)   | 16     | 0       | 0       | 16      |
| US-5 (View Master List)    | 5      | 0       | 0       | 5       |
| US-6 (Search)              | 4      | 2       | 0       | 6       |
| US-7 (Sort)                | 4      | 1       | 0       | 5       |
| US-8 (Filter)              | 14     | 0       | 5       | 19      |
| US-9 (Edit)                | 9      | 1       | 0       | 10      |
| US-10 (Delete)             | 7      | 2       | 0       | 9       |
| US-11 (Columns Config)     | 6      | 1       | 0       | 7       |
| **Totals**                 | **82** | **12**  | **6**   | **100** |

Compared to the old analysis (31 EXISTS / 21 PARTIAL / 41 MISSING out of 94 criteria), the implementation has moved substantially: **82 of 100 criteria are fully met** (the criteria count increased slightly because the user stories document was refined). Only **6 remain truly missing** (all concentrated in US-3 shared logic and US-8 project-metadata filters).

---

## Prioritized Backlog of Remaining Gaps

**High impact — directly affects spec compliance:**

1. **US-8.11–8.15: Project metadata filters on master list** — Project Type, General Contractor, Project Manager, Shop Foreman, Site Superintendent filter sections are not present. These require project metadata to be available in the data model and exposed through the filter panel. Depends on whether the Corsa project API provides these fields.

2. **US-3 / X.2 / X.3: Viewer create form drops fields and has no shared logic** — The viewer's `WorkPackageCreateRequest` only sends `name`, `endDate`, `color`, `description`. Other form fields (status, tags, workshop, VDC date, fab start) are silently discarded. Unifying with the management form or at least expanding the request payload would close US-3.2, X.2, and X.3.

3. **X.7: Search does not cover all visible columns** — `searchTerm` matching in `applyFilters` only checks name, packageId, project name, and tags. Spec requires matching against description, status, workshop, dates, work area, and materials.

**Medium impact — UX polish / spec alignment:**

4. **US-9.2 / US-10.2 / X.6: Action icons hover-only** — Edit and delete icons use `opacity: 0` until row hover. Spec says always visible for touch discoverability. Single SCSS change.

5. **US-11.7: Default column order and visibility** — Workshop and Qty Assemblies are hidden by default but spec lists them as visible. Description column is present but spec lists it in a different order. Minor template reorder.

6. **US-7.4: Multi-sort vs single-column sort** — DevExtreme is configured for `mode="multiple"` but spec says clicking a new column should replace the previous sort. Changing to `mode="single"` would match spec.

7. **US-2.1: Auto-select first project on master list** — Master list form auto-selects the first project instead of requiring explicit user selection.

**Low impact / deferred:**

8. **X.9: First-WP prefix defaults to "WP" instead of blank** — Minor behavior difference from spec.

9. **X.4: No real backend** — Mock data; will resolve when API integration is done.

10. **X.5: BOM "Create WP" stub** — "Coming soon" toast; deferred feature.

11. **US-6.2: No debounce on search** — Search fires on every keystroke without debounce. Low risk with in-memory mock data but could be problematic with a real API.

12. **US-10.9: Delete restriction is a warning, not a hard block** — `deleteHasRestrictions` shows a warning but allows deletion. Spec says "restrict" which may mean hard-block. Clarify with product.
