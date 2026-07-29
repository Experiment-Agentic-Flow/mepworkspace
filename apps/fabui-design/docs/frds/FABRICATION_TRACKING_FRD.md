# **1. Initiative Definition**

**Related FRDs:** Hold _application_ (WP-level cascade, assembly-level independence, permissions) is in [`WORK_PACKAGE_PLANNING_AND_PRIORITIZATION_FRD.md`](WORK_PACKAGE_PLANNING_AND_PRIORITIZATION_FRD.md). Hold _display_ on the shop kanban (red counts) is in [`SHOP_FLOOR_INTERFACE_FRD.md`](SHOP_FLOOR_INTERFACE_FRD.md). This FRD owns checkpoint behavior while on hold and multi-track status display on office WP views.

### **1a. Overview**

Fabrication Tracking enables detailed progress visibility for assemblies as they move through production checkpoints in the Corsa fabrication platform. The system tracks assembly status at the checkpoint level and rolls up progress to work package (WP) status across three departments — Fabrication, Shipping, and Field. By introducing checkpoint-based workflows with automatic status derivation, multi-track status display, and bulk transaction support for cutting operations, this feature replaces manual status tracking with a structured, real-time production monitoring system.

### **1b. Problem Statement**

Today, fabrication shops lack granular visibility into where assemblies sit within the production workflow. Status tracking is either manual (spreadsheets, whiteboards) or limited to a single coarse-grained status per work package. This creates several problems:

- **Blind spots in production:** Superintendents cannot see which checkpoint an assembly is at without walking the shop floor or calling workers.
- **No department-level visibility:** Fabrication, shipping, and field statuses are conflated into a single WP status, making it impossible to know if fabrication is done but shipping hasn't started.
- **Cutting inefficiency:** Workers cut loose parts in bulk by material/size, but the system requires individual assembly-level updates — a mismatch with actual shop floor behavior.
- **Hold management gaps:** There is no structured way to place individual assemblies on hold while allowing the rest of a work package to continue.
- **Manual rollup:** WP-level status is manually set rather than derived from actual assembly progress, leading to stale or inaccurate reporting.

### **1c. Goals**

- **Provide Checkpoint-Level Visibility:** Enable tracking of each assembly through ordered production checkpoints (e.g., Cutting → Fitting → Welding → QA → Painting), giving shop workers and superintendents real-time awareness of where work stands.
- **Enable Multi-Track Status Reporting:** Display WP status across three independent department tracks (Fabrication, Shipping, Field) so that stakeholders can see progress within their area of responsibility without conflating cross-department status.
- **Automate Status Derivation:** Derive assembly and WP status automatically from checkpoint completion, eliminating manual status updates and ensuring data accuracy.
- **Support Shop Floor Reality:** Provide bulk cutting transactions at the WP level and allow checkpoint skipping (Queued → Complete) to match actual production patterns.
- **Enable Structured Hold Management:** Allow assemblies to be placed on hold independently of their workflow stage, at both the individual assembly and WP level.

### **1d. Success Metrics aligned to goals**

- **Status Accuracy:** ≥ 95% of WP statuses accurately reflect actual production state (measured by superintendent audit sample).
- **Update Latency:** Assembly checkpoint updates reflected in WP status within 5 seconds of worker action.
- **Cutting Efficiency:** 70% reduction in number of individual status update transactions required for cutting operations (bulk vs. per-assembly).
- **Feature Adoption:** 80% of active shop workers using checkpoint-based status updates within 60 days of rollout.
- **Visibility Improvement:** Superintendents report ≥ 4/5 satisfaction with production visibility in post-launch survey (**Inferred**).

### **1e. Out of Scope**

- **Full Time Tracking / Timesheets:** "In Progress" is a status, not a time capture mechanism. No time duration recording, no enforcement of start/stop via permissions.
- **Automated Shipping Logistics:** Full shipping module with truck scheduling, manifests, and logistics workflows.
- **Advanced Field Installation Tracking:** Detailed field installation sequencing beyond basic checkpoint status.
- **Custom Department Creation:** Users cannot create new departments beyond the fixed three (Fabrication, Shipping, Field).
- **Permission-Based Enforcement of Start/Stop:** No role-based restrictions on who can start or complete checkpoints in MVP.
- **Automated Status Transitions for Shipping/Field:** Post-fabrication status changes are manual for MVP; no auto-triggers beyond Fabrication Complete.
- **Painting as a Separate Department:** Painting is a checkpoint within Fabrication, not its own department track (noted for future consideration).

---

# **2. Users & Usage Context**

### **2a. Personas**

| Name/Role                        | Description                                                                                                                        | Goals                                                                              | Needs                                                                                                       | Pain points                                                                                                    | Behaviors                                                                        | Environment/constraints                                       |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| **Shop Worker (SW)**             | Records completed work on the shop floor; updates checkpoint status during fabrication.                                            | Complete assigned checkpoints; keep status current.                                | Simple, fast status updates; bulk operations for cutting; ability to skip "In Progress" when work is quick. | Too many taps per status update; cutting requires per-assembly updates instead of batch; no way to mark holds. | Uses tablets/monitors on the shop floor; prefers minimal interaction per update. | Shop floor environment; tablets, monitors, or rugged devices. |
| **Workshop Superintendent (WS)** | Organizes fabrication schedule across projects and shops; monitors assembly progress across work areas.                            | Know which assemblies are at which checkpoint; identify bottlenecks; manage holds. | Real-time checkpoint visibility per work area; aggregated WP status; hold indicators.                       | Cannot see production status without walking the floor; WP status is manually set and often stale.             | Reviews dashboards and WP lists on desktop; directs work priorities.             | Office + shop floor; desktop and tablet.                      |
| **Production Manager (ProdM)**   | Monitors overall production performance and resource allocation across multiple projects.                                          | Review multi-track status for reporting; identify projects at risk.                | Aggregated Fabrication/Shipping/Field status per WP; color-coded status indicators; accurate rollup data.   | Single-status WP view hides department-level progress; relies on superintendent verbal updates.                | Reviews production dashboards; generates reports for leadership.                 | Office; desktop monitors.                                     |
| **Site Superintendent (SS)**     | Determines how assemblies are grouped and work packages are structured; plans fabrication delivery for optimal field installation. | View shipping and field status; confirm assemblies are received on site.           | Shipping/field track visibility; "Received on Site" confirmation; hold visibility.                          | No visibility into when fabrication is done or when assemblies ship; disconnected from shop floor systems.     | Reviews status remotely or on-site; coordinates with shop and field teams.       | Field office; tablet, laptop, or mobile.                      |

### **2b. User Journeys / Workflows**

1. **Assembly enters production:** A WP is "Released to Shop." All assemblies within the WP automatically transition to "Ready for Fabrication" (Queued at the first checkpoint in their work area's workflow).

2. **Shop Worker processes a checkpoint:** SW navigates to an assembly's checkpoint list. For a fitting checkpoint, SW clicks "Start" → checkpoint moves to "In Progress." When work is done, SW clicks "Complete" → checkpoint moves to "Complete" and the assembly auto-queues at the next checkpoint. Alternatively, SW skips "In Progress" and moves directly from Queued to Complete.

3. **Cutting (bulk operation):** SW opens the cutting checkpoint at the WP level. Instead of updating 50 individual assemblies, SW performs a bulk transaction marking all loose parts of a certain material/size as cut. The system reflects this across all affected assemblies.

4. **Superintendent monitors progress:** WS opens the WP list and sees three color-coded status chips per WP — Fabrication (yellow), Shipping (gray), Field (gray). WS clicks into a WP to see individual assembly checkpoint progress. A "three dots" indicator shows assemblies that have left their first checkpoint queue.

5. **Fabrication Complete auto-trigger:** When all assemblies in a WP pass their final fabrication-tagged checkpoint, the Fabrication track automatically transitions to "Complete" (green chip). No manual action required.

6. **Shipping (manual for MVP):** WS or ProdM manually updates assemblies through shipping checkpoints: Queued for Shipping → Shipping In Progress → Shipping Complete. A "Received on Site" checkpoint marks the handoff to the Field department.

7. **Hold management:** WS places a single assembly on hold due to a material issue. The assembly's hold status is independent of its checkpoint position. The WP shows a visual hold indicator. Other assemblies in the WP continue progressing.

### **2c. High-Level Use Cases (Table Required)**

| Use Case                                 | Description                                                                                                      | Priority (P0/P1/P2) |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------- |
| **Checkpoint Status Transitions**        | Move an assembly checkpoint through Queued → In Progress → Complete (or Queued → Complete directly).             | P0                  |
| **Auto-Queue Next Checkpoint**           | When a checkpoint completes, automatically queue the assembly at the next checkpoint in the workflow.            | P0                  |
| **Multi-Track Status Display**           | Display WP status across three department tracks (Fabrication, Shipping, Field) with color-coded chips.          | P0                  |
| **Status Rollup (Assembly → WP)**        | Derive WP-level status per track from the aggregated assembly checkpoint statuses.                               | P0                  |
| **Fabrication Complete Auto-Trigger**    | Automatically set Fabrication track to Complete when all assemblies pass their final fabrication checkpoint.     | P0                  |
| **Translation Layer (Release → Queued)** | When a WP is Released to Shop, transition all assemblies to Queued at their first checkpoint.                    | P0                  |
| **Bulk Cutting Transaction**             | Allow cutting checkpoint completion at the WP level, operating on loose parts rather than individual assemblies. | P1                  |
| **Assembly-Level Hold**                  | Place an individual assembly on hold independently of its workflow stage and other assemblies.                   | P1                  |
| **WP-Level Hold (Cascading)**            | Place all assemblies in a WP on hold with a single action.                                                       | P1                  |
| **Shipping Checkpoint Tracking**         | Track assemblies through simplified shipping checkpoints (Queued → In Progress → Complete).                      | P1                  |
| **Received on Site**                     | Mark assemblies as received on site, transitioning from Shipping to Field department.                            | P1                  |
| **Hold Visual Indicator**                | Display a visual indicator on a WP when any of its assemblies are on hold.                                       | P1                  |
| **Three Dots Indicator**                 | Show a "three dots" progress indicator once an assembly leaves its first checkpoint queue.                       | P2                  |
| **Manual Post-Fabrication Transitions**  | Allow manual status updates for shipping and field checkpoints (no automation beyond fab).                       | P2                  |

---

# **3. Requirements w/ supporting material**

### **3a. Functional Requirements**

**Checkpoint Lifecycle (P0)**

- **REQ-01:** The system shall support three checkpoint states: **Queued**, **In Progress**, and **Complete**.
- **REQ-02:** The system shall provide a "Move to In Progress" action that transitions a checkpoint from Queued to In Progress.
- **REQ-03:** The system shall provide a "Move to Complete" action that transitions a checkpoint from either Queued or In Progress to Complete (bypassing In Progress is permitted).
- **REQ-04:** When a checkpoint is completed, the system shall automatically queue the assembly at the next checkpoint in the workflow sequence.
- **REQ-05:** If the completed checkpoint is the last in the workflow, the system shall not queue the assembly at any further checkpoint and shall mark the assembly as having completed its workflow.
- **REQ-06:** Each assembly shall follow the ordered checkpoint workflow defined by its work area (e.g., Cutting → Fitting → Welding → QA → Painting).

**Status Derivation & Rollup (P0)**

- **REQ-07:** Each checkpoint in a workflow shall be assigned to exactly one department: Fabrication, Shipping, or Field.
- **REQ-08:** Assembly status within a department track shall be derived from the checkpoint statuses of all checkpoints assigned to that department.
- **REQ-09:** WP status within a department track shall be derived by aggregating the assembly statuses of all assemblies in the WP for that department.
- **REQ-10:** Each department track shall display one of three states: **Not Started** (no assembly has begun any checkpoint in the track), **In Progress** (at least one assembly has started or completed a checkpoint but not all are complete), or **Complete** (all assemblies have completed all checkpoints in the track).
- **REQ-11:** The Fabrication track shall automatically transition to "Complete" when all assemblies in the WP have completed their final fabrication-tagged checkpoint.

**Multi-Track Status Display (P0)**

- **REQ-12:** The system shall display WP status as three separate tracks — Fabrication, Shipping, and Field — rather than a single unified status, on office work package views (`/work-packages` table and prioritization board).
- **REQ-13:** Each track status shall be represented by a color-coded chip: **gray** (Not Started), **yellow** (In Progress), **green** (Complete).
- **REQ-14:** A "three dots" progress indicator shall appear on a WP once any assembly within it has departed the queue of its first checkpoint.

**Translation Layer (P0)**

- **REQ-15:** When a WP status transitions to "Released to Shop," all assemblies within the WP shall automatically transition to "Ready for Fabrication" (Queued at the first checkpoint in their work area's workflow).
- **REQ-16:** When a worker performs the "Start" action on a checkpoint, the assembly checkpoint status shall move to "In Progress."
- **REQ-17:** When a worker performs the "Complete" action on a checkpoint, the assembly checkpoint shall move to "Complete" and the system shall automatically queue the assembly at the next checkpoint (per REQ-04).
- **REQ-18:** When a worker starts work on an assembly at a checkpoint, the parent WP's department track status shall automatically update to "In Progress" if it was previously "Not Started."

**Cutting Workflow (P1)**

- **REQ-19:** The cutting checkpoint shall support a **bulk transaction at the WP level**, allowing a worker to mark cutting as complete for all loose parts of a specified material and/or size in a single action.
- **REQ-20:** The cutting interface shall operate on **loose parts** rather than individual assemblies, reflecting that workers cut multiple parts across assemblies simultaneously.
- **REQ-21:** Bulk cutting completion shall automatically update the cutting checkpoint status for all affected assemblies within the WP.

**Hold Management (P1)**

> **Hold ownership:** [`WORK_PACKAGE_PLANNING_AND_PRIORITIZATION_FRD.md`](WORK_PACKAGE_PLANNING_AND_PRIORITIZATION_FRD.md) defines _when and how_ hold is applied. This FRD defines checkpoint behavior while on hold and office UI indicators (exclamation mark on WP, multi-track chip styling). [`SHOP_FLOOR_INTERFACE_FRD.md`](SHOP_FLOOR_INTERFACE_FRD.md) defines shop kanban hold counts in red.

- **REQ-22:** The system shall support placing an individual assembly on hold, independently of its current checkpoint position and workflow stage.
- **REQ-23:** An assembly on hold shall retain its current checkpoint position; hold status shall not alter the assembly's place in the workflow.
- **REQ-24:** The system shall support placing a WP on hold, which shall cascade hold status to **all** assemblies within the WP.
- **REQ-25:** When a WP-level hold is applied, all assemblies shall be placed on hold. When the WP-level hold is released, all assemblies shall be released from hold.
- **REQ-26:** The system shall display a visual hold indicator on any WP that has one or more assemblies currently on hold.
- **REQ-27:** Other assemblies in the same WP that are not on hold shall continue to progress through their checkpoints unaffected.

**Shipping & Field Tracking — MVP (P1)**

- **REQ-28:** Shipping shall be treated as a set of checkpoints within the assembly workflow, following the same Queued → In Progress → Complete pattern.
- **REQ-29:** The shipping flow shall include stages: Queued for Shipping → Shipping In Progress → Shipping Complete.
- **REQ-30:** A "Received on Site" checkpoint shall serve as the handoff point from the Shipping department to the Field department.
- **REQ-31:** Field installation checkpoints shall follow the same Queued → In Progress → Complete pattern as fabrication and shipping checkpoints.
- **REQ-32:** Post-fabrication status transitions (shipping and field) shall be updated **manually** by authorized users for MVP — no automatic triggers beyond Fabrication Complete (REQ-11).

**Time Tracking Boundary (MVP)**

- **REQ-33:** The "In Progress" status shall function as a workflow state indicator only. The system shall **not** capture or enforce time duration, start/stop timestamps, or time tracking data in the initial release.
- **REQ-34:** The "Start" and "Complete" actions shall be available as discrete user actions to support future time tracking integration, but no time data shall be recorded or reported in MVP.

### **3b. Non-Functional Requirements**

- **Performance:** Checkpoint status updates shall be reflected in the UI within 2 seconds of user action. WP status rollup calculations shall complete within 5 seconds for WPs containing up to 500 assemblies.
- **Scalability:** The multi-track status display and rollup logic shall support WPs with up to 1,000 assemblies without degradation.
- **Usability:** Checkpoint transitions shall require no more than 2 taps/clicks from the assembly detail view. Bulk cutting shall require no more than 3 interactions to complete a batch.
- **Reliability:** Status rollup calculations shall be idempotent — recalculating shall produce the same result regardless of execution count or timing.
- **Data Integrity:** Checkpoint state transitions shall be validated server-side; invalid transitions (e.g., Complete → Queued) shall be rejected with a descriptive error.

### **3c. Technical Dependencies (High-Level Only — Not Restrictive)**

#### **Data Requirements**

- **Key Entities:** Checkpoint, CheckpointStatus, DepartmentTrack, AssemblyWorkflow, HoldStatus.
- **Major Fields:** Checkpoint: `id`, `name`, `department` (Fabrication | Shipping | Field), `order`, `status` (Queued | InProgress | Complete). HoldStatus: `isOnHold`, `holdLevel` (assembly | workPackage), `holdReason`.
- **Relationships:** Work Area → defines → ordered Checkpoints. Assembly → follows → Work Area workflow. Checkpoint → belongs to → one Department. WP status → derived from → Assembly statuses per Department.
- **Validation:** Checkpoint transitions must follow valid state machine (Queued → InProgress → Complete or Queued → Complete). Backward transitions are not permitted.

#### **Integration Requirements**

- **Systems Involved:** Corsa API (backend), Corsa Office (fabui-design frontend).
- **Purpose:** Synchronize checkpoint status updates from shop floor actions to WP-level status displays and reporting dashboards.
- **Triggers:** Worker checkpoint actions (Start, Complete), WP Release to Shop, bulk cutting transactions, hold/unhold actions.
- **Dependency on Existing Features:** Work Package management (WP creation, Release to Shop workflow), Assembly management (assembly CRUD), Work Area configuration (checkpoint definitions).

#### **Platform / Infrastructure Constraints (Optional)**

- **State Management:** Checkpoint and rollup state shall use NgRx (consistent with existing fabui-design patterns via `shared/data-access`).
- **API Contract:** Checkpoint status updates shall follow the established `SearchResponse<T>` contract pattern for list queries.

### **3d. Epics (Non-Exhaustive)**

| Epic                                   | Description                                                                                                                                                                             | Goals Supported                                                 | Related Use Cases                                                                   |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| **1. Assembly Checkpoint Lifecycle**   | Implement Queued/In Progress/Complete transitions per checkpoint, skip-to-complete capability, and auto-queue to next checkpoint upon completion.                                       | Provide Checkpoint-Level Visibility; Support Shop Floor Reality | Checkpoint Status Transitions, Auto-Queue Next Checkpoint                           |
| **2. Multi-Track Status Display**      | Build three-column WP status display (Fabrication, Shipping, Field) with color-coded chips, "three dots" indicator, and department-based status derivation.                             | Enable Multi-Track Status Reporting                             | Multi-Track Status Display, Three Dots Indicator                                    |
| **3. Status Rollup & Automation**      | Implement assembly-to-WP status rollup per department track, Fabrication Complete auto-trigger, and the translation layer for Release → Queued and worker actions → status transitions. | Automate Status Derivation                                      | Status Rollup (Assembly → WP), Fabrication Complete Auto-Trigger, Translation Layer |
| **4. Cutting Workflow**                | Build bulk cutting transaction interface at WP level, operating on loose parts rather than individual assemblies, with automatic checkpoint status propagation.                         | Support Shop Floor Reality                                      | Bulk Cutting Transaction                                                            |
| **5. Shipping & Field Tracking (MVP)** | Implement simplified shipping and field checkpoints, "Received on Site" handoff, and manual post-fabrication status transitions.                                                        | Enable Multi-Track Status Reporting                             | Shipping Checkpoint Tracking, Received on Site, Manual Post-Fabrication Transitions |
| **6. Hold Management**                 | Implement assembly-level and WP-level hold functionality, independent of workflow stage, with visual hold indicators on WP displays.                                                    | Enable Structured Hold Management                               | Assembly-Level Hold, WP-Level Hold, Hold Visual Indicator                           |

### **3e. High-level acceptance criteria**

- A Shop Worker can move an assembly checkpoint from Queued to Complete in two taps, bypassing "In Progress," and the assembly automatically appears as Queued at the next checkpoint.
- When a WP is Released to Shop, all of its assemblies appear as Queued at their first checkpoint within 5 seconds, with no manual intervention.
- The WP list displays three separate status chips (Fabrication, Shipping, Field) per WP, each color-coded: gray for Not Started, yellow for In Progress, green for Complete.
- When the last assembly in a WP completes its final fabrication checkpoint, the Fabrication track chip automatically turns green (Complete) without manual status update.
- A Shop Worker can complete cutting for all carbon steel loose parts in a WP via a single bulk transaction, and all affected assemblies' cutting checkpoints update to Complete.
- A Workshop Superintendent can place one assembly on hold while the remaining assemblies in the same WP continue progressing through their checkpoints; the WP displays a hold indicator.
- A WP-level hold action places all assemblies on hold simultaneously, and releasing the WP-level hold releases all assemblies.
- The "Received on Site" checkpoint transitions an assembly from the Shipping track to the Field track, and the Field track status updates from Not Started to In Progress.
- Post-fabrication status transitions (shipping, field) require manual user action — no automatic triggers fire beyond Fabrication Complete.
- A Production Manager reviewing the WP list can distinguish at a glance which WPs have completed fabrication but not yet shipped, using the multi-track chip display.

---

# **4. Delivery Plan**

### **4a. Release Plan / Phasing**

- **Phase 1 — Foundation (Q3 2026):** Epic 1 (Assembly Checkpoint Lifecycle) and Epic 3 (Status Rollup & Automation). Establish checkpoint state machine, translation layer, and assembly-to-WP rollup logic. This phase enables basic checkpoint tracking and automatic status derivation.
- **Phase 2 — Visibility (Q3–Q4 2026):** Epic 2 (Multi-Track Status Display). Build the three-track WP status UI with color-coded chips, department-based filtering, and "three dots" indicator. Requires Phase 1 rollup logic.
- **Phase 3 — Shop Floor (Q4 2026):** Epic 4 (Cutting Workflow) and Epic 6 (Hold Management). Deliver bulk cutting transactions and hold management to support real shop floor operations. Can be developed in parallel with Phase 2.
- **Phase 4 — Full Lifecycle MVP (Q4 2026–Q1 2027):** Epic 5 (Shipping & Field Tracking). Extend checkpoint workflows to shipping and field departments with manual transitions. Completes the end-to-end fabrication tracking MVP.
- **Future (Post-MVP):** Time tracking integration, automated shipping logistics, advanced field tracking, custom department creation, painting as a separate department, permission-based enforcement.

---

# **5. Supporting Information**

### **5a. Assumptions**

- Work areas and their checkpoint workflows are pre-configured by an administrator before assemblies are tracked. Checkpoint workflow configuration is handled by a separate feature.
- Each checkpoint maps to exactly one department (Fabrication, Shipping, or Field). There is a default 1:1 checkpoint-to-department mapping.
- The "Released to Shop" WP status transition already exists in the current system and can be extended with a hook to trigger assembly queueing.
- Shop workers have access to tablets or shop floor terminals with the Corsa application for entering checkpoint updates.

### **5b. Dependencies**

- **Internal Features:** Work Package management (WP CRUD, Release to Shop), Assembly management (assembly CRUD, work area assignment), Work Area configuration (checkpoint definition and ordering).
- **Internal Teams:** Corsa API team (backend checkpoint state machine, rollup calculations, bulk transaction endpoints), UX team (multi-track status display design, cutting interface design).
- **External Systems:** None for MVP (no integrations with external shipping or field systems).

### **5c. Risks & Mitigations**

| Risk                                                                                                                    | Probability | Impact | Mitigation                                                                                                                            | Human Review |
| ----------------------------------------------------------------------------------------------------------------------- | ----------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| Rollup calculation performance degrades with large WPs (500+ assemblies), causing UI lag.                               | Medium      | High   | Implement server-side rollup with caching; compute incrementally on checkpoint update rather than full recalculation.                 | No           |
| Bulk cutting transaction creates race conditions when multiple workers cut from the same WP simultaneously.             | Medium      | High   | Use optimistic locking or transaction-level locking on the WP cutting checkpoint; surface conflicts to the second worker.             | Yes          |
| Shop workers bypass "In Progress" universally, making the state meaningless and reducing future time tracking accuracy. | High        | Medium | Accept this for MVP (skip is intentional). Track skip frequency via telemetry to inform future time tracking design.                  | No           |
| Multi-track status display adds visual complexity that overwhelms users accustomed to single-status views.              | Medium      | Medium | Conduct usability testing with superintendents before launch; provide tooltip explanations on hover; consider progressive disclosure. | No           |
| Hold status at assembly level creates confusion when WP-level metrics (% complete) don't account for held assemblies.   | Low         | Medium | Clearly document that held assemblies are excluded from progress calculations; show held count alongside progress.                    | No           |

### **5d. Links to Analytics & Telemetry**

- Event tracking for: checkpoint transitions (start/complete/skip frequency), bulk cutting usage, hold/unhold actions, time-to-transition per checkpoint, rollup calculation latency.
- Dashboard metrics: Fabrication Complete auto-trigger accuracy, average checkpoints per workflow, skip rate (Queued → Complete bypassing In Progress).

### **5e. Open Questions**

- **Checkpoint Configuration Scope:** Who defines the checkpoint workflow for each work area? Is this an admin-only configuration, or can superintendents modify workflows per project?
- **Partial Cutting:** If a worker cuts only some loose parts of a material/size in a WP, how should the cutting checkpoint status reflect partial completion? Is partial state needed, or is cutting all-or-nothing per material group?
- **Hold + Complete Interaction:** If an assembly is on hold and a WP-level "Complete" action is attempted, should the system block completion or auto-release the hold?
- **Offline Support:** Shop floor environments may have intermittent connectivity. Should checkpoint updates queue locally and sync when reconnected, or is online-only acceptable for MVP?
- **Rollup Granularity:** Should the "three dots" indicator differentiate between how many checkpoints an assembly has passed, or is a simple binary (started / not started) sufficient?
- **Department Reassignment:** Can a checkpoint's department assignment be changed after assemblies have already begun tracking? If so, how should existing status data be handled?

---

**Source:** Product/UX Workshop June 9–10, 2026 — Ian Struthers, Christian Abendschein, Pablo Borgstein, Ryan Vander Plaats.
