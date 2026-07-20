# Shop Structure, Workflows & Checkpoints

**Purpose:** Explain how Corsa (fabui-design) models the fabrication shop hierarchy and how shop structure, workflows, and checkpoints work together at configuration time and runtime.

**Last Updated:** July 2026

**Related docs:**

- [WORKSHOP_CONFIGURATION_FRD.md](../frds/WORKSHOP_CONFIGURATION_FRD.md) — product requirements and acceptance criteria
- [FABRICATION_TRACKING_FRD.md](../frds/FABRICATION_TRACKING_FRD.md) — checkpoint lifecycle and department status rollup
- [SHOP_FLOOR_INTERFACE_FRD.md](../frds/SHOP_FLOOR_INTERFACE_FRD.md) — kanban, focus view, shop-floor UX
- [WORK_PACKAGE_PLANNING_AND_PRIORITIZATION_FRD.md](../frds/WORK_PACKAGE_PLANNING_AND_PRIORITIZATION_FRD.md) — release to shop and prioritize board
- [DOMAIN_GLOSSARY.md](../reference/DOMAIN_GLOSSARY.md) — canonical terminology

---

## Mental model

Corsa separates **where work goes** from **how work progresses**:

| Layer                 | Question it answers                                  | Example                              |
| --------------------- | ---------------------------------------------------- | ------------------------------------ |
| **Shop structure**    | _Which bay or discipline handles this work package?_ | Pipe Shop → Copper                   |
| **Routing rules**     | _How do we auto-assign work packages to work areas?_ | Material = Copper → `copper`         |
| **Workflow**          | _What production steps does this work area follow?_  | Cutting → Assembling → Shipping      |
| **Checkpoint pool**   | _What milestones exist shop-wide?_                   | Cutting, Welding, QA, Shipping       |
| **Checkpoint status** | _Where is this assembly right now?_                  | Assembly A is In Progress at Welding |

**Departments** (Fabrication, Shipping, Field) are not a separate hierarchy level. Each checkpoint in the pool belongs to exactly one department. That department drives multi-track work package status on the prioritize board and shop floor.

---

## Hierarchy

```
Workshop                          (e.g. Pipe Shop)
  └── WorkArea                    (e.g. Copper, Carbon Steel)
        ├── workflowId  ───────► Workflow (1 per work area)
        │                            └── WorkflowCheckpoint[]  (ordered refs into pool)
        └── routingRules[]        (auto-assign work packages to this area)

Checkpoint Pool (shop-wide)
  └── Checkpoint                  (e.g. Cutting, Welding, Shipping)
        └── department: Fabrication | Shipping | Field
```

At runtime, a **Work Package** is assigned to one or more **work area slugs** (via routing or manual override). Assemblies in that work package progress through the **ordered checkpoints** defined by the work area's workflow.

```mermaid
flowchart TB
  subgraph config [Configuration]
    WS[Workshop]
    WA[WorkArea]
    RR[RoutingRule]
    WF[Workflow]
    CP[Checkpoint Pool]
    WFC[WorkflowCheckpoint]
  end

  subgraph runtime [Runtime]
    WP[WorkPackage]
    ASM[Assembly]
    ACS[AssemblyCheckpointStatus]
  end

  WS --> WA
  WA -->|workflowId| WF
  WA --> RR
  WF --> WFC
  WFC --> CP
  RR -->|auto-assign on release| WP
  WP -->|workAreaSlugs| WA
  WP --> ASM
  WF -->|checkpoint order| ACS
  ASM --> ACS
  ACS --> CP
```

---

## Concepts

### Workshop

A physical fabrication shop or team (e.g. **Pipe Shop**, **Sheet Shop**).

- Has a **status**: `planning`, `active`, `maintenance`, or `inactive`
- Only **active** workshops appear on the prioritize board
- Contains one or more work areas

**Model:** `Workshop` in `libs/fabui-design/work-packages/data-access/src/lib/models/workshop.model.ts`

### Work area

A specialized bay or discipline within a workshop (e.g. **Copper**, **Carbon Steel**, **Duct**).

- Strictly nested under exactly one workshop
- Identified by **slug** in work package assignments (`workAreaSlugs`)
- Has an optional **color** for board columns and badges
- Links to a **workflow** via `workflowId`
- May define **per-area routing rules** that override global rules

**Model:** `WorkArea` in the same `workshop.model.ts`

### Routing rules

Rules that assign **work packages** to **work areas** based on WP-level `materials` and `tags`. Routing is **not** part of the workflow model.

| Source         | Where configured                                     | When used                                      |
| -------------- | ---------------------------------------------------- | ---------------------------------------------- |
| Per-area rules | Settings → Shop Structure (inline on each work area) | Preferred when any work area has enabled rules |
| Global rules   | Settings → Routing Rules                             | Fallback when no per-area rules exist          |

**Condition types (implemented):** `material` | `tag`

**Resolution** (`WorkPackagesService.calculateAutoWorkAreaAssignments`):

1. Collect all enabled per-area rules across all work areas.
2. If any exist, evaluate only those; otherwise evaluate global rules.
3. Multiple matches → multiple `workAreaSlugs` on the work package.
4. Derive parent workshops via `getWorkshopForWorkArea(slug)`.

Triggered on **release to shop**, **auto-assign**, and demo seed load.

### Workflow

An ordered production path for **one work area**. Each workflow references checkpoints from the universal pool — it does not duplicate checkpoint definitions.

```typescript
interface Workflow {
  id: string;
  name: string;
  workAreaId: string; // back-reference to work area
  checkpoints: WorkflowCheckpoint[];
}

interface WorkflowCheckpoint {
  checkpointId: string; // ref into checkpoint pool
  sortOrder: number;
  isRequired: boolean;
}
```

**Bidirectional link:** `WorkArea.workflowId` and `Workflow.workAreaId` must stay aligned. The Settings → Workflows UI calls `ensureWorkflowForWorkArea()` and writes `workflowId` back to the work area when a workflow is created.

**Model:** `libs/fabui-design/shop-floor/data-access/src/lib/models/workflow.model.ts`

### Checkpoint (pool)

A shop-wide production milestone (e.g. Cutting, Fitting, Welding, QA, Shipping, Received on Site).

- Defined once in the **checkpoint pool**
- Each checkpoint has a **department**: `Fabrication`, `Shipping`, or `Field`
- Can be enabled/disabled; disabled checkpoints are excluded from active workflow columns
- Reused across workflows — reordering in one workflow does not affect others

**Model:** `libs/fabui-design/shop-floor/data-access/src/lib/models/checkpoint.model.ts`

### Assembly checkpoint status

Runtime state for a single assembly at a single checkpoint: `Queued`, `InProgress`, `Complete`, or `Hold`.

`CheckpointService` uses the work area's workflow to determine checkpoint order, current position, and next checkpoint to queue. `StatusRollupService` aggregates assembly statuses by checkpoint department into work package department chips (Fab / Ship / Field).

---

## Configuration flow

Typical setup order for a new shop:

1. **Shop Structure** — Create workshops and work areas; set status and per-area routing overrides.
2. **Checkpoint Pool** — Review or extend the universal milestone list; assign each checkpoint a department.
3. **Workflows** — For each work area, select and order checkpoints from the pool.
4. **Routing Rules** (global) — Define fallback auto-assignment rules when per-area rules are not used.

### Settings pages (Settings → Shop Setup)

| Page                                    | Component                            | Service(s)                                                         |
| --------------------------------------- | ------------------------------------ | ------------------------------------------------------------------ |
| Shop Structure                          | `settings-shop-structure.component`  | `ShopStructureService`                                             |
| Routing Rules                           | `settings-routing-rules.component`   | `ShopStructureService` (global rules)                              |
| Workflows                               | `settings-workflows.component`       | `WorkflowService`, `CheckpointPoolService`, `ShopStructureService` |
| Checkpoint pool (embedded in Workflows) | `settings-checkpoint-pool.component` | `CheckpointPoolService`                                            |

Feature flags: `settingsShopStructure`, `settingsRoutingRules`, `settingsWorkflows`, `settingsCheckpointPool`, `settingsWorkflowBuilder` (see `feature-visibility.service.ts`).

---

## Runtime flow

### 1. Release to shop

When a work package is released:

1. `calculateAutoWorkAreaAssignments(wp)` evaluates routing rules against WP `materials` and `tags`.
2. Matching work area slugs are stored on `wp.workAreaSlugs`.
3. Parent workshops are derived into `wp.workshopAssignments`.

### 2. Prioritize board

- User selects an **active workshop**.
- Board columns are **work areas** within that workshop.
- Work packages appear in columns matching their `workAreaSlugs`.

### 3. Shop floor / focus

- Kanban and focus views filter by workshop and work area.
- Checkpoint columns come from `CheckpointService.getCheckpointListForWorkArea(slug)` — scoped to that work area's workflow, not the full pool.
- Shop workers advance assemblies through the ordered workflow checkpoints.

### 4. Department status rollup

Each checkpoint's `department` contributes to the work package's multi-track status (Fabrication / Shipping / Field) shown on the prioritize board and shop floor.

---

## Default seed data

Demo data is cross-linked by stable IDs:

| Entity                 | Seed location                                    | Example IDs                 |
| ---------------------- | ------------------------------------------------ | --------------------------- |
| Workshops & work areas | `DEFAULT_WORKSHOPS` in `workshop.model.ts`       | `ws-pipe-shop`, `wa-copper` |
| Per-area routing rules | embedded in `DEFAULT_WORKSHOPS` work areas       | `wa-rule-copper-1`          |
| Global routing rules   | `DEFAULT_ROUTING_RULES` in `workshop.model.ts`   | `rule-1` … `rule-12`        |
| Checkpoint pool        | `SHOP_CHECKPOINTS` in `shop-floor.mock.ts`       | `cp-cutting`, `cp-welding`  |
| Workflows              | `DEFAULT_WORKFLOWS` in `shop-floor.mock.ts`      | `wf-copper` → `wa-copper`   |
| ID map                 | `WORK_AREA_WORKFLOW_IDS` in `shop-floor.mock.ts` | `wa-copper` → `wf-copper`   |
| Assembly progress      | `SHOP_STATUS_SEED` in `shop-status-seed.ts`      | demo kanban state           |

**Pipe Shop** (active): Copper, Carbon Steel, PVC, Hangers  
**Sheet Shop** (active): Duct

---

## Persistence (prototype)

| Data                                 | Storage           | Key / notes                                       |
| ------------------------------------ | ----------------- | ------------------------------------------------- |
| Workshops, work areas, routing rules | In-memory signals | `ShopStructureService` — resets on page reload    |
| Checkpoint pool                      | `localStorage`    | `fabui-shop-checkpoint-pool`                      |
| Workflows                            | `localStorage`    | `fabui-shop-workflows` (merged with seed on load) |
| Assembly checkpoint status           | In-memory signals | `CheckpointService.statuses` + seed               |

Production will replace in-memory stores with Corsa API persistence. See [CORSA_DEMO_API_SPEC.md](../CORSA_DEMO_API_SPEC.md) for early API sketches (not yet complete for workflows/checkpoints).

---

## Code map

### Models

| File                                                                               | Types                                                     |
| ---------------------------------------------------------------------------------- | --------------------------------------------------------- |
| `libs/fabui-design/work-packages/data-access/src/lib/models/workshop.model.ts`     | `Workshop`, `WorkArea`, `RoutingRule`, seed data          |
| `libs/fabui-design/shop-floor/data-access/src/lib/models/workflow.model.ts`        | `Workflow`, `WorkflowCheckpoint`                          |
| `libs/fabui-design/shop-floor/data-access/src/lib/models/checkpoint.model.ts`      | `Checkpoint`, `AssemblyCheckpointStatus`, `Department`    |
| `libs/fabui-design/work-packages/data-access/src/lib/models/work-package.model.ts` | `workAreaSlugs`, `workshopAssignments`, department status |

### Services

| Service                 | Library                   | Responsibility                                   |
| ----------------------- | ------------------------- | ------------------------------------------------ |
| `ShopStructureService`  | work-packages/data-access | Workshop/work-area CRUD, routing rules, lookups  |
| `WorkflowService`       | shop-floor/data-access    | Workflow CRUD, checkpoint ordering per work area |
| `CheckpointPoolService` | shop-floor/data-access    | Universal checkpoint pool                        |
| `CheckpointService`     | shop-floor/data-access    | Assembly checkpoint transitions                  |
| `ShopKanbanService`     | shop-floor/data-access    | Kanban scoped by structure + workflows           |
| `StatusRollupService`   | shop-floor/data-access    | WP department status from checkpoints            |
| `WorkPackagesService`   | work-packages/data-access | Release, auto-assign, routing resolution         |

### Consumers

- **Prioritize board** — `work-packages-board.component`, `workshop-overview.component`
- **Shop floor** — `shop-floor.component`
- **Focus view** — `focus.component`
- **Release modal** — `release-to-shop-modal.component`

---

## FRD vs current implementation

| FRD intent                                         | Current prototype                                           |
| -------------------------------------------------- | ----------------------------------------------------------- |
| Assign at assembly / loose-part level              | Assign at **work package** level (`workAreaSlugs`)          |
| Routing by material, tag, category, material group | Only `material` and `tag` condition types                   |
| Departments as hierarchy level                     | Departments are a **field on checkpoints**, not a tree node |
| Per-area rules in work area config                 | Implemented, plus separate **global** routing rules page    |

When reading the FRD, use this document for how the codebase actually behaves today.

---

## Quick reference

**"Where does this work package go?"** → Routing rules → `workAreaSlugs` → parent workshop  
**"What steps does this bay follow?"** → Work area `workflowId` → ordered `WorkflowCheckpoint` list  
**"What milestones exist?"** → Checkpoint pool (`SHOP_CHECKPOINTS`)  
**"Where is this assembly now?"** → `AssemblyCheckpointStatus` at the current workflow checkpoint  
**"What's the Fab/Ship/Field status?"** → Roll up assembly checkpoint statuses by checkpoint `department`
