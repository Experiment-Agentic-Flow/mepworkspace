**Note:** Focus is strictly on the Assembly Creation & Management epic.

# **1. Initiative Definition**

### **1a. Overview**

The Assembly Creation & Management epic enables Virtual Design and Construction (VDC) teams and field foremen to efficiently define, organize, and manage fabricated assemblies (spools) directly within the Trimble Connect 3D web viewer. By introducing advanced 3D selection mechanics, full CRUD (Create, Read, Update, Delete) management capabilities, and native bidirectional data synchronization with authoring tools (Revit), this feature eliminates manual data entry and complex workaround scripts, bridging the gap between office engineering and field execution.

### **1b. Problem Statement**

Currently, defining a spool in Connect2Fab requires users to manually click every individual piece of pipe and fitting, a highly cumbersome process. This friction forces VDC teams back into heavy desktop software (Revit) to use native selection tools. Furthermore, because web platform modifications do not natively sync back to the source Revit model, teams must rely on highly time-consuming Dynamo scripts and CSV exports to maintain accurate 2D spool maps. This creates severe administrative bottlenecks and limits field adoption.

### **1c. Goals**

- **Streamline 3D Interaction & Management:** Provide intuitive, rapid mass-selection mechanics (e.g., first/last click) and robust list management in the web viewer.
- **Establish Single Source of Truth:** Enable native bidirectional synchronization of assembly data (including edits and deletions) between the cloud platform and Revit.
- **Eliminate Manual Workarounds:** Remove the necessity for users to rely on CSV exports and Dynamo scripts for data routing.

### **1d. Success Metrics aligned to goals**

- **Time-to-Create:** 50% reduction in average time taken to define and save a new assembly in the web viewer (**Inferred**).
- **Sync Reliability:** 99.9% success rate of bidirectional metadata updates between Connect2Fab and Revit without manual intervention.
- **Feature Adoption:** 60% of active VDC users migrating their spool definition workflow from Revit desktop to the web platform (**Inferred**).

### **1e. Out of Scope**

- **Work Packages:** Any grouping of assemblies or parts into broader Work Packages is explicitly excluded from this epic.
- **Automated Rule-based Spooling:** Auto-segmenting systems based on transport length limits or fitting exclusions is deferred to future phases.
- **Shop Scheduling & Machine Integration:** Direct integrations with cutting machines or advanced shop scheduling logic.

# **2. Users & Usage Context**

### **2a. Personas**


| Name/Role                | Description                                      | Goals                                                | Needs                                                       | Pain points                                         | Behaviors                                      | Environment/constraints                 |
| ------------------------ | ------------------------------------------------ | ---------------------------------------------------- | ----------------------------------------------------------- | --------------------------------------------------- | ---------------------------------------------- | --------------------------------------- |
| **VDC Team Member**      | Prepares models and documentation in the office. | Create accurate spool maps; maintain data integrity. | Bidirectional sync, mass-selection tools, robust filtering. | Complex Dynamo scripting, UI lag with large models. | Heavy use of Revit; acts as the data "anchor". | Desktop office environment.             |
| **Shop Foreman**         | Manages fabrication on the shop floor.           | Track fabrication statuses; group materials.         | Clear 3D visualization, easy status updates.                | Disconnected cut-list software; opaque 3D shading.  | Views spools on screens via ConnectFab.        | Shop floor with monitors/tablets.       |
| **Field Superintendent** | Oversees installation on the job site.           | Install assemblies accurately based on design.       | Mobile-friendly navigation.                                 | Poor jobsite connectivity; cumbersome tablet UI.    | Relies on 2D paper due to digital friction.    | Tablet/Rugged "BIM boxes" in the field. |


### **2b. User Journeys / Workflows**

1. **Entry Point:** VDC or Foreman opens the 3D model in the Trimble web viewer.
2. **Selection:** User navigates to a pipe/duct run and uses "first click, last click" or "hover and tab" to highlight the desired elements for an assembly.
3. **Creation:** User clicks "Create Assembly". The system validates that the selection is not empty.
4. **Definition:** User inputs the Assembly Name and assigns a Domain (Pipe, Duct, Electrical, None).
5. **System Response:** The system assigns the next available color from the ASSEMBLY_COLORS palette, saves the IFabItem, and displays it in the Assembly List.
6. **Management (Loop):** User filters the list to find specific assemblies. User can edit the name/domain, add/remove 3D parts from the assembly, update its status, or delete it entirely.
7. **Synchronization:** The backend automatically syncs the new Assembly GUID, tags, status, membership changes, or deletions back to the source Revit model.

### **2c. High-Level Use Cases (Table Required)**


| Use Case                               | Description                                                                                        | Priority (P0/P1/P2) |
| -------------------------------------- | -------------------------------------------------------------------------------------------------- | ------------------- |
| **Advanced 3D Selection**              | Select elements via "first-click/last-click" or "hover/tab" to rapidly define assembly boundaries. | P0                  |
| **Idempotent Assembly Creation**       | Create, name, and categorize an assembly, automatically assigning a distinct visual color.         | P0                  |
| **Edit Assembly Details & Membership** | Rename an assembly, change its domain, or add/remove 3D elements from an existing assembly.        | P0                  |
| **Delete Assembly**                    | Delete an assembly from the system, dissolving the group.                                          | P0                  |
| **Bidirectional Sync**                 | Sync assembly creation, edits, deletions, and status changes seamlessly back to Revit.             | P0                  |
| **Filter & View Assembly List**        | Filter the assembly list by Domain, Status, or Name to easily manage large projects.               | P1                  |
| **Status Management**                  | Update the fabrication status of an assembly.                                                      | P1                  |
| **Keyboard Navigation**                | Navigate the assembly list and trigger creation/saves via keyboard for accessibility and speed.    | P2                  |


# **3. Requirements w/ supporting material**

### **3a. Functional Requirements**

**Selection & Creation (P0)**

- **REQ-01:** The system shall support connected-routing selection ("first click, last click") to select a run of connected elements.
- **REQ-02:** The system shall support "hover and tab" mechanics to expand selections logically.
- **REQ-03:** The system shall disable the Create/Save button and show an info message when no 3D elements are selected.
- **REQ-04:** The system shall generate an idempotent Assembly entity (IFabItem) with fabItemType: 'assembly', a unique ID, Name, and Domain.
- **REQ-05:** The system shall automatically assign the next unused color from the predefined ASSEMBLY_COLORS palette to a new assembly (falling back to a random color if all are used).

**Management & State (P0 - P2)**

- **REQ-06 (P0):** The system shall allow users to edit the Name and Domain of an existing assembly.
- **REQ-07 (P0):** The system shall allow users to edit the membership of an existing assembly (adding or removing 3D elements using the 3D viewer selection tools).
- **REQ-08 (P0):** The system shall allow users to delete an assembly (triggering showDeleteAction).
- **REQ-09 (P1):** The system shall provide list filtering capabilities (e.g., by Domain, Status, or textual Name search) to manage large lists of assemblies.
- **REQ-10 (P1):** The system shall allow users to update the AssemblyStatusType from the list or detail panel.
- **REQ-11 (P2):** The system shall support full keyboard navigation (Up/Down arrows) and focus management within the Assembly List.

**Synchronization (P0)**

- **REQ-12:** The system shall bidirectionally sync assembly GUIDs, tags, statuses, and membership changes with the source Revit model in the background.
- **REQ-13:** Upon deletion of an assembly in the web platform, the system shall sync this deletion to Revit (dissolving the spool in the authoring model).

### **3b. Non-Functional Requirements**

- **Performance:** The 3D viewer must process and highlight large assemblies (e.g., in 500MB TRB files) without UI thread blocking or severe system lag.
- **Usability:** The mass-selection mechanics in the web interface must rival native desktop authoring software speed to encourage adoption.
- **Observability:** The system must log bidirectional sync payloads and failures to allow VDC teams to troubleshoot API drops.

### **3c. Technical Dependencies (High-Level Only -- Not Restrictive)**

#### **Data Requirements**

- **Key Entities:** IFabItem
- **Major Fields:** fabItemType (literal: 'assembly'), id, name, domain, status, color.
- **Validation:** Duplicate name prevention during creation/editing; empty selection prevention.

#### **Integration Requirements**

- **Systems Involved:** Trimble Connect/ConnectFab Web Platform, Autodesk Revit.
- **Purpose:** Ensure the web-based 3D model and the native engineering model share a single source of truth for spools.
- **Triggers:** Assembly creation, modification of assembly membership, renaming, deletion, or status updates in the web UI.
- **Error Handling:** Requires human review (Need definition on how conflicts are surfaced to the user if Revit rejects a sync payload).

#### **Platform / Infrastructure Constraints (Optional)**

- **State Management:** Must utilize NgRx for UI state management (shared/data-access assembly state, viewer-3d assemblies-tab).

### **3d. Epics (Non-Exhaustive)**


| Epic                                       | Description                                                                                                                            | Goals Supported                                                | Related Use Cases                                                              |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| **1. Advanced 3D Selection Mechanics**     | Overhaul 3D interaction to support rapid, bulk selection of elements (first/last click, hover/tab), replacing piece-by-piece clicking. | Streamline 3D Interaction                                      | Advanced 3D Selection                                                          |
| **2. Assembly CRUD & State Management UI** | Implement full CRUD UI, list filtering, NgRx state, validation, and color assignment for Assemblies.                                   | Streamline 3D Interaction                                      | Idempotent Creation, Edit Details/Membership, Delete, Filter List, Status Mgmt |
| **3. Bidirectional Revit Sync**            | Develop background sync pipeline to push/pull Assembly GUIDs, tags, statuses, and deletions between Connect and Revit.                 | Establish Single Source of Truth, Eliminate Manual Workarounds | Bidirectional Sync                                                             |


### **3e. High-level acceptance criteria**

- A user can successfully select a run of multiple connected pipes and fittings using exactly two clicks (first click, last click) or keyboard tabs.
- Attempting to create an assembly with zero selected elements keeps the "Save" button disabled and displays a clear helper message.
- Upon creation, the new assembly immediately appears in the side-panel list with a unique color applied both in the list and the 3D viewer.
- A user can filter the assembly list by 'Pipe' domain to only view piping spools, significantly reducing list clutter.
- A user can select an existing assembly, use the 3D viewer to highlight an additional pipe segment, and save the updated membership successfully.
- Deleting an assembly removes it from the web list and automatically clears the spool parameters in the synced Revit model.
- When a user updates an assembly's status to "Fabricated" in the web viewer, the corresponding elements in the linked Revit model automatically update their status parameters without the use of Dynamo scripts.

### **3f. Links to prototypes**

- **Functional Prototype:** [Dev FabUI Design MEP Development](https://dev-fabui-design.mepdevelopment.net/login?code=us_e36686c8a3ac4bedaa3ac66fbe81e70e&identity_provider=okta_trimble)

# **4. Delivery Plan**

### **4a. Release Plan / Phasing**

- **Immediate (Next Sprint):** Dev team to begin initial user stories focusing on NgRx state setup, UI scaffolding, list rendering (read/filter), and 3D selection mechanics logic.
- **Q4 2026 (MVP):** Full CRUD UI (Create, Read, Update, Delete), list filtering, advanced 3D selection tools (first/last click), and fundamental Bidirectional Sync with Revit.
- **2027 (Subsequent Versions):** Refinements, Work Package interlinking, and automated rule-based spooling logic.

# **5. Supporting Information**

### **5a. Assumptions**

- Users have access to both Trimble Connect and the appropriate Revit add-ins required to facilitate the bidirectional data sync.
- The ASSEMBLY_COLORS palette contains sufficiently distinct hex codes to avoid visual confusion in complex 3D models.

### **5b. Dependencies**

- **Internal Teams:** 3D Viewer component team (for first/last click API support and highlighting performance).
- **External Systems:** Autodesk Revit API stability for write-back operations and deletion handling.

### **5c. Risks & Mitigations**


| Risk                                                                                                | Probability | Impact | Mitigation                                                                   | Human Review |
| --------------------------------------------------------------------------------------------------- | ----------- | ------ | ---------------------------------------------------------------------------- | ------------ |
| 3D selection mechanics fail on non-standard custom Revit ITMs.                                      | High        | High   | Fallback to standard window-select or multi-click; log un-routable elements. | No           |
| Bidirectional sync overwrites intentional manual data changes made simultaneously in Revit.         | Medium      | High   | Establish "last-write-wins" or clear conflict resolution UI.                 | Yes          |
| Web viewer crashes or lags when applying color highlights to massive assemblies (>500MB TRB files). | Medium      | Medium | Implement lazy rendering or batched graphics updates for the 3D viewer.      | No           |


### **5d. Links to Analytics & Telemetry**

- Event tracking for time-to-create, edit/delete actions, and sync success rates needed prior to MVP launch.

### **5e. Open Questions**

- **Conflict Resolution:** If the web platform and Revit both update an assembly's status while offline/disconnected, which system acts as the ultimate source of truth?
- **Field Modifications:** When a field condition forces an assembly to be broken differently than planned, how should that modification be handled in the software hierarchy without destroying original tracking data?

