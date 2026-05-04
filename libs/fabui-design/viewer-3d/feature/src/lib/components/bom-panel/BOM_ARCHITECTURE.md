# BOM Panel — Architecture & Westminster Demo Model

## Concept

The Bill of Materials (BOM) panel lists MEP fabrication parts (pipes, fittings, valves, supports, etc.) alongside a 3D model viewer. It bridges the gap between **design data** (Revit model schedules) and **fabrication workflow** (work packages, assemblies, shop status).

Key capabilities:
- **Searchable/filterable grid** of all parts with categories, dimensions, weights, materials
- **3D ↔ BOM link**: selecting a row highlights the element in the 3D viewer and vice versa (via Revit `UniqueId` mapping)
- **Work package / assembly grouping**: parts are organized into fabrication work packages and spool assemblies
- **Status tracking**: each part carries a fabrication lifecycle status (`pending` → `validated` → `approved` → `fabricated` → `shipped` → `installed`)

## Westminster Pipe Demo Model

The demo dataset is derived from **Trimble MEP Demo 2024.rvt** (Westminster / Corsa pipe demo), a single Revit model containing realistic MEP piping systems for a commercial building.

### What it contains

| Schedule        | Row count | Example families                                     |
|-----------------|-----------|------------------------------------------------------|
| Pipe            | 1,570     | CU Solder, Carbon Steel Buttweld, CI No-Hub, PVC DWV |
| Pipe fitting    | 1,549     | Elbows, tees, reducers, caps across all systems       |
| Pipe accessory  | 996       | Ball valves, butterfly valves, gaskets, bolt sets     |
| **Total**       | **4,115** |                                                      |

### Building systems

The model covers typical hydronic and plumbing systems identified by **system abbreviation**:

| Abbreviation | System                | Approx. parts |
|-------------|------------------------|---------------|
| HWR         | Heating Water Return   | 1,119         |
| HWS         | Heating Water Supply   | 1,008         |
| DCW         | Domestic Cold Water    | 214           |
| SD          | Storm Drain            | 190           |
| OD          | Overflow Drain         | 171           |
| W           | Water                  | 163           |
| HW          | Heating Water          | 142           |
| V           | Vent                   | 111           |
| RS / RL     | Risers                 | 183           |
| G           | Gas                    | 38            |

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

### Key design decisions

1. **Off-main-thread processing**: The full 4 MB JSON is parsed and indexed inside a Web Worker (`bom-query.worker.ts`). The main thread only receives the filtered/sorted result set, transferred as a JSON string to avoid structured-clone overhead.

2. **Prefetch on model load**: When the viewer loads a model, `BomDataService.prefetchWestminsterBomIfNeeded()` eagerly fetches and parses the BOM JSON so it's ready when the user opens the panel.

3. **In-memory cache**: The parsed BOM payload is cached per model ID. Reopening the panel reuses the cache (no re-fetch, no re-parse).

4. **Mock fallback**: If no model is loaded or the HTTP fetch fails, the panel shows a small deterministic mock dataset (`bom-mock-database.ts`, ~40 rows) so the UI is always functional.

## Data Model (`bom.models.ts`)

### BOMItem (core fields)

| Field               | Type     | Purpose                                       |
|---------------------|----------|-----------------------------------------------|
| `id`                | string   | Unique row identifier                         |
| `globalId`          | string   | Revit GlobalId for change tracking            |
| `partNumber`        | string   | Human-readable part number (e.g. `PIPE-RS-00031`) |
| `name`              | string   | Descriptive name                              |
| `category`          | enum     | `Pipe`, `Fitting`, `Valve`, `Flange`, `Support`, `Other`, … |
| `status`            | enum     | `pending` → `validated` → `approved` → `fabricated` → `shipped` → `installed` |
| `quantity`          | number   | Count                                         |
| `length` / `diameter` / `angle` | number | Dimensional properties            |
| `size`              | string   | Nominal size label (e.g. `5/8"`)              |
| `weight` / `totalWeight` | number | Unit and total weight                     |
| `workPackageId/Name` | string  | Fabrication work package assignment           |
| `spoolId/Name`      | string   | Spool / assembly assignment                   |
| `revitElementIds`   | string[] | Revit UniqueIds for 3D viewer mapping         |
| `sourceModels`      | array    | Source model metadata (id, elementIds)         |
| `properties`        | object   | Extended props: `systemAbbreviation`, `material`, `materialSpecification` |

### Categories

`Pipe` · `Fitting` · `Valve` · `Flange` · `Support` · `Equipment` · `Duct` · `Duct Fitting` · `Other`

### Supporting entities

- **WorkPackage**: groups parts for fabrication scope (`draft` / `active` / `completed`)
- **Spool** (labeled "Assembly" in UI): physical sub-assembly within a work package
- **Assembly**: nested grouping within a spool

## File Index

| Purpose                    | Path                                                  |
|----------------------------|-------------------------------------------------------|
| Full BOM JSON asset        | `apps/fabui-design/src/assets/bom/westminster-pipe-demo-2024-bom.json` |
| Asset README               | `apps/fabui-design/src/assets/bom/README.md`          |
| Revit reference doc        | `apps/fabui-design/docs/WESTMINSTER_PIPE_DEMO_BOM_REFERENCE.md` |
| JSON generator script      | `apps/fabui-design/docs/scripts/generate-westminster-full-bom.py` |
| TypeScript models          | `…/bom-panel/bom.models.ts`                           |
| Mock database              | `…/bom-panel/bom-mock-database.ts`                    |
| Data service               | `…/bom-panel/bom-data.service.ts`                     |
| Worker service             | `…/bom-panel/bom-query-worker.service.ts`             |
| Web Worker                 | `…/bom-panel/workers/bom-query.worker.ts`             |
| Panel component            | `…/bom-panel/bom-panel.component.ts`                  |
| Grid component             | `…/bom-panel/bom-grid/bom-grid.component.ts`          |
| Westminster constants      | `…/bom-panel/bom-westminster.constants.ts`            |
