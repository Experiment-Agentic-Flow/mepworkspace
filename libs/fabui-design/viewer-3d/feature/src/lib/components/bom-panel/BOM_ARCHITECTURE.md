# BOM Panel — Architecture & Westminster Demo Model

## Concept

The Bill of Materials (BOM) panel lists MEP fabrication parts (pipes, fittings, valves, supports, etc.) alongside a 3D model viewer. It bridges the gap between **design data** (Revit model schedules) and **fabrication workflow** (work packages, assemblies, shop status).

Key capabilities:

- **Searchable/filterable grid** of all parts with categories, dimensions, weights, materials
- **3D ↔ BOM link**: selecting a row highlights the element in the 3D viewer and vice versa (via Revit `UniqueId` mapping)
- **Work package / assembly grouping**: parts are organized into fabrication work packages and spool assemblies
- **Status tracking**: each part inherits its status from the assigned Work Package (`Draft` → `Ready` → `In Progress` → `At Risk` → `Complete` → `Hold`)

## Westminster Pipe Demo Model

The demo dataset is derived from **Trimble MEP Demo 2024.rvt** (Westminster / Corsa pipe demo), a single Revit model containing realistic MEP piping systems for a commercial building.

### What it contains

| Schedule       | Row count | Example families                                     |
| -------------- | --------- | ---------------------------------------------------- |
| Pipe           | 1,570     | CU Solder, Carbon Steel Buttweld, CI No-Hub, PVC DWV |
| Pipe fitting   | 1,549     | Elbows, tees, reducers, caps across all systems      |
| Pipe accessory | 996       | Ball valves, butterfly valves, gaskets, bolt sets    |
| **Total**      | **4,115** |                                                      |

### Building systems

The model covers typical hydronic and plumbing systems identified by **system abbreviation**:

| Abbreviation | System               | Approx. parts |
| ------------ | -------------------- | ------------- |
| HWR          | Heating Water Return | 1,119         |
| HWS          | Heating Water Supply | 1,008         |
| DCW          | Domestic Cold Water  | 214           |
| SD           | Storm Drain          | 190           |
| OD           | Overflow Drain       | 171           |
| W            | Water                | 163           |
| HW           | Heating Water        | 142           |
| V            | Vent                 | 111           |
| RS / RL      | Risers               | 183           |
| G            | Gas                  | 38            |

## Data Flow

```
Revit schedule CSVs
        │
        ▼  (generate-westminster-full-bom.py)
westminster-pipe-demo-2024-bom.json   (~4 MB, 4,115 items)
        │
        ▼  (HTTP GET from /assets/bom/)
BomDataService.loadBomPayload()
        │
        ├─ Model loaded? ──yes──▶ Fetch JSON, transfer to Web Worker
        │                              │
        │                              ▼
        │                     BomQueryWorkerService
        │                     (parse, normalize, index — off main thread)
        │                              │
        │                              ▼
        │                     Worker-backed payload (items stay in worker)
        │
        └─ No model? ──────▶ getMockBOMData() — 40-row fallback mock
                                       │
                                       ▼
                              BomPanelComponent
                              (signals: bomItems, bomLoading, bomError)
                                       │
                                       ▼
                              BomGridComponent
                              (DevExtreme DataGrid + ArrayStore)
```

## Data Sourcing — WP, Assembly & Status

BOM items from the JSON asset and mock data arrive **without** work package, assembly, or status assignments. These fields are stripped at load time because they are managed in Corsa, not baked into the Revit export.

### What gets stripped on load

The Web Worker (`bom-query.worker.ts`) and mock fallback (`getMockBOMData()`) remove these fields from every `BOMItem`:

| Stripped field    | Reason                                              |
| ----------------- | --------------------------------------------------- |
| `workPackageId`   | WP assignments come from `AssemblyFacade`           |
| `workPackageName` | ↑                                                   |
| `spoolId`         | Assembly assignments come from `AssemblyFacade`     |
| `spoolName`       | ↑                                                   |
| `assemblyId`      | Sub-assembly assignments come from `AssemblyFacade` |
| `assemblyName`    | ↑                                                   |
| `status`          | Status is derived from the assigned WP              |

### Canonical data source

The single source of truth for WPs and assemblies is the **NgRx `AssemblyFacade`**:

| Observable                        | Content                                     |
| --------------------------------- | ------------------------------------------- |
| `assemblyFacade.allWorkPackages$` | `IFabItem[]` with `fabItemType: 'wp'`       |
| `assemblyFacade.allAssemblies$`   | `IFabItem[]` with `fabItemType: 'assembly'` |

These are subscribed in `BomPanelComponent` via `toSignal()` as `storeWorkPackages` and `storeAssemblies`.

### Enrichment flow (BOM panel)

```
                    ┌──────────────────────────┐
                    │  AssemblyFacade (NgRx)    │
                    │  allWorkPackages$         │
                    │  allAssemblies$           │
                    └────────┬─────────────────┘
                             │ toSignal()
                             ▼
BomPanelComponent  ──────────────────────────────────────────────
                   │
bomItems (raw)     │  enrichedBomItems (computed)
    │              │    For each item, cross-references revitElementIds
    │              │    against WP/assembly itemIds via ConnectivityIndex:
    │              │      entityId → UniqueId → match → stamp fields
    │              │
    │              │    Stamps: workPackageId, workPackageName,
    │              │            spoolId, spoolName, status (from WP)
    │              │
    └──────────────┘
                   │
                   ▼
            BomGridComponent [items]="enrichedBomItems()"
```

The `enrichedBomItems` computed signal:

1. Builds a map from **Revit UniqueId → `IFabItem`** by resolving WP/assembly `itemIds` (viewer element IDs like `modelId-entityId`) through the `ConnectivityIndexService`
2. For each `BOMItem`, walks its `revitElementIds` and looks up matching WPs and assemblies
3. Stamps `workPackageId`, `workPackageName`, `spoolId`, `spoolName`, and `status` (from `fabDataWorkPackage.status`)
4. Items not assigned to any WP have no status badge

### Enrichment flow (Filters tab)

The Filters tab in the model panel uses a parallel enrichment path:

```
ModelPanelContentComponent.loadBOM()
    │
    ▼
mapWestminsterBomItemsToPanelParts() → ModelPanelBomPart[]
    │
    ▼
enrichBomParts() = enrichWithSystemNames() + enrichBomPartsWithWorkPackages()
    │
    ▼
bomParts signal → FiltersTabComponent [bomParts]
```

`enrichBomPartsWithWorkPackages()` (in `model-panel-content-bom.utils.ts`):

- Walks WP `children` → `lc` items → `itemIds` to collect entity IDs
- Maps each BOM part's `revitElementIds` → `uniqueIdToEntityId` → entity ID → WP ID
- Stamps `workPackageId` (and WP status) onto matching parts

An `effect()` in `ModelPanelContentComponent` re-enriches when WPs or the connectivity index change after the initial load.

### Merged lists for grid dropdowns

The BOM grid receives merged WP/assembly lists for filter chips and grouping:

| Signal         | Merge logic                                                                                              |
| -------------- | -------------------------------------------------------------------------------------------------------- |
| `workPackages` | `loadedWorkPackages` (from JSON payload) ∪ `storeWorkPackages` (from facade, converted to `WorkPackage`) |
| `spools`       | `loadedSpools` ∪ `storeAssemblies` (converted to `Spool`)                                                |
| `assemblies`   | `loadedAssemblies` ∪ `storeAssemblies` (converted to `BOMAssembly`)                                      |

Store items take precedence by ID when merging.

### External filter bridge (Filters → BOM)

When the user applies filters in the Filters tab, the `filterState` flows to the BOM panel:

```
FiltersTabComponent → filterStateChanged → ModelPanelComponent.filterState
    │
    ▼
BomPanelComponent [externalFilterState]
    │
    ▼
modelElementIdSet (computed)
    Uses enrichedBomItems + filterModelPanelBomParts() to compute
    the set of Revit IDs that should be visible
    │
    ▼
BomGridComponent [modelElementIds] → filters grid rows by Revit ID membership
```

The grid only shows items whose `revitElementIds` intersect the `modelElementIdSet`. This ensures the BOM mirrors 3D visibility when "Link to 3D" is enabled.

### Key design decisions

1. **Off-main-thread processing**: The full 4 MB JSON is parsed and indexed inside a Web Worker (`bom-query.worker.ts`). The main thread only receives the filtered/sorted result set, transferred as a JSON string to avoid structured-clone overhead.

2. **Prefetch on model load**: When the viewer loads a model, `BomDataService.prefetchWestminsterBomIfNeeded()` eagerly fetches and parses the BOM JSON so it's ready when the user opens the panel.

3. **In-memory cache**: The parsed BOM payload is cached per model ID. Reopening the panel reuses the cache (no re-fetch, no re-parse).

4. **Mock fallback**: If no model is loaded or the HTTP fetch fails, the panel shows a small deterministic mock dataset (`bom-mock-database.ts`, ~40 rows) so the UI is always functional.

## Data Model (`bom.models.ts`)

### BOMItem (core fields)

| Field                           | Type     | Purpose                                                                                                                 |
| ------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------- |
| `id`                            | string   | Unique row identifier                                                                                                   |
| `globalId`                      | string   | Revit GlobalId for change tracking                                                                                      |
| `partNumber`                    | string   | Human-readable part number (e.g. `PIPE-RS-00031`)                                                                       |
| `name`                          | string   | Descriptive name                                                                                                        |
| `category`                      | enum     | `Pipe`, `Fitting`, `Valve`, `Flange`, `Support`, `Other`, …                                                             |
| `status`                        | enum?    | Inherited from assigned WP: `Draft` · `Ready` · `In Progress` · `At Risk` · `Complete` · `Hold` (empty when unassigned) |
| `quantity`                      | number   | Count                                                                                                                   |
| `length` / `diameter` / `angle` | number   | Dimensional properties                                                                                                  |
| `size`                          | string   | Nominal size label (e.g. `5/8"`)                                                                                        |
| `weight` / `totalWeight`        | number   | Unit and total weight                                                                                                   |
| `workPackageId/Name`            | string   | Fabrication work package assignment                                                                                     |
| `spoolId/Name`                  | string   | Spool / assembly assignment                                                                                             |
| `revitElementIds`               | string[] | Revit UniqueIds for 3D viewer mapping                                                                                   |
| `sourceModels`                  | array    | Source model metadata (id, elementIds)                                                                                  |
| `properties`                    | object   | Extended props: `systemAbbreviation`, `material`, `materialSpecification`                                               |

### Categories

`Pipe` · `Fitting` · `Valve` · `Flange` · `Support` · `Equipment` · `Duct` · `Duct Fitting` · `Other`

### Supporting entities

- **WorkPackage**: groups parts for fabrication scope; status lifecycle: `Draft` → `Ready` → `In Progress` → `At Risk` → `Complete` → `Hold`. Source: `AssemblyFacade.allWorkPackages$`
- **Spool** (labeled "Assembly" in UI): physical sub-assembly within a work package. Source: `AssemblyFacade.allAssemblies$`
- **Assembly**: nested grouping within a spool

## File Index

| Purpose                       | Path                                                                                 |
| ----------------------------- | ------------------------------------------------------------------------------------ |
| Full BOM JSON asset           | `apps/fabui-design/src/assets/bom/westminster-pipe-demo-2024-bom.json`               |
| Asset README                  | `apps/fabui-design/src/assets/bom/README.md`                                         |
| Revit reference doc           | `apps/fabui-design/docs/WESTMINSTER_PIPE_DEMO_BOM_REFERENCE.md`                      |
| JSON generator script         | `apps/fabui-design/docs/scripts/generate-westminster-full-bom.py`                    |
| TypeScript models             | `…/bom-panel/bom.models.ts`                                                          |
| Mock database                 | `…/bom-panel/bom-mock-database.ts`                                                   |
| Data service                  | `…/bom-panel/bom-data.service.ts`                                                    |
| Worker service                | `…/bom-panel/bom-query-worker.service.ts`                                            |
| Web Worker                    | `…/bom-panel/workers/bom-query.worker.ts`                                            |
| Panel component               | `…/bom-panel/bom-panel.component.ts`                                                 |
| Grid component                | `…/bom-panel/bom-grid/bom-grid.component.ts`                                         |
| Westminster constants         | `…/bom-panel/bom-westminster.constants.ts`                                           |
| Filter BOM utils (enrichment) | `…/model-panel/model-panel-content/model-panel-content-bom.utils.ts`                 |
| Filter models                 | `…/model-panel/filters-tab/filter.models.ts`                                         |
| Filters tab component         | `…/model-panel/filters-tab/filters-tab.component.ts`                                 |
| Assembly facade (NgRx)        | `libs/fabui-design/shared/data-access/src/lib/+state/assembly/assembly.facade.ts`    |
| IFabItem model                | `libs/fabui-design/shared/data-access/src/lib/models/assembly.model.ts`              |
| WP seed data                  | `libs/fabui-design/shared/data-access/src/lib/mock-data/model-work-packages.mock.ts` |
