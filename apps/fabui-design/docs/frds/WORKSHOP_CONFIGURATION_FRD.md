**Note:** Focus is strictly on the Workshop Configuration feature for the Corsa fabrication platform (fabui-design).

**Related docs:**

- **Architecture (how shop structure, workflows, and checkpoints relate in code):** [`../architecture/SHOP_STRUCTURE_WORKFLOWS_CHECKPOINTS.md`](../architecture/SHOP_STRUCTURE_WORKFLOWS_CHECKPOINTS.md)
- **Prioritization board and WP lifecycle:** [`WORK_PACKAGE_PLANNING_AND_PRIORITIZATION_FRD.md`](WORK_PACKAGE_PLANNING_AND_PRIORITIZATION_FRD.md)
- **Multi-track status display after routing:** [`FABRICATION_TRACKING_FRD.md`](FABRICATION_TRACKING_FRD.md)

# **1. Initiative Definition**

### **1a. Overview**

The Workshop Configuration feature provides a structured setup and management interface for fabrication workshops within the Corsa platform. It introduces a hierarchical model — Workshop → Work Areas → Workflows (Flows) → Checkpoints → Departments — that enables fabrication teams to define how their shops are organized, what processes each work area follows, and how assemblies and loose parts are automatically routed to the correct work area based on material properties. By shipping sensible defaults and offering rule-based auto-assignment with manual override, this feature replaces ad-hoc spreadsheet-driven shop setup with a purpose-built configuration experience that scales across multiple workshops and material types.

### **1b. Problem Statement**

Today, fabrication shops have no in-platform mechanism to define their workshop structure, production workflows, or routing logic. Workshop Superintendents rely on tribal knowledge, spreadsheets, and verbal communication to decide which work area processes which material type, what sequence of production steps applies, and how items move from fabrication through shipping to the field. This creates onboarding friction for new shops, inconsistency across work areas, and delays when items are mis-routed or left unassigned. Without a formal configuration layer, downstream features — production tracking, scheduling, and analytics — have no structured foundation to build upon.

### **1c. Goals**

- **Establish Workshop Hierarchy:** Provide a clear, manageable hierarchy (Workshop → Work Areas → Workflows → Checkpoints → Departments) that mirrors real-world shop organization.
- **Enable Self-Service Configuration:** Allow Workshop Superintendents to configure their own shops without engineering or support intervention — defining work areas, building workflows from a universal checkpoint pool, and setting assignment rules.
- **Automate Work Area Routing:** Reduce manual routing effort by auto-assigning assemblies and loose parts to work areas based on configurable material/tag/category rules when items reach "Ready for Fabrication" status.
- **Ship Production-Ready Defaults:** Provide out-of-the-box checkpoint definitions and department mappings so shops can start tracking immediately and customize incrementally.

### **1d. Success Metrics aligned to goals**

- **Configuration Completion Rate:** 90%+ of onboarded workshops have a fully valid configuration (all work areas with workflows, all checkpoints with departments) within the first week of activation.
- **Auto-Assignment Accuracy:** 85%+ of assemblies/loose parts are auto-assigned to the correct work area without manual override within the first 30 days.
- **Manual Override Rate:** Decreasing trend in manual overrides month-over-month as rules are refined, indicating the system is learning from corrections.
- **Setup Time:** Average workshop configuration completed in under 30 minutes for a typical shop with 3–5 work areas (**Inferred**).

### **1e. Out of Scope**

- **Custom Department Creation:** Only three fixed departments (Fabrication, Shipping, Field) are supported. Custom department creation is deferred to a future release.
- **Machine-Level Capacity Planning:** Throughput per machine, station configuration, and machine-level scheduling are not included.
- **Station/Machine Configuration:** Defining individual stations or machines as distinct elements within checkpoints is deferred.
- **Automated Sequence Optimization:** AI-driven reordering of checkpoint sequences for optimal throughput is not in scope.
- **Full Production Scheduling:** Scheduling against machine capacity, shift calendars, or resource constraints is deferred.
- **Work Package Management:** Grouping assemblies into broader work packages is covered by a separate FRD.

# **2. Users & Usage Context**

### **2a. Personas**

| Name/Role                        | Description                                                                            | Goals                                                                                                                                         | Needs                                                                                                                               | Pain points                                                                                                                   | Behaviors                                                                                                        | Environment/constraints                           |
| -------------------------------- | -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| **Workshop Superintendent (WS)** | Primary owner of a single workshop's configuration and daily operations.               | Configure shop structure accurately; ensure items route to the right work area.                                                               | Intuitive UI for defining work areas, workflows, and routing rules; clear validation feedback; ability to override auto-assignment. | Manual spreadsheet-based shop setup; no visibility into mis-routed items; repetitive re-configuration when materials change.  | Configures shop once, then refines rules over time; checks for unassigned items daily.                           | Desktop browser in office adjacent to shop floor. |
| **Production Manager (ProdM)**   | Oversees configuration and operations across multiple workshops.                       | Ensure consistency across shops; review configuration completeness.                                                                           | Cross-workshop visibility; ability to audit configurations; bulk validation.                                                        | Inconsistent configurations across shops; no single view of all workshop setups.                                              | Reviews configurations periodically; sets organizational standards for checkpoint naming and department mapping. | Desktop browser, office environment.              |
| **Site Superintendent (SS)**     | Manages field operations; may configure work area rules for field-related checkpoints. | Ensure field department checkpoints are correctly mapped; validate that items arriving on-site have completed all required fabrication steps. | Visibility into which checkpoints are assigned to the Field department; ability to suggest rule changes.                            | Items arriving on-site incomplete because checkpoint sequences were misconfigured.                                            | Occasional configuration review; primarily consumes the output of workshop configuration.                        | Desktop/tablet, field office.                     |
| **VDC Coordinator (VDC)**        | Prepares digital models and assembly definitions upstream of fabrication.              | Understand routing rules so assemblies are tagged correctly in the model.                                                                     | Visibility into which material properties drive auto-assignment; clear documentation of active rules per work area.                 | Assemblies mis-routed because model tags don't match configured rules; no feedback loop between VDC tagging and shop routing. | References routing rules when defining assemblies; flags items that fail auto-assignment.                        | Desktop, office environment.                      |

### **2b. User Journeys / Workflows**

1. **Workshop Setup (First Run):**
   - WS navigates to the Workshop Configuration page from the settings/admin area.
   - System presents a default workshop with pre-populated checkpoints and department mappings.
   - WS creates the workshop (e.g., "Pipe Shop"), then adds work areas (e.g., "Copper", "Carbon Steel", "PVC").
   - For each work area, WS selects a subset of checkpoints from the universal pool to build a workflow (Flow).
   - System validates that every work area has a workflow and every checkpoint has a department.
   - WS saves the configuration.

2. **Work Area Assignment Rules Configuration:**
   - WS navigates into a specific work area (e.g., "Copper").
   - WS defines routing rules: material = "Copper", material group = "Pipe Fittings", etc.
   - WS saves the rules. The system will auto-assign matching assemblies/loose parts when their WP status changes to "Ready for Fabrication."
   - WS can test/preview how existing items would be routed (future enhancement).

3. **Auto-Assignment & Manual Override (Ongoing):**
   - A Work Package reaches "Ready for Fabrication" status.
   - System evaluates each assembly/loose part against all work area rules.
   - Matching items are auto-assigned to the appropriate work area.
   - Items with no match or multiple matches receive an exclamation mark indicator.
   - WS manually assigns unresolved items by selecting the correct work area.
   - System records the manual override for future rule learning.

4. **Configuration Refinement (Ongoing):**
   - ProdM reviews auto-assignment accuracy and manual override logs.
   - WS adjusts rules, adds new checkpoints, or reorders workflow sequences.
   - Changes take effect immediately for new assignments; existing assignments are not retroactively changed.

### **2c. High-Level Use Cases (Table Required)**

| Use Case                              | Description                                                                                                                 | Priority (P0/P1/P2) |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| **Workshop CRUD**                     | Create, read, update, and delete workshops (top-level organizational units).                                                | P0                  |
| **Work Area CRUD**                    | Create, read, update, and delete work areas within a workshop.                                                              | P0                  |
| **Workflow (Flow) Configuration**     | Build ordered workflows by selecting a subset of checkpoints from the universal pool and associating them with a work area. | P0                  |
| **Checkpoint Management**             | View, add, rename, and enable/disable checkpoints in the universal checkpoint pool.                                         | P0                  |
| **Department Assignment**             | Assign each checkpoint to exactly one of the three fixed departments (Fabrication, Shipping, Field).                        | P0                  |
| **Work Area Assignment Rules**        | Configure material, material group, tag, and category-based rules within each work area to drive auto-assignment.           | P0                  |
| **Auto-Assignment Engine**            | Automatically assign assemblies/loose parts to work areas when WP status changes to "Ready for Fabrication."                | P0                  |
| **Manual Override**                   | Allow manual reassignment of assemblies/loose parts when auto-assignment is incorrect or ambiguous.                         | P0                  |
| **Default Configuration**             | Ship pre-configured checkpoints and department mappings out of the box for a first-run experience.                          | P1                  |
| **Unassigned Item Indicator**         | Display an exclamation mark on items that fail auto-assignment (no match or multiple matches).                              | P1                  |
| **Manual Override Tracking**          | Persist manual assignment decisions for future rule learning and analytics.                                                 | P1                  |
| **Configuration Validation**          | Validate that every work area has a workflow and every checkpoint has a department before allowing save.                    | P1                  |
| **Cross-Workshop Configuration View** | Allow Production Managers to view and audit configurations across multiple workshops.                                       | P2                  |
| **Hanger-Specific Rules**             | Support special-case routing rules for hangers that may require superseding or property-specific definitions.               | P2                  |
| **Guided Manual Assignment**          | Step-by-step flow to resolve validation errors (exclamation-mark items) at assembly or loose-part level.                    | P1                  |

# **3. Requirements w/ supporting material**

### **3a. Functional Requirements**

**Workshop Management (P0)**

- **REQ-01:** The system shall allow users to create a new workshop with a unique name (e.g., "Pipe Shop", "Sheet Metal Shop").
- **REQ-02:** The system shall allow users to view a list of all workshops belonging to their company.
- **REQ-03:** The system shall allow users to rename an existing workshop.
- **REQ-04:** The system shall allow users to delete a workshop, provided it contains no work areas with active assignments. Deletion of a workshop with active work areas shall require explicit confirmation.
- **REQ-05:** The system shall treat each workshop as an independent entity in the interface, with its own configuration context.

**Work Area Management (P0)**

- **REQ-06:** The system shall allow users to create work areas within a workshop, each with a unique name within that workshop (e.g., "Copper", "Carbon Steel", "PVC", "Hangers").
- **REQ-07:** The system shall allow users to view, rename, and delete work areas within a workshop.
- **REQ-08:** The system shall enforce that every work area MUST have an associated workflow (Flow). A work area without a workflow shall be flagged as invalid and the configuration cannot be saved.
- **REQ-09:** Work areas may represent material-type subdivisions, production lines, or specialties within a single shop.

**Workflow (Flow) Configuration (P0)**

- **REQ-10:** The system shall maintain a universal checkpoint pool — a master list of production milestones (e.g., Cutting, Fitting, Welding, QA, Painting, Shipping) available across all workshops.
- **REQ-11:** The system shall allow users to build a workflow (Flow) for a work area by selecting an ordered subset of checkpoints from the universal pool.
- **REQ-12:** The system shall allow different work areas to have different workflows (e.g., steel workflows may include Welding and QA; PVC workflows may skip Welding).
- **REQ-13:** The system shall allow users to reorder checkpoints within a workflow to define the correct production sequence.
- **REQ-14:** The system shall associate each workflow with exactly one work area. A workflow cannot exist without a parent work area.

**Checkpoint Management (P0)**

- **REQ-15:** The system shall ship with a default set of checkpoints (e.g., Cutting, Fitting, Welding, Quality Assurance, Painting, Shipping, Field Installation).
- **REQ-16:** The system shall allow users to add new custom checkpoints to the universal pool.
- **REQ-17:** The system shall allow users to rename existing checkpoints.
- **REQ-18:** The system shall allow users to enable or disable checkpoints (disabled checkpoints are hidden from workflow builders but not deleted).
- **REQ-19:** Each checkpoint shall support three states: Queued, In Progress, and Complete.

**Department Assignment (P0)**

- **REQ-20:** The system shall enforce that every checkpoint MUST be assigned to exactly one department.
- **REQ-21:** The system shall provide three fixed departments for the MVP: Fabrication, Shipping, and Field.
- **REQ-22:** The system shall ship with a default 1:1 checkpoint-to-department mapping (e.g., Cutting → Fabrication, Fitting → Fabrication, Welding → Fabrication, QA → Fabrication, Painting → Fabrication, Shipping → Shipping, Field Installation → Field).
- **REQ-23:** The system shall allow users to change the department assignment of any checkpoint (e.g., reassigning QA from Fabrication to Shipping).

**Work Area Assignment Rules (P0)**

- **REQ-24:** The system shall allow users to configure routing rules directly within each work area's configuration (not in a separate routing interface).
- **REQ-25:** Routing rules shall support filtering by the following assembly/loose part properties: material, material group, tag, and category.
- **REQ-26:** The system shall support combining multiple property filters within a single rule (e.g., material = "Copper" AND category = "Pipe Fittings").
- **REQ-27:** Auto-assignment shall trigger when a Work Package's status changes to "Ready for Fabrication," evaluating each assembly and loose part against all work area rules.
- **REQ-28:** Assignment shall occur at the assembly/loose part level, not at the work package level.
- **REQ-29:** If an item matches exactly one work area's rules, it shall be auto-assigned to that work area.
- **REQ-30:** If an item matches multiple work area rules, it shall NOT be auto-assigned. Instead, the item shall be placed in an unassigned state for manual intervention.
- **REQ-31:** If an item matches no work area rules, it shall remain unassigned and receive a visual indicator (exclamation mark) signaling that manual assignment is required.

**Manual Override & Tracking (P0–P1)**

- **REQ-32 (P0):** The system shall allow users to manually assign or reassign any assembly/loose part to a work area, overriding the auto-assignment result.
- **REQ-33 (P1):** The system shall persist manual override decisions, recording the original auto-assignment (or lack thereof), the manual assignment, the user who made the override, and a timestamp.
- **REQ-34 (P1):** The system shall make manual override data available for future rule-learning and analytics features.

**Default Configuration & Onboarding (P1)**

- **REQ-35:** On first activation of the Workshop Configuration feature for a company, the system shall provide a default configuration including: a default set of checkpoints, default department mappings, and a guided first-run experience prompting the user to create their first workshop and work areas.
- **REQ-36:** Default checkpoints and department mappings shall be editable and not locked.

**Validation (P1)**

- **REQ-37:** The system shall validate the following before allowing a workshop configuration to be saved:
  - Every work area has at least one workflow with at least one checkpoint.
  - Every checkpoint used in any workflow has a department assignment.
- **REQ-38:** Validation errors shall be displayed inline with clear messages indicating which work area or checkpoint is misconfigured.

**Visual Indicators (P1)**

- **REQ-39:** Assemblies and loose parts that fail auto-assignment (no match or multiple matches) shall display an exclamation mark indicator in the UI. There is no separate "unassigned" column — unassigned items remain in their current context with a visual flag.

**Guided Manual Assignment (P1)**

- **REQ-41:** When one or more assemblies or loose parts display a validation error (exclamation mark) due to failed auto-assignment, the system shall provide a guided flow to resolve them at the assembly or loose-part level.
- **REQ-42:** The guided flow shall present each unresolved item sequentially (or in a filterable list), showing which rule(s) matched or failed and prompting the user to select a target work area.
- **REQ-43:** Upon manual assignment through the guided flow, the exclamation mark indicator shall be cleared for that item and the assignment shall be recorded as a manual override (REQ-33).
- **REQ-44:** The guided flow shall be accessible from the prioritization board (e.g., via a validation summary banner or action on WPs containing unresolved items) and from the work package detail view.

**Hanger-Specific Rules (P2)**

- **REQ-40:** The system shall support hanger-specific routing rules that may require property definitions unique to hangers or superseding rules that override general material-based assignment logic.

### **3b. Non-Functional Requirements**

- **Performance:** Workshop configuration pages shall load within 2 seconds. Auto-assignment evaluation for a batch of up to 500 assemblies shall complete within 10 seconds.
- **Usability:** The configuration UI shall be intuitive enough that a Workshop Superintendent can complete initial setup without training documentation. Inline validation and contextual help shall guide the user through required fields and relationships.
- **Data Integrity:** Deleting a checkpoint from the universal pool shall not remove it from existing workflows — it shall be marked as disabled. Workflow history and assignment records shall be preserved.
- **Scalability:** The system shall support companies with up to 20 workshops, each containing up to 15 work areas, each with workflows of up to 25 checkpoints.
- **Auditability:** All configuration changes (workshop, work area, workflow, rule, department mapping) shall be logged with user, timestamp, and before/after values.

### **3c. Technical Dependencies (High-Level Only — Not Restrictive)**

#### **Data Requirements**

- **Key Entities:** Workshop, WorkArea, Workflow (Flow), Checkpoint, Department, AssignmentRule, AssignmentOverride.
- **Major Fields:**
  - Workshop: id, name, companyId, createdAt, updatedAt.
  - WorkArea: id, name, workshopId, workflowId.
  - Workflow: id, name, workAreaId, checkpoints (ordered list).
  - Checkpoint: id, name, departmentId, isEnabled, displayOrder.
  - Department: id, name (fixed: Fabrication, Shipping, Field).
  - AssignmentRule: id, workAreaId, property (material | materialGroup | tag | category), operator, value.
  - AssignmentOverride: id, itemId, itemType (assembly | loosePart), originalWorkAreaId, overrideWorkAreaId, userId, timestamp.
- **Validation:** Workshop names unique per company; work area names unique per workshop; every work area must reference a valid workflow; every checkpoint in a workflow must have a department.

#### **Integration Requirements**

- **Systems Involved:** Corsa API (backend), fabui-design (frontend), Work Package status pipeline.
- **Purpose:** Auto-assignment triggers when WP status transitions to "Ready for Fabrication." Configuration data is consumed by production tracking and reporting features downstream.
- **Triggers:** WP status change to "Ready for Fabrication"; workshop configuration save/update.
- **Error Handling:** If auto-assignment fails (e.g., rule engine error), items shall remain unassigned with an error indicator and the failure shall be logged for troubleshooting.

#### **Platform / Infrastructure Constraints (Optional)**

- **State Management:** Workshop configuration state shall use NgRx (following the Facade pattern defined in the fabui-design architecture).
- **UI Components:** Configuration UI shall use Modus 2.0 Angular wrappers and DevExtreme grids where tabular data is displayed.
- **Library Structure:** Feature code shall follow the Nx library architecture: `libs/fabui-design/workshop/feature/`, `libs/fabui-design/workshop/data-access/`, `libs/fabui-design/workshop/model/`.

### **3d. Epics (Non-Exhaustive)**

| Epic                                       | Description                                                                                                                                                         | Goals Supported                                                   | Related Use Cases                                                                                                 |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| **1. Workshop & Work Area Management**     | CRUD operations for workshops and work areas, including naming, listing, and deletion with validation.                                                              | Establish Workshop Hierarchy, Enable Self-Service Configuration   | Workshop CRUD, Work Area CRUD                                                                                     |
| **2. Workflow & Checkpoint Configuration** | Universal checkpoint pool management, workflow builder for selecting/ordering checkpoint subsets, department assignment per checkpoint.                             | Establish Workshop Hierarchy, Ship Production-Ready Defaults      | Workflow Configuration, Checkpoint Management, Department Assignment                                              |
| **3. Work Area Assignment Rules**          | Rule configuration UI within each work area, auto-assignment engine triggered by WP status change, manual override with tracking.                                   | Automate Work Area Routing                                        | Work Area Assignment Rules, Auto-Assignment Engine, Manual Override, Override Tracking, Unassigned Item Indicator |
| **4. Default Configuration & Onboarding**  | Pre-populated checkpoint definitions, default department mappings, first-run guided experience for new companies.                                                   | Ship Production-Ready Defaults, Enable Self-Service Configuration | Default Configuration, Configuration Validation                                                                   |
| **5. Guided Manual Assignment**            | Validation error summary, step-by-step resolution flow for exclamation-mark items, manual override recording, entry points from prioritization board and WP detail. | Automate Work Area Routing                                        | Guided Manual Assignment                                                                                          |

### **3e. High-level acceptance criteria**

- A Workshop Superintendent can create a new workshop named "Pipe Shop" with three work areas ("Copper", "Carbon Steel", "PVC"), each with a distinct workflow, in under 10 minutes.
- Attempting to save a work area without an assigned workflow displays an inline validation error and prevents save.
- The default checkpoint pool contains at least 7 checkpoints (Cutting, Fitting, Welding, QA, Painting, Shipping, Field Installation), each pre-mapped to a department.
- A Workshop Superintendent can change the department assignment of "Quality Assurance" from Fabrication to Shipping, and the change is persisted and reflected in the workflow view.
- When a Work Package transitions to "Ready for Fabrication," all assemblies with material = "Copper" are auto-assigned to the "Copper" work area within 10 seconds.
- An assembly matching both "Copper" and "Carbon Steel" work area rules is NOT auto-assigned; instead, it displays an exclamation mark indicator.
- A Workshop Superintendent can manually override an incorrect auto-assignment, and the system records the original assignment, the override, the user, and the timestamp.
- A Production Manager can view configurations across multiple workshops to audit completeness.
- A Workshop Superintendent opening a WP with three unresolved assemblies sees a validation summary and can step through each item to assign a work area; exclamation marks clear upon resolution.
- Routing rules are configured within each work area's settings context (not a separate generic routing-rules page).

### **3f. Links to prototypes**

- **Functional Prototype:** [Dev FabUI Design MEP Development](https://dev-fabui-design.mepdevelopment.net/login?code=us_e36686c8a3ac4bedaa3ac66fbe81e70e&identity_provider=okta_trimble)

# **4. Delivery Plan**

### **4a. Release Plan / Phasing**

- **Phase 1 — Foundation (Next Sprint):** Workshop & Work Area CRUD, universal checkpoint pool with default data, workflow builder UI, department assignment. NgRx state setup, service layer scaffolding, model definitions.
- **Phase 2 — Routing & Assignment (Q4 2026 MVP):** Work area assignment rule configuration (within work area context), auto-assignment engine (triggered on WP status change), manual override UI, unassigned item indicator (exclamation mark), guided manual assignment flow, inline validation.
- **Phase 3 — Refinement & Analytics (2027):** Manual override tracking analytics, rule effectiveness reporting, hanger-specific rule enhancements, cross-workshop configuration auditing for Production Managers, future AI-driven rule suggestions based on override history.

# **5. Supporting Information**

### **5a. Assumptions**

- Companies using the Corsa platform have an existing project and Work Package structure before configuring workshops.
- The three fixed departments (Fabrication, Shipping, Field) cover the operational needs of the MVP user base. Custom departments can be deferred without blocking adoption.
- Assembly and loose part entities already carry material, material group, tag, and category properties that are populated upstream by VDC or import processes.
- The "Ready for Fabrication" WP status transition is a reliable and consistent trigger point for auto-assignment across all shops.

### **5b. Dependencies**

- **Internal Teams:** Corsa API team (for Workshop, WorkArea, Checkpoint, AssignmentRule CRUD endpoints and auto-assignment engine). Work Package status pipeline (for "Ready for Fabrication" trigger). Assembly/Loose Part data model (for routable properties).
- **External Systems:** None for MVP. Future phases may integrate with ERP systems for department mapping synchronization.
- **Upstream Features:** Assembly Creation & Management FRD (assemblies must exist before they can be routed). Work Package management (WP status transitions trigger auto-assignment).

### **5c. Risks & Mitigations**

| Risk                                                                                                                                   | Probability | Impact | Mitigation                                                                                                                             | Human Review |
| -------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| Assembly/loose part property data (material, tag, category) is inconsistent or missing upstream, causing low auto-assignment accuracy. | High        | High   | Provide clear feedback on unassigned items; expose which properties are missing; document required tagging conventions for VDC teams.  | Yes          |
| Users create overlapping rules across work areas, leading to frequent multiple-match scenarios and high manual override rates.         | Medium      | Medium | Display a warning when saving a rule that overlaps with another work area's rules; provide a "rule conflict" preview.                  | No           |
| Default checkpoint/department mappings don't match a shop's real-world process, causing confusion during onboarding.                   | Medium      | Low    | Make all defaults fully editable; provide clear guidance that defaults are starting points, not prescriptions.                         | No           |
| The auto-assignment engine introduces latency when processing large batches of assemblies (500+).                                      | Low         | Medium | Implement batch processing with progress indication; run assignment asynchronously with status polling.                                | No           |
| Workshop Superintendents accidentally delete checkpoints or work areas with active assignments.                                        | Medium      | High   | Require explicit confirmation with impact summary (e.g., "This work area has 47 active assignments. Deleting it will unassign them."). | Yes          |

### **5d. Links to Analytics & Telemetry**

- Event tracking for: workshop created/edited/deleted, work area created/edited/deleted, workflow configured, assignment rule created/modified, auto-assignment triggered (with match/no-match/multi-match counts), manual override performed.
- Dashboard metrics: auto-assignment accuracy rate, manual override frequency by work area, average configuration completion time, rule conflict frequency.

### **5e. Open Questions**

- **Rule Conflict Resolution:** When an item matches multiple work area rules, should the system suggest a "best match" based on rule specificity, or always defer to manual assignment?
- **Hanger Handling:** What specific properties distinguish hangers from other assemblies for routing purposes? Do hangers always supersede material-based rules, or do they follow a parallel rule set?
- **Retroactive Assignment:** When a work area's rules are updated, should existing assignments be re-evaluated, or do changes only apply to future "Ready for Fabrication" transitions?
- **Cross-Workshop Routing:** Can an assembly be routed to a work area in a different workshop (e.g., specialized welding shop), or is routing strictly within a single workshop?
- **Checkpoint State Transitions:** Are checkpoint state transitions (Queued → In Progress → Complete) strictly sequential, or can checkpoints be skipped or completed out of order?
- **Guided assignment UX:** Should the resolution flow be a modal wizard, an inline panel on the prioritization board, or a dedicated "validation queue" view?
- **Multi-match suggestion:** When multiple work areas match, should the system rank candidates by rule specificity before asking the user to choose?

---

_Source: Product/UX Workshop June 9–10, 2026 (Ian Struthers, Christian Abendschein, Pablo Borgstein, Ryan Vander Plaats)._
