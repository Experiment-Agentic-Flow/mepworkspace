# Filters Panel — Architecture & Data Flow

## Overview

The Filters panel lets users narrow down the 3D viewer's visible elements by selecting
values across multiple facets (status, work package, category, etc.). Filters operate
on **BOM parts** (`ModelPanelBomPart[]`) — each row represents a Revit element or
fabrication schedule line item. When a filter is applied, the matching Revit UniqueIds
are resolved to viewer entity IDs via the **Connectivity Index**, and a visibility
filter is pushed to the 3D viewer.

---

## Data Pipeline

```
 ┌─────────────────────┐
 │  Westminster BOM     │  Fabrication schedule loaded from Trimble Connect
 │  (or mock BOMItem[]) │  via BomDataService / BomQueryWorkerService
 └────────┬────────────┘
          │  mapWestminsterBomItemsToPanelParts()
          ▼
 ┌─────────────────────┐
 │  ModelPanelBomPart[] │  Flat list; each row has category, status, size,
 │  (raw)               │  material, revitElementIds[], etc.
 └────────┬────────────┘
          │  enrichBomPartsWithSystemNames()   ← ConnectivityIndex.systemNameCache
          │  enrichBomPartsWithWorkPackages()  ← allWorkPackages() + ConnectivityIndex
          ▼
 ┌─────────────────────┐
 │  ModelPanelBomPart[] │  Enriched: systemName, workPackageId, and
 │  (enriched)          │  WP-derived status stamped onto matching parts
 └────────┬────────────┘
          │
          ├──► FiltersTabComponent.bomParts input
          │
          ├──► filtersTabWorkPackages  ← allWorkPackages() from NgRx facade
          │
          └──► filtersTabAssemblies    ← allAssemblies() from NgRx facade
```

### Enrichment Steps (model-panel-content-bom.utils.ts)

| Function                         | Purpose                                                                                                                  | Lookup source                                                              |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `enrichBomPartsWithSystemNames`  | Stamps `systemName` (e.g. "HWS 20") onto parts using Revit UniqueId → entity ID → system name cache                      | `ConnectivityIndexService.systemNameCache`                                 |
| `enrichBomPartsWithWorkPackages` | Stamps `workPackageId` and WP `status` onto parts by walking each WP's `children → itemIds` to extract viewer entity IDs | `allWorkPackages()` signal + `ConnectivityIndexService.uniqueIdToEntityId` |

Both enrichments run as Angular `effect()`s in `ModelPanelContentComponent` — they
re-trigger when the connectivity index finishes building or when work packages change.

### Work Packages & Assemblies — Source of Truth

| Signal              | Source                                                      | Description                                                         |
| ------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------- |
| `allWorkPackages()` | NgRx assembly facade → seeded from `buildWestminsterSeed()` | WPs from the seed file, merged with any user-created WPs at runtime |
| `allAssemblies()`   | NgRx assembly facade                                        | Assemblies created by the user (seed starts with empty array)       |

The seed is defined in `model-work-packages.mock.ts` and hydrated into NgRx via
`resolveModelWpSeed()` when the viewer loads a matching model file.

---

## Filter Sections

Each section is conditionally added to `filterPanelConfig` (a computed signal) only
when at least one BOM part carries a value for that facet. Sections with zero options
are hidden from the UI.

### Active Filter Sections

| #   | Section ID       | Title           | Data source on `ModelPanelBomPart`                                    | Type                      | Notes                                                                                                    |
| --- | ---------------- | --------------- | --------------------------------------------------------------------- | ------------------------- | -------------------------------------------------------------------------------------------------------- |
| 1   | `discipline`     | Discipline      | Inferred from `category` via `DISCIPLINE_CATEGORIES` map              | Multi-select (enum)       | Parent of Category — selecting a discipline constrains categories                                        |
| 2   | `category`       | Category        | `category`, `Category`, `type`, or inferred from `familyName`         | Multi-select (enum)       | Child of Discipline                                                                                      |
| 3   | `status`         | Status          | `status`, `Status`, `properties.status`                               | Multi-select (dynamic)    | Accepts any string; includes BOM statuses (`validated`) and WP-derived statuses (`draft`)                |
| 4   | `workPackage`    | Work Packages   | `workPackageId`, `workPackageName`, `workPackage`                     | Multi-select + Unassigned | Options come from `allWorkPackages()` facade signal; counts from BOM parts; includes "Unassigned" bucket |
| 5   | `assembly`       | Assemblies      | `assemblyId`, `assemblyName`, `assembly`                              | Multi-select + Unassigned | Options come from `allAssemblies()` facade signal; includes "Unassigned" bucket                          |
| 6   | `floor`          | Floor           | `floor`, `Floor`, `properties.Level`                                  | Multi-select (dynamic)    |                                                                                                          |
| 7   | `area`           | Area            | `area`, `Area`, `properties.area`                                     | Multi-select (dynamic)    |                                                                                                          |
| 8   | `zone`           | Zone            | `zone`, `Zone`, `properties.zone`                                     | Multi-select (dynamic)    |                                                                                                          |
| 9   | `system`         | System/Service  | `system`, `System`, `systemType`                                      | Multi-select (enum)       | Matched against `ALL_SYSTEM_SERVICES`                                                                    |
| 10  | `systemName`     | System Name     | `systemName`, `properties['System Name']`                             | Multi-select (dynamic)    | Per-instance values (e.g. "HWS 20") — enriched from connectivity index                                   |
| 11  | `material`       | Material        | `material`, `Material`, `materialType`, `properties['Dilo material']` | Multi-select (enum)       | Fuzzy-matched against `ALL_MATERIAL_TYPES`                                                               |
| 12  | `size`           | Size            | `size`, `Size`, `nominalSize`, `nominalDiameter`                      | Multi-select (dynamic)    | Sorted numerically                                                                                       |
| 13  | `connectionType` | Connection Type | `connectionType`, `ConnectionType`, `connection`                      | Multi-select (enum)       | Matched against `ALL_CONNECTION_TYPES`                                                                   |
| 14  | `phase`          | Phase           | `phase`, `Phase`, `phaseCode`                                         | Multi-select (dynamic)    |                                                                                                          |
| 15  | `length`         | Length          | `length`, `Length`                                                    | Range (min/max)           | Feet-inches input mode                                                                                   |

### Removed Sections

| Section ID | Title | Reason                                                                                                                       |
| ---------- | ----- | ---------------------------------------------------------------------------------------------------------------------------- |
| `spool`    | Spool | Removed from UI — the product uses "Assemblies" terminology instead. Filter logic retained in code but section not rendered. |

---

## Cascading Filter Behaviour

Filters are **cascading**: each filter section's available options are computed by
applying _all other_ active filters first, then counting distinct values in the
remaining parts. This is handled by `getPartsExcludingFilter(excludeFilter)`.

Example: if the user selects Work Package "HWS-L4-001", then the Status filter
will only show statuses that exist on parts belonging to that WP.

### Pending vs Applied State

The filter uses a **batch-apply** model:

1. User clicks checkboxes → updates `pendingFilterState` (signal)
2. Cascading options update immediately based on pending state
3. User clicks **Apply** → `filterChanged` output emits → parent stores state
4. Parent passes state back via `filterState` input → viewer updates

---

## Viewer Integration

When the applied filter state changes, `ModelPanelContentComponent.applyFiltersToViewer()`:

1. Calls `getVisibleElementIdsForFilters(bomParts, filterState)` — filters BOM parts
   and collects their `revitElementIds`
2. Resolves Revit UniqueIds to viewer entity IDs via `ConnectivityIndexService.toViewerElementIds()`
3. Pushes the entity ID set to the 3D viewer as a visibility filter

```
 filterState ──► filterModelPanelBomParts() ──► revitElementIds[]
                                                       │
                                  ConnectivityIndexService.toViewerElementIds()
                                                       │
                                                       ▼
                                             viewer.applyFilter(entityIds)
```

---

## Key Files

| File                                                      | Role                                                                                                                       |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `filters-tab/filters-tab.component.ts`                    | Filter panel component — computed signals for each filter section, cascading logic, change handlers                        |
| `filters-tab/filter.models.ts`                            | `ModelFilterState` interface, type definitions, enums, helper functions                                                    |
| `model-panel-content/model-panel-content.component.ts`    | Orchestrator — loads BOM, enriches parts, wires filter I/O, applies viewer filter                                          |
| `model-panel-content/model-panel-content-bom.utils.ts`    | Enrichment functions (`enrichBomPartsWithWorkPackages`, `enrichBomPartsWithSystemNames`), BOM mapping                      |
| `model-panel-content/model-panel-content-filter.utils.ts` | `filterModelPanelBomParts()` — applies full filter state to parts; `getVisibleElementIdsForFilters()` — extracts Revit IDs |
| `model-panel-content/model-panel-content.models.ts`       | `ModelPanelBomPart` interface — the universal row type flowing through the pipeline                                        |
| `shared/data-access/.../model-work-packages.mock.ts`      | Seed data — `buildWestminsterSeed()` defines WPs with loose-part children and `fabDataWorkPackage.status`                  |

---

## Adding a New Filter Section

1. **Add field to `ModelPanelBomPart`** (`model-panel-content.models.ts`)
2. **Add state field to `ModelFilterState`** (`filter.models.ts`) and update `DEFAULT_FILTER_STATE`, `hasActiveFilters`, `countActiveFilterCategories`
3. **Add filter logic** in `getPartsExcludingFilter()` and `filterModelPanelBomParts()`
4. **Add computed signal** for options (e.g. `readonly myOptions = computed(...)`)
5. **Add section** to `filterPanelConfig` computed
6. **Add change handler** (e.g. `onMyFilterChange()`) and wire it in the `onFilterChange` switch
7. **Add chip rendering** in the active-chips and summary-chips computeds
8. **Add Select All / Deselect All** handlers if needed

---

## Property Fallback Convention

Each filter reads from multiple property paths to accommodate different data sources
(Revit export, fabrication schedule, manual BOM entry). The general pattern is:

```typescript
const value =
  part.camelCase || // Direct property
  part.PascalCase || // Alternative casing
  part.properties?.key || // Nested in properties bag
  part.properties?.Key; // Alternative key casing
```

This makes the filters resilient to varying data schemas.
