# **1. Initiative Definition**

**Related FRDs:** Hold _application_ logic is shared with [`FABRICATION_TRACKING_FRD.md`](FABRICATION_TRACKING_FRD.md) (assembly-level hold, checkpoint behavior). Hold _display_ on the shop kanban is in [`SHOP_FLOOR_INTERFACE_FRD.md`](SHOP_FLOOR_INTERFACE_FRD.md). Work area auto-assignment on Ready transition is in [`WORKSHOP_CONFIGURATION_FRD.md`](WORKSHOP_CONFIGURATION_FRD.md).

### **1a. Overview**

The Work Package Planning & Prioritization feature enables Workshop Superintendents, Production Managers, and Site teams to manage work packages through a structured lifecycle (Draft → Ready for Fabrication → Released to Shop → In Progress → Fabrication Complete), prioritize work by work area, estimate labor hours for capacity guidance, and visualize due dates on a calendar. This transforms work package management from an opaque, unstructured process into a transparent, drag-to-reorder backlog with real-time status tracking driven by shop floor activity.

### **1b. Problem Statement**

Currently, work package prioritization and planning occurs outside the fabrication platform—relying on spreadsheets, verbal communication, and tribal knowledge. Workshop Superintendents lack visibility into what's coming from VDC/Site teams, cannot reorder priorities within their work areas, and have no lightweight capacity indicator. Site teams have no structured handover mechanism to signal that a work package is ready for fabrication. The absence of a calendar view means due date conflicts are discovered reactively rather than proactively planned around.

### **1c. Goals**

- **Structured Lifecycle Management:** Provide a clear, automated status lifecycle from Draft through Fabrication Complete, minimizing manual status updates.
- **Transparent Prioritization:** Enable Workshop Superintendents to view, reorder, and manage work packages by work area in a backlog-style interface.
- **Capacity Guidance:** Allow optional estimated hours per work area per work package so shop managers have a lightweight capacity barometer.
- **Date Visibility:** Provide a calendar view that plots due dates across projects, enabling proactive scheduling and conflict detection.
- **Hold Management:** Support independent on-hold states at WP and assembly levels with clear visual indicators.

### **1d. Success Metrics aligned to goals**

- **Handover Clarity:** 90% of work packages transitioned from Draft to Ready for Fabrication include a due date and complete assembly roster.
- **Prioritization Adoption:** 70% of active Workshop Superintendents use drag-to-reorder within 60 days of launch.
- **Status Accuracy:** 95% of WPs in "In Progress" and "Fabrication Complete" states are auto-triggered by shop floor activity (zero manual intervention).
- **Calendar Usage:** 50% of Production Managers and Site Superintendents access the calendar view at least weekly within 90 days of launch.
- **Hold Visibility:** Mean time to detect an on-hold assembly drops below 4 hours from the time the hold is applied.

### **1e. Out of Scope**

- **Full Capacity Planning / Resource Scheduling:** Detailed capacity allocation, shift planning, and resource leveling are deferred to a future Planner/Scheduler initiative.
- **Gantt Charts:** Timeline-bar visualization of tasks is not included.
- **Automated Scheduling:** Auto-assignment of start dates based on capacity constraints.
- **Labor Tracking:** Actual hours worked vs. estimated hours comparisons.
- **Material Procurement Automation:** Triggering purchase orders or material deliveries from WP status changes.
- **Machine-Level Capacity Calculations:** Mapping WPs to specific machines or workstations.
- **Start Date-Based Sorting:** Sorting or scheduling by fabrication start date (future enhancement).
- **Multiple Simultaneous Calendar Views:** Viewing multiple calendar layouts or calendar comparison views.

---

# **2. Users & Usage Context**

### **2a. Personas**

| Name/Role                        | Description                                                                                       | Goals                                                                                   | Needs                                                                                      | Pain Points                                                                                            | Behaviors                                                                           | Environment/Constraints                                      |
| -------------------------------- | ------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| **Workshop Superintendent (WS)** | Manages fabrication operations in a specific workshop/work area. Primary user for prioritization. | Prioritize work, understand incoming load, estimate capacity.                           | Drag-to-reorder backlog, estimated hours per WP, clear WP status, hold visibility.         | No visibility into upcoming work; priority managed via verbal requests and spreadsheets.               | Reviews backlog daily, releases WPs to shop floor, monitors progress.               | Shop office environment; desktop with occasional tablet use. |
| **Production Manager (ProdM)**   | Oversees planning and throughput across multiple workshops/work areas.                            | Cross-workshop visibility, due date awareness, identify bottlenecks.                    | Calendar view across projects, aggregated capacity indicators, hold alerts.                | Cannot see capacity conflicts across work areas; relies on individual WS reports.                      | Reviews calendar weekly, escalates conflicts, reports on throughput.                | Office environment; desktop primary.                         |
| **Site Superintendent (SS)**     | Creates work packages, sets due dates, controls release timing to fabrication.                    | Define due dates, ensure WPs are complete before handover, track fabrication progress.  | WP creation with due dates, Draft → Ready transition, holistic release, status visibility. | No clear handover point; field needs are communicated informally; no feedback on fabrication progress. | Creates WPs in batches per project phase, monitors fab status for install planning. | Field office or jobsite trailer; tablet and desktop.         |
| **VDC Coordinator (VDC)**        | Creates work packages from 3D model, assigns assemblies, manages engineering handover.            | Prepare complete WPs with all assemblies assigned and routed, hand over to fabrication. | Assembly assignment tools, Draft → Ready transition, routing rule validation.              | Manual assembly-to-WP assignment is tedious; unclear when engineering work is "done enough" for fab.   | Works in bursts during design milestones, coordinates with Site Superintendent.     | Office environment; desktop with 3D viewer.                  |

### **2b. User Journeys / Workflows**

1. **WP Creation & Preparation (VDC/Site):**
   - VDC Coordinator or Site Superintendent creates a WP in Draft status.
   - Assemblies are assigned to the WP. Due date is set.
   - Once complete, user transitions WP from Draft → Ready for Fabrication.

2. **Prioritization & Release (Workshop Superintendent):**
   - WP appears on the prioritization backlog (grouped by work area) once it reaches Ready status.
   - WS reviews incoming WPs, drag-reorders priority, optionally enters estimated hours.
   - When ready to begin, WS releases WP to shop floor (holistic release — all assemblies).

3. **Shop Floor Execution (Automatic):**
   - A worker begins fabrication on an assembly within the WP.
   - System auto-transitions WP status from Released to In Progress.
   - As assemblies complete their final fabrication checkpoint, progress updates.
   - When all assemblies pass their final checkpoint, WP auto-transitions to Fabrication Complete.

4. **Hold Management (Any stage):**
   - Any authorized user places a WP or individual assembly on hold.
   - WP-level hold cascades to all assemblies.
   - Assembly-level hold affects only that unit.
   - Visual indicator (exclamation mark) appears on the WP in all views.

5. **Calendar Planning (Production Manager/Site):**
   - User opens the Calendar view from the main navigation.
   - Due dates for WPs are plotted across month/week/day views.
   - User can edit due dates directly by dragging or clicking.
   - User can add placeholder WPs directly from the calendar.

### **2c. High-Level Use Cases (Table Required)**

| Use Case                          | Description                                                                                                                                           | Priority (P0/P1/P2) |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| **WP Status Lifecycle**           | Manage work packages through Draft → Ready → Released → In Progress → Complete with manual and automatic transitions.                                 | P0                  |
| **Prioritization Backlog View**   | Display work packages grouped by work area; allow drag-to-reorder priority within a work area.                                                        | P0                  |
| **Release to Shop**               | Workshop Superintendent releases a WP holistically (complete unit, no partial releases) to the shop floor queue.                                      | P0                  |
| **On-Hold Management**            | Apply and remove hold status at WP level (cascading) or assembly level (individual) with visual indicators.                                           | P0                  |
| **Automatic Status Transitions**  | Auto-transition WP to In Progress when shop activity begins; auto-transition to Fabrication Complete when all assemblies pass final checkpoint.       | P0                  |
| **Estimated Hours**               | Optional hours input per work area per WP; provides capacity guidance (not enforcement).                                                              | P1                  |
| **Material Group Display**        | Display material groups within each WP in the prioritization view.                                                                                    | P1                  |
| **Filter: Released vs All**       | Toggle to show only released WPs or all WPs (with unreleased visually distinguished in gray).                                                         | P1                  |
| **Calendar View**                 | Google Calendar-like interface (month/week/day) plotting WP due dates; supports editing and placeholder WP creation.                                  | P2                  |
| **Calendar: Edit Due Dates**      | Edit existing WP due dates directly from the calendar via drag or click.                                                                              | P2                  |
| **Calendar: Add Placeholder WPs** | Add new placeholder WPs (without assigned assemblies) from the calendar interface.                                                                    | P2                  |
| **Cross-Project Calendar**        | View WP due dates across multiple projects in a single calendar.                                                                                      | P2                  |
| **Manual Work Package Splitting** | Split a work package into multiple child packages when assemblies are destined for different work areas; maintain link to parent for metric tracking. | P1                  |

---

# **3. Requirements w/ supporting material**

### **3a. Functional Requirements**

**Status Lifecycle (P0)**

- **REQ-01:** The system shall support the following WP statuses: Draft, Ready for Fabrication, Released to Shop, In Progress, and Fabrication Complete.
- **REQ-02:** The system shall allow VDC Coordinators and Site Superintendents to manually transition a WP from Draft to Ready for Fabrication.
- **REQ-03:** Upon transition to Ready for Fabrication, the system shall make the WP visible in the prioritization backlog and trigger auto-assignment of assemblies to work areas via routing rules.
- **REQ-04:** The system shall allow Workshop Superintendents to release a WP from Ready for Fabrication to Released to Shop as a holistic operation (all assemblies released together; no partial releases).
- **REQ-05:** The system shall automatically transition a WP from Released to Shop to In Progress when the first shop floor activity begins on any assembly within the WP.
- **REQ-06:** The system shall automatically transition a WP from In Progress to Fabrication Complete when all assemblies within the WP pass their final fabrication checkpoint.
- **REQ-07:** The status field in the prioritization view shall be read-only (updated exclusively by shop floor activity and system transitions; not editable by users in the prioritization view).

**On-Hold Management (P0)**

> **Hold ownership:** This FRD defines _when and how_ hold is applied (WP-level cascade, assembly-level independence, permissions). [`FABRICATION_TRACKING_FRD.md`](FABRICATION_TRACKING_FRD.md) defines checkpoint behavior while on hold and multi-track display indicators. [`SHOP_FLOOR_INTERFACE_FRD.md`](SHOP_FLOOR_INTERFACE_FRD.md) defines shop kanban hold counts in red.

- **REQ-08:** The system shall support an On-Hold status that is independent of the WP lifecycle stage (can be applied at Draft, Ready, Released, In Progress, or Fabrication Complete).
- **REQ-09:** When On-Hold is applied at the WP level, the hold shall cascade to all assemblies within the WP.
- **REQ-10:** When On-Hold is applied at the assembly level, only that specific assembly shall be affected; the WP remains in its current lifecycle status.
- **REQ-11:** The system shall display a visual indicator (exclamation mark icon) on any WP that has one or more assemblies on hold.
- **REQ-12:** The system shall display "On Hold" text in red in the progress/status column for held items.

**Prioritization View (P0)**

- **REQ-13:** The system shall provide a prioritization view (labeled **"Prioritization"**, not "Planner") within the work package section (not a separate planner section) that displays work packages grouped by work area.
- **REQ-14:** Work packages shall appear in the prioritization view once they leave Draft status (Ready for Fabrication and beyond).
- **REQ-15:** The system shall allow users to drag-to-reorder work packages within a work area to set priority.
- **REQ-16:** The system shall display material groups within each work package in the prioritization view.
- **REQ-17:** The system shall provide a filter toggle to show released WPs only or all WPs (including unreleased).
- **REQ-18:** Unreleased work packages (Ready for Fabrication but not yet Released to Shop) shall be visually distinguished with a gray appearance when shown alongside released items.
- **REQ-18a:** The prioritization (board) tab shall **not** expose a filter icon in the toolbar — filtering shall be available only from the table view or a global filter panel, to avoid user confusion on the prioritization board.

**Estimated Hours & Capacity Guidance (P1)**

- **REQ-19:** The system shall provide an optional estimated hours field on each work package, specified per work area (e.g., "10 hours in copper, 25 hours in carbon steel").
- **REQ-20:** Estimated hours shall serve as capacity guidance only (like story points or t-shirt sizing) with no enforcement or blocking behavior.
- **REQ-21:** Estimated hours for placeholder WPs (those without assigned assemblies) shall be excluded from capacity calculations/summaries.
- **REQ-22:** The system shall display aggregated estimated hours per work area to provide a capacity barometer.

**Calendar View (P2)**

- **REQ-23:** The system shall provide a calendar view as a separate navigation item on the main menu (not embedded within the prioritization view).
- **REQ-24:** The calendar shall support month, week, and day view modes (Google Calendar-like interface).
- **REQ-25:** The calendar shall plot WP due dates as the primary date indicator, with optional display of fabrication start dates and VDC due dates.
- **REQ-26:** Each WP shall be displayed as a single entity on the calendar regardless of how many material types it contains.
- **REQ-27:** The system shall allow users to edit existing WP due dates directly from the calendar (via drag or click interaction).
- **REQ-28:** The system shall allow users to add new placeholder WPs directly from the calendar interface.
- **REQ-29:** The calendar shall support viewing WPs across multiple projects simultaneously.

**Manual Work Package Splitting (P1)**

- **REQ-30:** The system shall allow users to manually split a work package when it contains assemblies destined for different work areas, accessible from the prioritization board (context menu or equivalent action on unassigned WPs).
- **REQ-31:** Splitting shall create two or more child work packages, each inheriting a subset of assemblies grouped by target work area (or user-selected grouping).
- **REQ-32:** Child work packages shall retain a `splitFromId` (or equivalent) link to the original parent work package for metric tracking and audit purposes.
- **REQ-33:** Split work packages shall be visually distinguished on the prioritization board (e.g., split badge) and highlight sibling packages from the same split operation.
- **REQ-34:** Splitting shall only be permitted when the work package is unassigned (not yet placed in a work area column) and has not already been split.
- **REQ-35:** Merging split siblings back into a single work package shall be supported when all siblings remain unassigned.
- **REQ-36:** Aggregated metrics (estimated hours, assembly counts, progress) for the original overarching work package shall remain queryable via the parent/split relationship for reporting purposes.

### **3b. Non-Functional Requirements**

- **Performance:** The prioritization view shall load and render up to 200 work packages per work area within 2 seconds. Drag-to-reorder interactions shall have less than 100ms visual feedback latency.
- **Usability:** Status transitions shall require no more than 2 clicks. The prioritization backlog shall be immediately understandable without training (familiar Kanban/backlog metaphor).
- **Reliability:** Automatic status transitions (In Progress, Fabrication Complete) shall process within 5 seconds of the triggering shop floor event with 99.9% reliability.
- **Scalability:** The calendar view shall support rendering up to 500 WPs across 20 projects without degradation.
- **Accessibility:** All interactive elements (drag handles, status indicators, calendar controls) shall be keyboard-navigable and screen-reader compatible.

### **3c. Technical Dependencies (High-Level Only — Not Restrictive)**

#### **Data Requirements**

- **Key Entities:** WorkPackage, Assembly, WorkArea, EstimatedHours
- **Major Fields:** WP status (enum: Draft, ReadyForFabrication, ReleasedToShop, InProgress, FabricationComplete), WP priority (ordinal per work area), due date, on-hold flag, estimated hours (per work area), material groups.
- **Validation:** WP cannot transition to Ready for Fabrication without a due date and at least one assigned assembly. WP cannot be partially released.

#### **Integration Requirements**

- **Systems Involved:** Corsa Fabrication Platform (backend API), Shop Floor Activity Tracking (event source for automatic transitions), Routing Rules Engine (for auto-assignment to work areas).
- **Purpose:** Ensure WP status reflects real-time shop floor activity and that prioritization changes propagate to downstream systems.
- **Triggers:** Manual status transitions (Draft → Ready, Ready → Released), shop floor events (assembly started, assembly completed), hold/unhold actions.
- **Error Handling:** If automatic status transition fails, system shall retry 3 times with exponential backoff, then flag for manual review.

#### **Platform / Infrastructure Constraints (Optional)**

- **State Management:** NgRx for WP state management (work-packages/data-access).
- **Real-Time Updates:** WebSocket or polling mechanism for shop floor event propagation to the prioritization view.
- **Calendar Library:** Third-party calendar component (evaluation needed — candidates include FullCalendar, Angular Calendar).

### **3d. Epics (Non-Exhaustive)**

| Epic                                       | Description                                                                                                                                           | Goals Supported                 | Related Use Cases                                                                              |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- | ---------------------------------------------------------------------------------------------- |
| **1. Work Package Status Lifecycle**       | Implement Draft → Ready → Released → In Progress → Complete status management with manual and automated transitions, including routing rule triggers. | Structured Lifecycle Management | WP Status Lifecycle, Automatic Status Transitions, Release to Shop                             |
| **2. Prioritization View**                 | Build backlog view grouped by work area with drag-to-reorder, material group display, filter toggle, and visual distinction for unreleased items.     | Transparent Prioritization      | Prioritization Backlog View, Material Group Display, Filter: Released vs All                   |
| **3. Estimated Hours & Capacity Guidance** | Implement optional estimated hours per WP per work area with aggregated capacity indicators.                                                          | Capacity Guidance               | Estimated Hours                                                                                |
| **4. Calendar View**                       | Build a calendar navigation item with month/week/day views, WP due date plotting, direct editing, and placeholder WP creation.                        | Date Visibility                 | Calendar View, Calendar: Edit Due Dates, Calendar: Add Placeholder WPs, Cross-Project Calendar |
| **5. On-Hold Management**                  | Implement independent hold status at WP and assembly levels with cascade logic and visual indicators.                                                 | Hold Management                 | On-Hold Management                                                                             |
| **6. Manual Work Package Splitting**       | Split/merge WPs on the prioritization board when assemblies route to different work areas; parent-child linking for metric tracking.                  | Transparent Prioritization      | Manual Work Package Splitting                                                                  |

### **3e. High-level acceptance criteria**

- A VDC Coordinator can create a WP in Draft, assign assemblies and a due date, and transition it to Ready for Fabrication in under 5 clicks.
- Upon transitioning to Ready for Fabrication, the WP immediately appears in the Workshop Superintendent's prioritization backlog under the correct work area.
- A Workshop Superintendent can drag a WP to change its priority position within a work area, and the new order persists across sessions.
- Releasing a WP to shop releases all assemblies holistically — partial release is not possible.
- When a shop floor worker starts fabrication on the first assembly in a Released WP, the WP status automatically changes to In Progress without any user intervention.
- When the last assembly in a WP passes its final fabrication checkpoint, the WP status automatically changes to Fabrication Complete.
- Placing a WP on hold displays an exclamation mark indicator on the WP card and "On Hold" in red in the status column; all contained assemblies inherit the hold.
- Placing a single assembly on hold shows the exclamation mark on the parent WP but does not hold sibling assemblies.
- The calendar view displays WP due dates across multiple projects in month, week, and day modes.
- A Production Manager can drag a WP due date on the calendar to reschedule it, and the change propagates to the WP detail.
- A Workshop Superintendent can split an unassigned work package into two child packages from the prioritization board; both children display a split badge and remain linkable to the parent for reporting.
- Split siblings can be merged back into a single work package when all remain unassigned.
- The prioritization tab is labeled "Prioritization" and does not show a filter icon in the board toolbar.

---

# **4. Delivery Plan**

### **4a. Release Plan / Phasing**

- **Phase 1 — MVP (Target: Q3 2026):**
  - Epic 1: Work Package Status Lifecycle (Draft → Ready → Released → In Progress → Complete)
  - Epic 2: Prioritization View (backlog by work area, drag-to-reorder, status display)
  - Epic 5: On-Hold Management (WP-level and assembly-level holds, visual indicators)

- **Phase 2 — Enhanced Planning (Target: Q4 2026):**
  - Epic 3: Estimated Hours & Capacity Guidance (optional hours input, aggregated capacity barometer)
  - Epic 2 enhancements: Material group display, filter toggle, gray distinction for unreleased items, "Prioritization" labeling, hide board filter icon
  - Epic 6: Manual Work Package Splitting (split/merge on board, parent-child linking)

- **Phase 3 — Calendar (Target: Q1 2027 or late Q4 2026 if resources allow):**
  - Epic 4: Calendar View (month/week/day, due date plotting, direct editing, placeholder WPs)
  - Calendar is estimated at ~1 sprint of effort; phasing depends on team capacity

- **Future (Beyond V1):**
  - Full Planner/Scheduler as a separate interface
  - AI-predicted estimated hours from historical data
  - Start date-based sorting
  - Shipping dates, material deliveries, and project milestones on calendar

---

# **5. Supporting Information**

### **5a. Assumptions**

- Work areas are predefined in the system and assemblies can be auto-assigned via existing routing rules.
- Shop floor activity tracking (assembly start/completion events) is available as an event source for automatic status transitions.
- The existing work package data model can be extended to support the new status enum and estimated hours fields.
- Users have appropriate role-based permissions (VDC/Site can transition Draft → Ready; WS can Release to Shop; hold permissions are role-based).

### **5b. Dependencies**

- **Internal Teams:** Shop Floor module (for activity event propagation), Routing Rules Engine (for auto-assignment on Ready transition), Work Areas management.
- **External Systems:** Corsa backend API must support the new status enum, priority ordering persistence, and estimated hours storage.
- **Data:** Routing rules must be configured per project before the auto-assignment feature functions correctly.

### **5c. Risks & Mitigations**

| Risk                                                                                                    | Probability | Impact | Mitigation                                                                                                               | Human Review |
| ------------------------------------------------------------------------------------------------------- | ----------- | ------ | ------------------------------------------------------------------------------------------------------------------------ | ------------ |
| Shop floor events arrive out of order or are delayed, causing incorrect automatic status transitions.   | Medium      | High   | Implement event ordering/deduplication logic; allow manual status correction as fallback.                                | Yes          |
| Users resist the holistic release model and demand partial releases for urgent assemblies.              | Medium      | Medium | Document the design rationale (complete units ensure quality); gather feedback post-MVP for potential future relaxation. | No           |
| Calendar library performance degrades with 500+ WPs across many projects.                               | Low         | Medium | Implement virtual rendering and date-range windowing; lazy-load WPs as calendar view pans.                               | No           |
| Status terminology confusion (e.g., "Ready for Fabrication" vs "Released to Shop" distinction unclear). | Medium      | Low    | Conduct naming workshop with end users; A/B test terminology in prototype; finalize naming before development.           | Yes          |
| Estimated hours are used as commitments rather than guidance, creating pressure on shop floor.          | Low         | Medium | Clearly label as "estimate" in UI; no enforcement or reporting against estimated vs. actual; training documentation.     | No           |

### **5d. Links to Analytics & Telemetry**

- Event tracking for: status transitions (who, when, from-to), priority reorder actions, estimated hours entry, calendar interactions (view mode, date edits, placeholder WP creation), hold/unhold events.
- Dashboard metrics: Average time in each status, WPs completed per week per work area, accuracy of estimated hours vs. eventual cycle time (future).

### **5e. Open Questions**

- **Status Terminology:** What is the exact display name for "Ready for Fabrication"? Options discussed: "Ready for Fab", "Queued", "Pending Release". Needs user validation.
- **Auto-Assignment Routing:** If routing rules are incomplete (no rule matches an assembly), does the WP still transition to Ready, or is the user blocked? Proposed: Transition proceeds, unrouted assemblies flagged for manual assignment.
- **Hold Permissions:** Which roles can place a WP on hold? Can a shop floor worker hold an individual assembly, or only supervisors?
- **Calendar Scope:** Should the calendar default to a single project or all projects? Should it respect project-level filters from the main navigation?
- **Estimated Hours Aggregation:** Should the prioritization view show a total hours column per work area (sum of all WPs) or only per-WP values?
- **Split metric rollup:** When a WP is split, should parent-level dashboards show combined progress across all children, or only per-child metrics?
- **Split count:** Should users choose how many child packages to create, or is split always by work-area grouping?
