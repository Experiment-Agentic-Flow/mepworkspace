# Corsa Domain Glossary

**Purpose:** Single source of truth for domain terminology used in Gherkin scenarios, user stories, component naming, and user-facing text.  
**Last Updated:** July 2026  
**Source:** Corsa Unified PRD v2.0, codebase model interfaces

---

## Core Entities

| Term                    | Definition                                                                                                                     | NOT this                             | Code Reference                                                        |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------ | --------------------------------------------------------------------- |
| Project                 | A fabrication job with timeline, budget, deliverables, and team                                                                | Job, Contract, Estimate              | `Project` in `projects/model`, `shared/data-access`                   |
| BOM (Bill of Materials) | Complete list of parts, fittings, and materials needed for a project                                                           | Parts list, Material list, Inventory | `IFabItem` in `shared/data-access/models/assembly.model`              |
| Assembly                | A buildable unit grouping multiple BOM items for fabrication                                                                   | Part, Component, Bundle              | `FabDataAssembly` in `shared/data-access/models/assembly.model`       |
| Work Package            | A grouping of assemblies released to the shop for execution                                                                    | Task, Batch, Job, Bundle             | `WorkPackage` in `work-packages/data-access/models`                   |
| Model                   | A 3D representation of the project (IFC, Revit, Tekla) loaded into the viewer                                                  | Drawing, Design, Plan                | `ProjectFile` in `projects/model`                                     |
| Element                 | A single item within a 3D model that can be selected or highlighted                                                            | Part, Piece, Object                  | Viewer element reference                                              |
| Spool                   | A pipe assembly, typically a sub-assembly in MEP fabrication                                                                   | Pipe section, Pipe run               | MEP-specific term                                                     |
| Checkpoint              | A shop-wide production milestone in the universal checkpoint pool; referenced by workflows and tracked per assembly at runtime | Step, Task, Stage                    | `Checkpoint` in `shop-floor/data-access/models/checkpoint.model.ts`   |
| Workflow                | An ordered sequence of checkpoints assigned to exactly one work area; defines the production path for that bay                 | Flow, Process, Route                 | `Workflow` in `shop-floor/data-access/models/workflow.model.ts`       |
| Routing Rule            | A condition (material or tag) that auto-assigns work packages to a target work area on release to shop                         | Assignment rule, Auto-route          | `RoutingRule` in `work-packages/data-access/models/workshop.model.ts` |
| Department              | One of three fixed tracks (Fabrication, Shipping, Field) assigned to each checkpoint; drives multi-track WP status rollup      | Track, Phase                         | `Department` type on `Checkpoint`                                     |
| Tenant                  | An organization (company) using the Corsa platform                                                                             | Account, Client, Customer            | Multi-tenant scope                                                    |

---

## Statuses

### Project Statuses

| Term      | Code Value    | Definition                            |
| --------- | ------------- | ------------------------------------- |
| Active    | `in-progress` | Currently in production               |
| On Hold   | `on-hold`     | Temporarily paused                    |
| Completed | `completed`   | Fabrication and installation complete |
| Planning  | `pending`     | Not yet started, in planning phase    |

**Code reference:** `ProjectStatus` enum in `projects/model/src/lib/models/project-status.model.ts`

### Work Package Statuses

| Term        | Code Value    | Definition                                   |
| ----------- | ------------- | -------------------------------------------- |
| Draft       | `Draft`       | Being defined, not yet ready                 |
| Ready       | `Ready`       | All prerequisites met, ready for fabrication |
| In Progress | `In Progress` | Actively being fabricated                    |
| At Risk     | `At Risk`     | Behind schedule or has issues                |
| Complete    | `Complete`    | Fabrication finished                         |
| Hold        | `Hold`        | Paused                                       |

**Code reference:** `WorkPackageStatus` type in `work-packages/data-access/src/lib/models/work-package.model.ts`

### Assembly Statuses

| Term        | Code Value    | Definition               |
| ----------- | ------------- | ------------------------ |
| Not Started | `not-started` | No fabrication activity  |
| In Progress | `in-progress` | Actively being assembled |
| Completed   | `completed`   | Assembly finished        |
| On Hold     | `on-hold`     | Paused                   |
| Rejected    | `rejected`    | Failed QC, needs rework  |

**Code reference:** `AssemblyStatusType` enum in `shared/data-access/src/lib/models/assembly.model.ts`

---

## Project Priority

| Term     | Code Value | Definition                           |
| -------- | ---------- | ------------------------------------ |
| Low      | `low`      | Standard timeline                    |
| Medium   | `medium`   | Normal priority                      |
| High     | `high`     | Urgent, needs attention              |
| Critical | `critical` | Highest urgency, blocking other work |

**Code reference:** `ProjectPriority` enum in `projects/model/src/lib/models/project-priority.model.ts`

---

## Personas

Use these exact persona names in user stories, Gherkin scenarios, and documentation.

| Term                      | Role                                                                                                                                                                           | Abbreviated As | PRD Section |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------- | ----------- |
| Project Manager           | Oversees project timeline, budget, changes, and cross-system coordination                                                                                                      | PM             | 3.1         |
| Material Manager          | Ensures material availability, purchasing, and stock control                                                                                                                   | MM             | 3.1         |
| Workshop Superintendent   | Organizes fabrication schedule across projects and shops. Reviews assembly composition and material groups; consumes work packages on the shop floor                           | WS             | 3.1         |
| VDC Coordinator           | Translates 2D designs into 3D models, manages design changes. Executes assembly definition and spooling in the 3D viewer, often under Site Superintendent direction            | VDC            | 3.1         |
| Site Superintendent       | Determines how assemblies are grouped and work packages are structured; plans fabrication delivery for optimal field installation. May also perform 3D model spooling directly | SS             | 3.1         |
| Shop Worker               | Records completed work and time, understands priorities on the shop floor                                                                                                      | SW             | 3.1         |
| Quality Control Inspector | Verifies fabrication quality and compliance                                                                                                                                    | QC             | 3.1         |
| Production Manager        | Monitors overall production performance and resource allocation                                                                                                                | ProdM          | 3.1         |

---

## Domain Concepts

| Term                 | Definition                                                                                                                |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------- | --------------------------- | ------------------------------------------------------------------ |
| Fabrication          | The process of manufacturing construction components offsite                                                              |
| Work Area            | A specialized bay or discipline within a workshop (e.g., Copper, Carbon Steel); has a workflow and optional routing rules | Bay, Station, Line          | `WorkArea` in `work-packages/data-access/models/workshop.model.ts` |
| Workshop             | A top-level fabrication shop containing work areas (e.g., Pipe Shop, Sheet Shop)                                          | Shop, Facility              | `Workshop` in `work-packages/data-access/models/workshop.model.ts` |
| Shop Structure       | The configured hierarchy of workshops and work areas, plus routing rules                                                  | Shop setup, Workshop config | `ShopStructureService`                                             |
| Checkpoint Pool      | The universal list of production milestones shared across all workflows                                                   | Milestone library           | `CheckpointPoolService`, `SHOP_CHECKPOINTS` seed                   |
| Release to Shop      | The act of approving a work package for fabrication                                                                       |
| Readiness Assessment | Pre-release validation that materials, documents, and capacity are available                                              |
| Change Management    | Process for handling design revisions and their impact on fabrication                                                     |
| Model Staging        | Publishing a 3D model to Trimble Connect for review before BOM import                                                     |
| Color By             | A viewer mode that colors 3D elements by a property (status, material, etc.)                                              |
| Batch Mode           | An assembly creation mode for grouping multiple elements at once                                                          |

---

## Materials

| Term      | Code Value  | Description        |
| --------- | ----------- | ------------------ |
| Carbon    | `Carbon`    | Carbon steel       |
| Stainless | `Stainless` | Stainless steel    |
| Copper    | `Copper`    | Copper piping      |
| Malleable | `Malleable` | Malleable iron     |
| Aluminum  | `Aluminum`  | Aluminum           |
| PVC       | `PVC`       | Polyvinyl chloride |
| Alloy     | `Alloy`     | Specialty alloy    |

**Code reference:** `Material` type in `work-packages/data-access/src/lib/models/work-package.model.ts`

---

## Domain Types

| Term        | Code Value    | Description                    |
| ----------- | ------------- | ------------------------------ |
| Piping      | `piping`      | MEP piping systems             |
| Mechanical  | `mechanical`  | HVAC ductwork and equipment    |
| Electrical  | `electrical`  | Electrical conduit and systems |
| Plumbing    | `plumbing`    | Plumbing systems               |
| Steel       | `steel`       | Structural steel fabrication   |
| Multi-Trade | `multi-trade` | Cross-discipline projects      |

**Code reference:** `DomainType` enum in `shared/data-access/src/lib/models/assembly.model.ts`

---

## File Types

| Term | Extension | Description                                  |
| ---- | --------- | -------------------------------------------- |
| IFC  | `.ifc`    | Industry Foundation Classes, open BIM format |
| TRB  | `.trb`    | Trimble model format                         |
| RVT  | `.rvt`    | Autodesk Revit native format                 |
| TKL  | `.tkl`    | Tekla Structures format                      |

**Code reference:** `ProjectFileType` enum in `projects/model/src/lib/models/project-file.model.ts`

---

## Abbreviations

| Abbreviation | Full Term                        |
| ------------ | -------------------------------- |
| BOM          | Bill of Materials                |
| WP           | Work Package                     |
| MEP          | Mechanical, Electrical, Plumbing |
| IFC          | Industry Foundation Classes      |
| VDC          | Virtual Design and Construction  |
| QC           | Quality Control                  |
| QA           | Quality Assurance                |
| CNC          | Computer Numerical Control       |
| SSO          | Single Sign-On                   |
| RBAC         | Role-Based Access Control        |

---

## Ecosystem Terms

| Term            | Definition                                                          |
| --------------- | ------------------------------------------------------------------- |
| Trimble Connect | Cloud collaboration platform for 3D model hosting                   |
| ProjectSight    | Trimble project management platform for documents and change orders |
| Viewpoint       | Trimble financial/ERP system (Prism)                                |
| Trimble ID      | Single sign-on identity across all Trimble products                 |
| TPaaS           | Trimble Platform as a Service (authentication infrastructure)       |
| Corsa Office    | The primary web-based Corsa application (fabui-design)              |
| Corsa Shop      | Simplified shop floor interface for production workers              |
| Corsa Field/Go  | Mobile interface for field installation (planned)                   |

---

## Usage Rules

1. **Always use the glossary term**, not synonyms (e.g., "Work Package" not "task" or "batch")
2. **Capitalize domain terms** when used as proper nouns in scenarios (e.g., "the Work Package", "a Project")
3. **Use the abbreviated form** only when space is constrained (table headers, badges)
4. **When a new term is needed**, add it to this glossary before using it in scenarios or stories
5. **Persona names must match exactly** -- do not invent ad-hoc persona names
