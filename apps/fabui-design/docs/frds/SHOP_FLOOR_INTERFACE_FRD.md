**Note:** Focus is strictly on the Shop Floor Interface ("Corsa Shop") epic.

# **1. Initiative Definition**

### **1a. Overview**

The Shop Floor Interface ("Corsa Shop") is a distinct application experience within the Corsa fabrication platform, purpose-built for fabrication workers on the shop floor. It provides a focused, minimal-click path from device login to the assembly focus view — the screen where workers spend the majority of their day consuming spool/assembly information and BOM data. The interface includes a lightweight Kanban board for workshop superintendents to manage queues and a persistent filter system so workers can instantly return to their relevant work context across shifts and sessions.

### **1b. Problem Statement**

Today, fabrication workers must navigate a full office-oriented interface designed for VDC engineers and production managers. This creates several friction points:

- **Authentication friction:** MFA requirements on shared shop floor devices force workers to re-authenticate frequently, especially across shift changes (day/night) or when multiple workers share a station. This is the primary barrier to adoption on the shop floor.
- **Navigation overhead:** Workers need only the assembly focus view and BOM data, yet they must navigate through project-level pages, work package lists, and spool maps designed for office workflows.
- **Context loss:** Filter preferences and work context are not persisted, requiring workers to reconfigure their view every session.
- **Role mismatch:** The current interface conflates office oversight tasks (procurement export, spool map color-coding) with hands-on fabrication tasks (assembly viewing, completion tracking), creating cognitive overload for shop floor users.

### **1c. Goals**

- **Minimize login-to-work time:** Provide a sub-30-second path from device wake-up to the assembly focus view for returning workers.
- **Eliminate context reconfiguration:** Persist filter preferences (workshop, work area, department, checkpoint) per user so workers resume exactly where they left off.
- **Separate concerns by role:** Deliver a distinct "shop mode" interface that surfaces only fabrication-relevant information, while the office interface retains full oversight capabilities.
- **Enable shift-based work continuity:** Support user switching on shared devices without requiring full re-authentication.

### **1d. Success Metrics aligned to goals**

- **Login-to-focus time:** < 30 seconds for returning workers on pre-authenticated devices (**Measurable**).
- **User switching time:** < 10 seconds to switch between worker identities on a shared device (**Measurable**).
- **Filter persistence rate:** 100% of user filter preferences restored on next login without manual reconfiguration (**Measurable**).
- **Shop mode adoption:** 70% of shop floor workers using the shop interface as their primary entry point within 90 days of launch (**Inferred**).
- **Completion accuracy:** 100% of assembly completions occur from within the focus view (no accidental completions from the board) (**Enforceable by design**).

### **1e. Out of Scope**

- **Full time tracking / timesheets:** "In Progress" is a status indicator, not a time-capture mechanism. No start/pause/restart/stop buttons in MVP.
- **Cross-work-package navigation:** Assembly prev/next navigation is scoped to a single work package. No cross-WP traversal from the assembly view.
- **Complex user permission system:** MVP uses tag-based worker identification, not a full RBAC system.
- **Automated user assignment:** Workers manually select their name when starting work. No auto-assignment logic.
- **Issue management / non-BIM workflows:** No defect tracking, RFI management, or non-model-based workflows.
- **Trimble Connect document access integration:** No direct document viewing or linking from the shop interface in MVP.
- **Complex onboarding wizard:** Landing page starts empty; no multi-step setup flow.
- **Start/pause/restart/stop buttons:** No time-entry controls in MVP.

# **2. Users & Usage Context**

### **2a. Personas**

| Name/Role | Description | Goals | Needs | Pain points | Behaviors | Environment/constraints |
| --- | --- | --- | --- | --- | --- | --- |
| **Shop Worker (SW)** | Fabrication worker on the shop floor who consumes assembly/spool information and BOM data to build physical assemblies. | Get to the assembly focus view fast; complete assemblies; see what's queued next. | Minimal login friction; persistent filters; prev/next assembly navigation; clear BOM data; no extraneous UI. | MFA friction on shared devices; context loss across shifts; office-oriented interface clutter; no quick way to see "what's next." | Goes straight to focus view; rarely uses board; works through assemblies sequentially within a work package; shares devices with other shift workers. | Large monitors with micro PCs; keyboard + mouse primary; tablet secondary; large TVs on shop floor; shared devices across shifts. |
| **Workshop Superintendent (WS)** | Manages the fabrication workshop; oversees queue status, worker progress, and workflow across work areas. | Track queue depth and progress; see what's in progress and what's done; identify bottlenecks. | Kanban board with Queue/In Progress/Done; WP tiles with counts; ability to expand tiles to see assemblies; completed item filtering. | No consolidated view of shop floor status; must ask workers or check multiple systems; completed work hard to audit. | Uses the Kanban board as primary view; drills into WP tiles when needed; toggles completed items by time range; rarely enters focus view directly. | Office adjacent to shop floor; large monitor; may use tablet for floor walks. |
| **Production Manager (ProdM)** | Oversees production across workshops; may view shop floor status for planning and reporting. | Monitor overall fabrication progress; identify delays; coordinate with office team. | Read-only visibility into shop floor status; ability to toggle between office and shop views. | Shop floor visibility requires walking the floor or calling superintendents; no digital overview. | Primarily uses office interface; occasionally switches to shop view for status checks; does not interact with individual assemblies. | Desktop office environment; dual monitors. |

### **2b. User Journeys / Workflows**

1. **Shop Worker — Returning to Work (Primary Flow):**
   - Device is already authenticated (persistent session).
   - Worker selects their name from the user-switching list (no re-login).
   - Landing page loads with previously saved filter preferences (workshop, work area, department, checkpoint).
   - Worker clicks into a work package or assembly to enter the focus view.
   - Worker consumes 3D model + BOM data, completes the assembly from within the focus view.
   - Worker uses Prev/Next buttons to navigate to the next assembly within the same work package.

2. **Shop Worker — First Use:**
   - Device is authenticated for the first time (full login with MFA).
   - Worker selects their name from the user-switching list.
   - Landing page loads empty (no filters configured).
   - Worker selects filters across the top of the page: workshop, work area, department, checkpoint/tags, or uses general search.
   - Filters are saved and persisted for future sessions.
   - Worker navigates to a work package and enters the focus view.

3. **Workshop Superintendent — Queue Management:**
   - Superintendent opens the shop floor interface (or switches from office mode via sidebar toggle).
   - Kanban board displays per work area and checkpoint with Queue / In Progress / Done columns.
   - WP tiles show numerical counts (queued, in-progress, completed).
   - Superintendent clicks a WP tile to expand and see individual assemblies.
   - Superintendent reviews "On Hold" items (displayed in red in the progress column).
   - Superintendent toggles completed items visibility (today, this week, last 14 days).

4. **Production Manager — Status Check:**
   - Production Manager toggles to "shop view" from the office interface sidebar.
   - Reviews Kanban board for overall queue status.
   - Toggles back to office mode for detailed planning.

### **2c. High-Level Use Cases (Table Required)**

| Use Case | Description | Priority (P0/P1/P2) |
| --- | --- | --- |
| **Device Authentication & Session Persistence** | Authenticate a shared shop floor device once; maintain persistent session across shifts. | P0 |
| **User Switching** | After device authentication, allow workers to switch identity by selecting their name from a list without re-login. | P0 |
| **Filter Selection & Persistence** | Select and persist filter preferences (workshop, work area, department, checkpoint, search) per user. | P0 |
| **Focus View Entry** | Click a WP or assembly from the board/landing page to enter the assembly focus view (3D model + BOM). | P0 |
| **Assembly Completion from Focus View** | Complete an assembly exclusively from within the focus view (no complete button on the board). | P0 |
| **Prev/Next Assembly Navigation** | Navigate between assemblies within a work package using Prev/Next buttons. | P0 |
| **Kanban Board Display** | Display a mini Kanban board per work area/checkpoint with Queue, In Progress, Done columns. | P1 |
| **WP Tile Counts & Expansion** | Show work package tiles with numerical counts; click to expand and see individual assemblies. | P1 |
| **Office/Shop Interface Toggle** | Switch between office mode and shop mode via distinct sidebar icons. | P1 |
| **Tag-Based Worker Identification** | Identify workers via tags at the WP level; manual name selection when starting an assembly. | P1 |
| **Completed Items Toggle** | Show/hide completed items in the Done column; filter by time range (today, this week, last 14 days). | P2 |
| **Auto-Queue to Next Checkpoint** | When an item completes in one work area, automatically queue it for the next checkpoint. | P2 |
| **Contextual Header** | Display work package name and job name in the focus view header. | P2 |
| **Assembly Tags in Spool Map** | Display assembly tags/labels in the spool map view. | P2 |

# **3. Requirements w/ supporting material**

### **3a. Functional Requirements**

**Authentication & Session Management (P0)**

- **REQ-01:** The system shall support device-level authentication where a shared shop floor device is authenticated once and maintains a persistent session across user switches and shift changes.
- **REQ-02:** The system shall provide a user-switching mechanism that allows workers to select their name from a list of known users without requiring re-authentication (no MFA prompt on switch).
- **REQ-03:** The system shall persist the authenticated device session until explicitly logged out or until a configurable session timeout expires.
- **REQ-04:** The system shall support PIN-based login as an alternative lightweight authentication method (decision pending — see Open Questions).

**Landing Page & Filter Preferences (P0)**

- **REQ-05:** The system shall display an empty landing page on first use (no complex setup wizard or pre-loaded data).
- **REQ-06:** The system shall provide filter controls across the top of the landing page for: Workshop, Work Area, Department, Checkpoint/Tags, and general search.
- **REQ-07:** The system shall support multi-select and optional filter values (filters are not forced strict selections).
- **REQ-08:** The system shall persist filter preferences per user and restore them automatically on next login or user switch.
- **REQ-09:** The system shall allow workers covering multiple machines/departments to see all relevant work by selecting multiple filter values simultaneously.

**Kanban Board — Worker Queue (P1)**

- **REQ-10:** The system shall display a mini Kanban board per work area and checkpoint with three columns: **Queue** (backlog), **In Progress**, and **Done** (completed).
- **REQ-11:** The system shall display work packages as tiles within each Kanban column, showing numerical counts of queued, in-progress, and completed items (not listing all assembly details by default).
- **REQ-12:** The system shall allow users to click on a WP tile to expand it and view the individual assemblies/spools contained within.
- **REQ-13:** The system shall provide a toggle to show/hide completed items in the Done column, with time-based filtering options (today, this week, last 14 days).
- **REQ-14:** The system shall automatically queue a work item for the next checkpoint when it completes in the current work area.
- **REQ-15:** The system shall display "On Hold" status items in **red** in the progress column of the Kanban board.
- **REQ-16:** The system shall NOT provide completion, start, pause, restart, or stop buttons on the Kanban board — "In Progress" is a status indicator only.

**Focus View Entry & Navigation (P0)**

- **REQ-17:** The system shall allow users to click a work package or individual assembly from the board or landing page to enter the **assembly focus view** (3D model + BOM + assembly details).
- **REQ-18:** The system shall enforce that assembly completion can **only** occur from within the focus view (no complete button on the board or queue).
- **REQ-19:** The system shall provide **Prev/Next buttons** to navigate between assemblies within a single work package.
- **REQ-20:** The system shall scope Prev/Next navigation to assemblies within the current work package only — no cross-work-package navigation from the assembly view.
- **REQ-21:** The system shall display a contextual header in the focus view showing the work package name and job name.
- **REQ-22:** The system shall display assembly tags/labels in the spool map view within the focus view.
- **REQ-23:** The system shall show which other fabricators are currently working on assemblies in the same work package.

**Worker Identification & Assignment (P1)**

- **REQ-24:** The system shall support tag-based worker identification at the work package level.
- **REQ-25:** The system shall allow a worker to manually select their name when starting work on an assembly.
- **REQ-26:** The system shall NOT implement automated user assignment in MVP — all assignment is manual via tag selection.

**Office/Shop Interface Toggle (P1)**

- **REQ-27:** The system shall provide distinct sidebar navigation icons differentiating office mode (office icon) and shop mode (factory/workshop icon).
- **REQ-28:** The system shall provide a toggle or menu option to "Switch to fabricator mode" / "Switch to office mode."
- **REQ-29:** The office interface shall retain full capabilities: WP overview, spool maps with color-coded assemblies, procurement export.
- **REQ-30:** The shop interface shall display the focused Kanban board + assembly focus view, without office-specific features.

**Hardware & Input Compatibility (P0)**

- **REQ-31:** The system shall be optimized for keyboard and mouse input as the primary interaction method on large monitors with micro PCs.
- **REQ-32:** The system shall provide secondary compatibility with tablet input and touch interactions.
- **REQ-33:** The interface shall function as a "mobile console" experience — focused, minimal chrome, optimized for task completion rather than exploration.

### **3b. Non-Functional Requirements**

- **Performance:** The landing page with persisted filters shall load and display relevant work packages in under 3 seconds on a standard shop floor device. Prev/Next assembly navigation shall feel instantaneous (< 500ms transition).
- **Usability:** The interface shall require no more than 3 clicks/taps from user switch to the assembly focus view. All primary actions shall be reachable without scrolling on a 1080p display.
- **Reliability:** Filter persistence shall survive browser restarts, device reboots, and session recovery without data loss.
- **Accessibility:** All interactive elements shall be keyboard-navigable. Focus view controls (Prev/Next, complete) shall support keyboard shortcuts.
- **Responsiveness:** The interface shall adapt to large desktop monitors (primary), tablets (secondary), and large-screen TVs (display-only). The layout shall not break on viewports from 768px to 3840px wide.

### **3c. Technical Dependencies (High-Level Only — Not Restrictive)**

#### **Data Requirements**

- **Key Entities:** Work Package, Assembly (IFabItem), User/Worker, Workshop, Work Area, Department, Checkpoint/Tag, Filter Preference.
- **Major Fields:** Worker identity (name, tag), filter selections (workshop, work area, department, checkpoint), assembly status (Queue, In Progress, Done, On Hold), WP counts (queued, in-progress, completed).
- **Validation:** User switch must validate the selected worker exists in the system. Filter persistence must handle stale references (e.g., deleted workshop) gracefully.

#### **Integration Requirements**

- **Systems Involved:** Corsa API (work packages, assemblies, checkpoints), EMS v4 (device subscriptions — pending decision), authentication provider (Trimble Identity / Okta).
- **Purpose:** Provide real-time work package and assembly data to the shop floor interface; manage device-level authentication and user switching.
- **Triggers:** User switch, filter change, assembly status update, assembly completion, checkpoint transition.
- **Error Handling:** Authentication failures shall display a clear error with retry option. API failures shall show a non-blocking notification without losing current work context.

#### **Platform / Infrastructure Constraints (Optional)**

- **State Management:** Must utilize NgRx for shared state (filter preferences, Kanban board data, active user). Angular signals for local component state (panel open/close, navigation position).
- **Authentication:** Decision pending on device-subscription model (EMS v4) vs. named-user licenses vs. PIN-based login. Architecture must support swapping authentication strategy without UI refactoring.

### **3d. Epics (Non-Exhaustive)**

| Epic | Description | Goals Supported | Related Use Cases |
| --- | --- | --- | --- |
| **1. Shop Floor Authentication & User Switching** | Device-level authentication, persistent sessions, user-switching mechanism (select name from list), PIN-based login exploration. | Minimize login-to-work time, Enable shift-based work continuity | Device Authentication & Session Persistence, User Switching |
| **2. Landing Page & Filter Preferences** | Empty-state landing page, top-of-page filter controls (workshop, work area, department, checkpoint, search), multi-select filters, per-user persistence. | Eliminate context reconfiguration | Filter Selection & Persistence |
| **3. Kanban Board (Worker Queue)** | Mini Kanban board per work area/checkpoint with Queue/In Progress/Done columns, WP tiles with counts, expand to assemblies, completed items toggle, auto-queue to next checkpoint, On Hold in red. | Separate concerns by role | Kanban Board Display, WP Tile Counts & Expansion, Completed Items Toggle, Auto-Queue to Next Checkpoint |
| **4. Focus View Entry & Navigation** | Click-to-focus from board/landing page, Prev/Next assembly navigation within WP, contextual header (WP name, job name), assembly tags in spool map, completion only from focus view. | Minimize login-to-work time | Focus View Entry, Assembly Completion from Focus View, Prev/Next Assembly Navigation, Contextual Header, Assembly Tags in Spool Map |
| **5. Office/Shop Interface Toggle** | Distinct sidebar navigation icons per mode, toggle/menu for mode switching, role-appropriate view scoping (office = full features, shop = focused Kanban + focus view). | Separate concerns by role | Office/Shop Interface Toggle |

### **3e. High-level acceptance criteria**

- A returning worker on a pre-authenticated device can switch user identity and reach the assembly focus view in under 30 seconds and no more than 3 clicks.
- A first-time user sees an empty landing page and can configure filters (workshop, work area, department, checkpoint) that are automatically restored on their next login.
- The Kanban board displays Queue, In Progress, and Done columns with WP tiles showing accurate numerical counts, and clicking a tile expands to show individual assemblies.
- Attempting to complete an assembly from the Kanban board is not possible — the complete action is only available within the assembly focus view.
- On Hold items are visually distinguished with red styling in the Kanban board's progress column.
- Prev/Next buttons navigate between assemblies within the current work package only; at the first/last assembly, the corresponding button is disabled.
- When an assembly completes at one checkpoint, it automatically appears in the Queue column of the next checkpoint's Kanban board.
- The sidebar provides distinct icons for office mode and shop mode, and toggling between them switches the interface without losing context.
- The interface is fully functional with keyboard and mouse on a 1080p monitor, and remains usable on tablet-sized viewports.

### **3f. Links to prototypes**

- **Functional Prototype:** [Dev FabUI Design MEP Development](https://dev-fabui-design.mepdevelopment.net/login?code=us_e36686c8a3ac4bedaa3ac66fbe81e70e&identity_provider=okta_trimble)

# **4. Delivery Plan**

### **4a. Release Plan / Phasing**

- **Phase 1 — Auth & Foundation (Q3 2026):** Device authentication strategy finalized (pending Ryan + Kaisen input), user-switching mechanism, empty landing page with filter controls, filter persistence infrastructure.
- **Phase 2 — Focus View & Navigation (Q3–Q4 2026):** Focus view entry from landing page, Prev/Next assembly navigation, contextual header, completion from focus view only, assembly tags in spool map.
- **Phase 3 — Kanban Board (Q4 2026):** Kanban board with Queue/In Progress/Done columns, WP tiles with counts, expand-to-assemblies, On Hold in red, completed items toggle.
- **Phase 4 — Mode Toggle & Polish (Q4 2026 / Q1 2027):** Office/Shop interface toggle, distinct sidebar icons, tag-based worker identification, auto-queue to next checkpoint, tablet compatibility refinements.

# **5. Supporting Information**

### **5a. Assumptions**

- Shared shop floor devices (micro PCs with large monitors) are the primary hardware. Keyboard and mouse are available at every station.
- The Corsa API already exposes work package and assembly data in a format consumable by the shop floor interface (or can be extended to do so).
- Workers have a known identity in the system (name + tag) even if they don't have individual Trimble ID accounts.
- Device-level authentication (one login per device) is technically feasible with the chosen auth provider.

### **5b. Dependencies**

- **Internal Teams:** Authentication/Identity team (Ryan Vander Plaats) for device subscription model decision; Kaisen for technical auth implementation feasibility.
- **External Systems:** EMS v4 API for device-specific subscriptions (if that model is chosen); Trimble Identity / Okta for authentication provider support.
- **Existing Features:** Assembly focus view and BOM rendering must be functional before shop floor interface can surface them. Work package and checkpoint data must be available from the Corsa API.

### **5c. Risks & Mitigations**

| Risk | Probability | Impact | Mitigation | Human Review |
| --- | --- | --- | --- | --- |
| Authentication model decision (device vs. named-user vs. PIN) delays development. | High | High | Begin UI development with an abstracted auth interface; swap implementation when decision is made. | Yes |
| Device-specific subscription model (EMS v4) is not technically feasible or not supported by licensing. | Medium | High | Fall back to named-user licenses with streamlined re-login flow; explore shared email approach as interim. | Yes |
| Filter persistence fails on browser/device restarts (storage limitations on shared devices). | Medium | Medium | Use server-side persistence (API-backed) in addition to localStorage; fall back gracefully to empty state. | No |
| Workers resist switching from paper-based or existing digital workflows. | Medium | Medium | Ensure < 30-second login-to-work time; involve shop floor workers in usability testing during Phase 1. | No |
| Kanban board performance degrades with large numbers of work packages or assemblies per checkpoint. | Low | Medium | Implement virtual scrolling for tile lists; paginate assembly expansion; lazy-load completed items. | No |

### **5d. Links to Analytics & Telemetry**

- Event tracking for login-to-focus time, user switch frequency, filter restoration success rate, assembly completion source (verify focus-view-only), and Prev/Next navigation usage needed prior to MVP launch.

### **5e. Open Questions**

- **Authentication model:** Device-specific subscriptions (EMS v4), named-user licenses, shared email, or PIN-based login? Needs input from Ryan (business model) and Kaisen (technical feasibility). — **Decision PENDING.**
- **User identity source:** Where does the list of worker names come from for user switching? Is it project-scoped, workshop-scoped, or organization-wide?
- **Checkpoint topology:** How are checkpoint sequences defined? Is the "next checkpoint" relationship configured per project, per workshop, or globally?
- **Completed items retention:** How long should completed items remain visible in the Done column before being archived? Is the 14-day max filter sufficient?
- **Offline support:** Should the shop floor interface support any offline capability (e.g., viewing previously loaded assemblies when network is down)?
- **Large TV display mode:** Should there be a dedicated "display mode" for large TVs showing the Kanban board without interactive controls?

---

**Source:** Product/UX Workshop June 9–10, 2026 (Ian Struthers, Christian Abendschein, Pablo Borgstein, Ryan Vander Plaats).
