# Assembly Creation & Management User Stories

**Generated From:** `workflow-extractions/ASSEMBLY_CREATION_AND_MANAGEMENT_WORKFLOW_EXTRACTION.md`  
**Date:** 2026-03-25  
**Total Scenarios:** 52  
**User Stories:** 16

> **Output Location:** `apps/fabui-design/docs/workflow-extractions/ASSEMBLY_CREATION_AND_MANAGEMENT_USER_STORIES.md`

---

## FRD Context

**Feature:** Assembly Creation & Management  
**FRD:** `docs/frds/ASSEMBLY_CREATION_AND_MANAGEMENT_FRD.md`  
**Problem:** Defining a spool in Connect2Fab requires manually clicking every individual piece of pipe and fitting, forcing VDC teams back into Revit and relying on time-consuming Dynamo scripts and CSV exports to maintain accurate spool maps.

**Goals:**
- Streamline 3D Interaction & Management: Provide intuitive, rapid mass-selection mechanics and robust list management in the web viewer
- Establish Single Source of Truth: Enable native bidirectional synchronization of Assembly data between the cloud platform and Revit
- Eliminate Manual Workarounds: Remove the necessity for Dynamo scripts and CSV exports for data routing

**Success Metrics:**
- Time-to-Create: 50% reduction in average time to define and save a new Assembly
- Sync Reliability: 99.9% success rate of bidirectional metadata updates between Corsa and Revit
- Feature Adoption: 60% of active VDC users migrating spool definition workflow from Revit to the web platform

**Out of Scope:**
- Work Packages: Grouping of Assemblies into broader Work Packages
- Automated rule-based spooling: Auto-segmenting based on transport length limits or fitting exclusions
- Shop scheduling & machine integration: CNC export, cutting machine integrations

---

## Table of Contents

1. [Epic 1: Advanced 3D Selection Mechanics](#epic-1-advanced-3d-selection-mechanics)
2. [Epic 2: Assembly CRUD & State Management UI](#epic-2-assembly-crud--state-management-ui)
3. [Epic 3: Bidirectional Revit Sync](#epic-3-bidirectional-revit-sync)
4. [Epic 4: Assembly Display & Visualization [Proposed]](#epic-4-assembly-display--visualization-proposed)

---

## Epic 1: Advanced 3D Selection Mechanics

> Overhaul 3D interaction to support rapid, bulk selection of elements (first/last click, hover/tab), replacing piece-by-piece clicking.  
> **Goals supported:** Streamline 3D Interaction & Management  
> **Related use cases:** Advanced 3D Selection  
> **Jira Epic:** FAB-112

### US-1: End-to-End Selection (Shift Key)

**Epic:** Advanced 3D Selection Mechanics  
**Priority:** High  
**Estimated Effort:** L  
**Requirements:** REQ-01  
**Video Reference:** `Assembly Creation requirements demo.mp4` 00:12:29 - 00:14:53  
**Jira Ref:** `New`  
**Jira Status:** `Draft`

**As a** VDC Coordinator  
**I want to** select a first and last part using Shift+click and have the system auto-select all connected parts between them  
**So that** I can rapidly define Assembly boundaries without clicking every individual element

**Functional Summary:**
When in Assembly creation mode, the user selects one part, then holds Shift and clicks a second part further along a connected run. The system identifies the connected path via the Revit model's connectivity data and selects all adjoining parts between the two points. If no connected path exists, only the first and last parts are selected without error.

**Acceptance Criteria:**

- [ ] Holding Shift and clicking a second part selects all adjoining parts between the first and second selection points
- [ ] The selection follows the connectivity defined in the Revit model
- [ ] If no connected path exists between the two parts, only the first and last parts are selected (no error)
- [ ] The creation panel updates to reflect the total number of selected parts
- [ ] End-to-end selection works in combination with other selection methods (Ctrl+click, window select)

**Constraints:** Depends on Revit model connectivity data being available; non-standard custom Revit ITMs may not have path data  
**Dependencies:** 3D Viewer component team must expose the connected-routing API  
**DoR:** Connected-routing API endpoint available; Assembly creation mode UI scaffolded  
**DoD:** Selection works for connected runs; no-path fallback verified; unit tests pass  
**Out of Scope:** Mobile/tablet selection controls (design pending)  
**Related Scenarios:** 4.3, 4.4

---

### US-2: Sequential Part Selection (Tab / Shift+Tab)

**Epic:** Advanced 3D Selection Mechanics  
**Priority:** High  
**Estimated Effort:** L  
**Requirements:** REQ-02  
**Video Reference:** `Assembly Creation requirements demo.mp4` 00:14:53 - 00:18:21  
**Jira Ref:** `New`  
**Jira Status:** `Draft`

**As a** VDC Coordinator  
**I want to** press Tab to sequentially add the next adjoining part to my selection and Shift+Tab to reverse-deselect  
**So that** I can precisely grow or shrink an Assembly selection one part at a time along a connected run

**Functional Summary:**
After selecting an initial part, pressing Tab adds the next adjoining part along the connected run. Each subsequent Tab press continues growing the selection. When no more parts can be added, the system displays "End of run." Shift+Tab reverses the selection by removing the last-added part, allowing fine-grained control.

**Acceptance Criteria:**

- [ ] Pressing Tab after selecting a part adds the next adjoining part to the selection
- [ ] Repeated Tab presses continue adding parts along the connected run
- [ ] When the end of the connected run is reached, "End of run" is displayed and no further parts are added
- [ ] Pressing Shift+Tab removes the last sequentially-selected part (reverse deselection)
- [ ] Repeated Shift+Tab presses continue removing parts in reverse order
- [ ] The creation panel and bottom-right dialog update to reflect the current selection count

**Constraints:** Relies on standard Windows keyboard commands; mobile equivalents need separate design  
**Dependencies:** Connected-routing API for adjacency logic  
**DoR:** Connected-routing API endpoint available; Assembly creation mode UI scaffolded  
**DoD:** Tab/Shift+Tab selection works end-to-end; end-of-run boundary tested; unit tests pass  
**Out of Scope:** Mobile device selection tools (design team to design corresponding controls)  
**Related Scenarios:** 4.5, 4.6, 4.7, 4.8

---

### US-3: Standard and Multi-Select in Creation Mode

**Epic:** Advanced 3D Selection Mechanics  
**Priority:** High  
**Estimated Effort:** M  
**Requirements:** REQ-01  
**Video Reference:** `Assembly Creation requirements demo.mp4` 00:07:29 - 00:13:50  
**Jira Ref:** `New`  
**Jira Status:** `Draft`

**As a** VDC Coordinator  
**I want to** select parts using single click, Ctrl+click multi-select, and window selection in Assembly creation mode  
**So that** I have familiar selection methods available alongside the advanced Corsa-native modes

**Functional Summary:**
In Assembly creation mode, standard selection methods are available: single click selects one part, Ctrl+click adds/removes individual parts from the selection, and drawing a window selects all parts within the area. These methods work alongside end-to-end and sequential Tab selection.

**Acceptance Criteria:**

- [ ] Single-clicking an unassigned part selects it and shows the creation dialog
- [ ] Ctrl+clicking additional parts adds them to the current selection
- [ ] Drawing a selection window selects all unassigned parts within the window area
- [ ] All standard selection methods can be combined with end-to-end and Tab selection
- [ ] The creation panel updates to reflect the total selection count from any combination of methods

**Constraints:** None  
**Dependencies:** None beyond Assembly creation mode UI  
**DoR:** Assembly creation mode UI scaffolded  
**DoD:** All three selection methods work in creation mode; combination tested; unit tests pass  
**Out of Scope:** None  
**Related Scenarios:** 4.1, 4.2, 3.2, 3.3

---

## Epic 2: Assembly CRUD & State Management UI

> Implement full CRUD UI, list filtering, NgRx state, validation, and color assignment for Assemblies.  
> **Goals supported:** Streamline 3D Interaction & Management  
> **Related use cases:** Idempotent Creation, Edit Details/Membership, Delete, Filter List, Status Mgmt  
> **Jira Epic:** FAB-112

### US-4: View Assembly List and Cards

**Epic:** Assembly CRUD & State Management UI  
**Priority:** High  
**Estimated Effort:** M  
**Requirements:** REQ-09  
**Video Reference:** `Assembly Creation requirements demo.mp4` 00:00:00 - 00:02:58  
**Jira Ref:** `New`  
**Jira Status:** `Draft`

**As a** VDC Coordinator  
**I want to** open the Assemblies side panel and see all existing Assemblies as cards showing name, part count, status, material groups, and color  
**So that** I can quickly understand the current Assembly landscape for the active model(s)

**Functional Summary:**
Clicking the "Assemblies" icon on the right-hand menu opens a side panel displaying all existing Assemblies for the active model(s) as cards. Each card shows the Assembly name, part count, status badge/chip, material group chips, and a color bar corresponding to the Assembly's 3D highlight color. An empty state is shown when no Assemblies exist.

**Acceptance Criteria:**

- [ ] Clicking the "Assemblies" icon opens the side panel showing Assembly cards
- [ ] At least one model must be turned on for the panel to show Assemblies
- [ ] Each card displays: Assembly name, part count, status badge, material group chip(s), color bar
- [ ] The color bar matches the Assembly's color in the 3D model
- [ ] An empty state is shown when no Assemblies exist, with the "New Assembly" button available
- [ ] Multiple models can be active simultaneously, and Assemblies from all active models are shown

**Constraints:** None  
**Dependencies:** NgRx state for Assembly data  
**DoR:** Assembly data model defined; NgRx state scaffolded  
**DoD:** Panel renders correctly with mock and real data; empty state verified; dark mode tested  
**Out of Scope:** None  
**Related Scenarios:** 1.1, 1.2, 1.5

---

### US-5: Search and Filter Assembly List

**Epic:** Assembly CRUD & State Management UI  
**Priority:** Medium  
**Estimated Effort:** S  
**Requirements:** REQ-09  
**Video Reference:** `Assembly Creation requirements demo.mp4` 00:01:39 - 00:02:58  
**Jira Ref:** `New`  
**Jira Status:** `Draft`

**As a** VDC Coordinator  
**I want to** search for Assemblies by text in the side panel  
**So that** I can quickly find specific Assemblies in large projects without scrolling through the entire list

**Functional Summary:**
A search bar at the top of the Assemblies side panel allows generic text search across Assembly names and prefixes. The list filters in real-time as the user types. Clearing the search restores the full list. The search only filters the card list — it does not affect model visibility in the 3D Viewer.

**Acceptance Criteria:**

- [ ] Typing text in the search bar filters the Assembly card list in real-time (partial text match)
- [ ] Search matches across Assembly names and prefixes
- [ ] Clearing the search bar restores the full Assembly card list
- [ ] The search does NOT affect the visibility of elements in the 3D model
- [ ] Search works across Assemblies from multiple active models

**Constraints:** None  
**Dependencies:** US-4 (Assembly list panel)  
**DoR:** Assembly list panel implemented  
**DoD:** Search filters correctly; clear restores list; no model impact verified  
**Out of Scope:** Advanced filtering by Domain, Status, or date (future enhancement)  
**Related Scenarios:** 1.3, 1.4

---

### US-6: Create Assembly with Prefix and Number

**Epic:** Assembly CRUD & State Management UI  
**Priority:** High  
**Estimated Effort:** L  
**Requirements:** REQ-03, REQ-04, REQ-05  
**Video Reference:** `Assembly Creation requirements demo.mp4` 00:07:29 - 00:12:29  
**Jira Ref:** `Partial: FAB-201 (Backlog)` — FAB-201 covers API POST endpoint; this story covers the UI creation flow  
**Jira Status:** `Draft`

**As a** VDC Coordinator  
**I want to** enter Assembly creation mode, select parts, assign a unique prefix and auto-incremented number, and create the Assembly using "Create and Continue"  
**So that** I can rapidly define multiple Assemblies in sequence without leaving creation mode

**Functional Summary:**
Clicking "New Assembly" enters creation mode where parts already in Assemblies are lowlighted and unselectable. The user selects parts using any available method. A creation dialog requires a unique prefix (with searchable dropdown recalling the last-used prefix) and an auto-incremented number. "Create and Continue" saves the Assembly, assigns a color, removes created parts from view, increments the number, and keeps the user in creation mode. "Cancel" exits without creating.

**Acceptance Criteria:**

- [ ] Clicking "New Assembly" enters creation mode and lowlights/disables parts already in Assemblies
- [ ] The "Create and Continue" button is disabled until at least one part is selected
- [ ] An informational message is shown when no parts are selected
- [ ] The prefix field provides a searchable dropdown of existing prefixes and recalls the last-used prefix
- [ ] The number field auto-increments based on the highest existing number for the selected prefix in the project
- [ ] Changing the prefix recalculates the number for the new prefix
- [ ] Prefix + number must be unique per project
- [ ] "Create and Continue" creates the Assembly, assigns a color, removes parts from view, increments number, and stays in creation mode
- [ ] "Cancel" exits creation mode without creating an Assembly and returns to the default panel

**Constraints:** Prefix + number uniqueness is project-scoped  
**Dependencies:** NgRx state for Assembly CRUD; ASSEMBLY_COLORS palette defined  
**DoR:** Assembly data model finalized; NgRx actions/effects for create implemented; color palette defined  
**DoD:** Full creation flow works end-to-end; continuous creation verified; validation tested; unit tests pass  
**Out of Scope:** Status assignment during creation (default status applied)  
**Related Scenarios:** 3.1, 3.2, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9

---

### US-7: Edit Existing Assembly

**Epic:** Assembly CRUD & State Management UI  
**Priority:** High  
**Estimated Effort:** M  
**Requirements:** REQ-06, REQ-07  
**Video Reference:** `Assembly Creation requirements demo.mp4` 00:23:53 - 00:25:04  
**Jira Ref:** `Partial: FAB-202 (Backlog)` — FAB-202 covers API PATCH endpoint; this story covers the UI edit flow  
**Jira Status:** `Draft`

**As a** VDC Coordinator  
**I want to** edit an existing Assembly by clicking the pencil icon, then add or remove parts and save or cancel my changes  
**So that** I can adjust Assembly boundaries as designs evolve without recreating from scratch

**Functional Summary:**
Hovering over an Assembly card reveals a pencil (edit) icon. Clicking it enters edit mode — similar to creation mode but with all existing parts pre-selected. The user can add unassigned parts or remove existing parts using all available selection methods. Save persists changes; Cancel reverts to the pre-edit state. Externally defined Assemblies (from Revit) are fully editable, unlike Connect2Fab which locked them.

**Acceptance Criteria:**

- [ ] Hovering over an Assembly card reveals a pencil (edit) icon
- [ ] Clicking the pencil icon enters edit mode with all Assembly parts selected in the 3D Viewer
- [ ] All selection methods (click, Ctrl+click, window, end-to-end, Tab) are available for adding parts
- [ ] Parts can be removed from the Assembly in edit mode
- [ ] Clicking "Save" persists the membership changes and updates the card's part count
- [ ] Clicking "Cancel" reverts all changes to the pre-edit state
- [ ] Assemblies originally defined in Revit are fully editable (not locked)

**Constraints:** No edit permission rules for current phase (assume always editable)  
**Dependencies:** US-6 (Assembly creation mode); External Assembly import (US-10)  
**DoR:** Assembly creation mode implemented; edit NgRx action defined  
**DoD:** Edit flow works for local and imported Assemblies; save/cancel verified; unit tests pass  
**Out of Scope:** Edit permission rules based on fabrication status (future)  
**Related Scenarios:** 7.1, 7.2, 7.3, 7.4, 7.5

---

### US-8: Delete Assembly

**Epic:** Assembly CRUD & State Management UI  
**Priority:** High  
**Estimated Effort:** S  
**Requirements:** REQ-08  
**Video Reference:** `Assembly Creation requirements demo.mp4` 00:25:04 - 00:26:15  
**Jira Ref:** `Partial: FAB-203 (Backlog)` — FAB-203 covers API DELETE endpoint; this story covers the UI delete flow  
**Jira Status:** `Draft`

**As a** VDC Coordinator  
**I want to** delete an Assembly via the trash icon with a confirmation dialog  
**So that** I can remove incorrect or obsolete Assemblies and return their parts to the unassembled state

**Functional Summary:**
Hovering over an Assembly card reveals a trash can (delete) icon alongside the pencil icon. Clicking it shows a confirmation dialog referencing the Assembly name and warning that deletion is irreversible. Confirming deletes the Assembly, returns parts to the unassembled state, removes the card, and updates the 3D Viewer. Externally defined Assemblies (from Revit) can also be deleted.

**Acceptance Criteria:**

- [ ] Hovering over an Assembly card reveals a trash can (delete) icon
- [ ] Clicking the trash icon shows a confirmation dialog with the Assembly name and irreversibility warning
- [ ] Clicking "Delete" permanently deletes the Assembly
- [ ] All parts return to the unassembled state (selectable for new Assemblies)
- [ ] The Assembly card is removed from the side panel
- [ ] The 3D Viewer removes the Assembly's color coding from affected parts
- [ ] Clicking "Cancel" closes the dialog without deleting
- [ ] Assemblies originally defined in Revit can be deleted (not locked)

**Constraints:** Deletion is irreversible  
**Dependencies:** NgRx state for Assembly delete  
**DoR:** Assembly data model finalized; delete NgRx action defined  
**DoD:** Delete flow works for local and imported Assemblies; confirmation tested; 3D update verified  
**Out of Scope:** Soft-delete or undo functionality  
**Related Scenarios:** 8.1, 8.2, 8.3, 8.4, 8.5

---

### US-9: Assembly Selection and Zoom-to-Fit

**Epic:** Assembly CRUD & State Management UI  
**Priority:** High  
**Estimated Effort:** S  
**Requirements:** REQ-07  
**Video Reference:** `Assembly Creation requirements demo.mp4` 00:00:00 - 00:04:36  
**Jira Ref:** `New`  
**Jira Status:** `Draft`

**As a** Workshop Superintendent  
**I want to** click an Assembly card in the side panel and have the 3D Viewer select and zoom to that Assembly  
**So that** I can quickly locate and inspect any Assembly within the model

**Functional Summary:**
Clicking an Assembly card in the side panel selects all parts of that Assembly in the 3D Viewer and automatically zooms the camera to fit the Assembly in view. This allows users to see the Assembly's physical location within the larger model.

**Acceptance Criteria:**

- [ ] Clicking an Assembly card selects the entire Assembly in the 3D Viewer
- [ ] The 3D Viewer automatically zooms to fit the selected Assembly
- [ ] The Assembly's location within the larger model is clearly visible after zoom
- [ ] Selection mode setting (Assemblies/Parts) does not affect this card-click behavior

**Constraints:** None  
**Dependencies:** 3D Viewer zoom-to-fit API  
**DoR:** Assembly list panel implemented; 3D Viewer selection API available  
**DoD:** Click-to-zoom works for all Assemblies; camera position is appropriate  
**Out of Scope:** None  
**Related Scenarios:** 2.1

---

## Epic 3: Bidirectional Revit Sync

> Develop background sync pipeline to push/pull Assembly GUIDs, tags, statuses, and deletions between Corsa and Revit.  
> **Goals supported:** Establish Single Source of Truth, Eliminate Manual Workarounds  
> **Related use cases:** Bidirectional Sync  
> **Jira Epic:** FAB-115

### US-10: Import Assemblies from Revit

**Epic:** Bidirectional Revit Sync  
**Priority:** High  
**Estimated Effort:** XL  
**Requirements:** REQ-12  
**Video Reference:** `Assembly Creation requirements demo.mp4` 00:26:15 - 00:29:40  
**Jira Ref:** `Partial: FAB-218 (Backlog)` — FAB-218 covers API auto-create from Revit; this story covers the full import UX  
**Jira Status:** `Draft`

**As a** VDC Coordinator  
**I want to** have Assemblies defined in Revit automatically created in Corsa when the model is ingested  
**So that** Assembly assignments made by the VDC team in Revit are honored and visible in the web viewer

**Functional Summary:**
When a Revit model containing Assembly (spool) assignments is published to Corsa, the ingestion process automatically creates corresponding Assembly entities. Each imported Assembly is populated with its parts, assigned a color from the standard palette, and appears in the Assemblies side panel as a fully editable card — unlike Connect2Fab which locked externally defined Assemblies.

**Acceptance Criteria:**

- [ ] Assemblies defined in Revit are automatically created in Corsa during model ingestion
- [ ] Each imported Assembly is populated with its corresponding Revit parts
- [ ] Each imported Assembly is assigned a color from the ASSEMBLY_COLORS palette
- [ ] Imported Assemblies appear as standard cards in the side panel (indistinguishable from local ones)
- [ ] Imported Assemblies are fully editable and deletable (not locked)

**Constraints:** Depends on Revit model data structure and Revit API stability  
**Dependencies:** Revit add-in support for Assembly metadata export  
**DoR:** Revit data schema for Assembly export defined; ingestion pipeline accessible  
**DoD:** Import creates correct Assemblies; parts mapped accurately; colors assigned; edit/delete verified  
**Out of Scope:** Conflict resolution for simultaneous edits in Revit and Corsa  
**Related Scenarios:** 9.1, 9.2, 9.3

---

### US-11: Push Assembly Changes to Revit (Corsa → Revit)

**Epic:** Bidirectional Revit Sync  
**Priority:** High  
**Estimated Effort:** XL  
**Requirements:** REQ-12, REQ-13  
**Video Reference:** `Assembly Creation requirements demo.mp4` 00:27:46 - 00:29:40  
**Jira Ref:** `New`  
**Jira Status:** `Draft`

**As a** VDC Coordinator  
**I want to** have all Assembly assignments, edits, and deletions made in Corsa automatically synced back to the Revit model  
**So that** the VDC team can consume up-to-date Assembly data in Revit without relying on Dynamo scripts or CSV exports

**Functional Summary:**
The system maintains bidirectional sync between Corsa and Revit. When Assemblies are created, modified (membership, rename), or deleted in Corsa, these changes are pushed back to the Revit model in the background. This works regardless of whether Assemblies were originally defined in Revit or created entirely in Corsa. The VDC team can then consume the Assembly assignment data for documentation and reference.

**Acceptance Criteria:**

- [ ] New Assemblies created in Corsa are synced to the Revit model with GUIDs, tags, and membership
- [ ] Membership changes (add/remove parts) in Corsa are synced to Revit
- [ ] Assembly deletions in Corsa clear the corresponding Assembly parameters in Revit
- [ ] Deleted Assembly elements in Revit return to an unassigned state
- [ ] Sync works for both Revit-originated and Corsa-originated Assemblies
- [ ] Sync operates in the background without blocking the user

**Constraints:** Requires Revit add-in support for write-back operations; "last-write-wins" conflict resolution TBD  
**Dependencies:** Revit API for write-back; US-10 (import pipeline established)  
**DoR:** Sync API contract defined; Revit write-back endpoint available  
**DoD:** Full round-trip sync verified (create, edit, delete); sync logs available for troubleshooting  
**Out of Scope:** Conflict resolution UI for simultaneous Revit/Corsa edits; offline sync  
**Related Scenarios:** 9.4, 9.5

---

## Epic 4: Assembly Display & Visualization [Proposed]

> Cross-cutting display and visualization stories identified during workflow extraction that span selection, creation, and viewing.  
> **Goals supported:** Streamline 3D Interaction & Management  
> **Origin:** Proposed — not defined in FRD. Covers scenarios from extraction categories: Assembly Selection & Display Settings, Assembly Information Display, Color Assignment & Material Groups.  
> **Jira Epic:** `New`

### US-12: Display Settings (Colorize, Assembly Tags, Selection Mode)

**Epic:** Assembly Display & Visualization [Proposed]  
**Priority:** Medium  
**Estimated Effort:** M  
**Requirements:** REQ-07  
**Video Reference:** `Assembly Creation requirements demo.mp4` 00:02:58 - 00:07:29  
**Jira Ref:** `New`  
**Jira Status:** `Draft`

**As a** VDC Coordinator  
**I want to** toggle colorize mode, Assembly tags, and switch between Assembly/Parts selection modes via the settings cog  
**So that** I can customize how Assemblies are visualized and interacted with in the 3D Viewer

**Functional Summary:**
The settings cog on the Assemblies side panel provides mode settings. "Colorize" color-codes model parts to match their Assembly's assigned color. "Assembly Tags" displays identification labels in the 3D Viewer. Selection mode controls whether clicking a part selects the entire Assembly (default) or just the individual part. All settings persist between user sessions.

**Acceptance Criteria:**

- [ ] Settings cog opens Mode Settings panel with display and selection options
- [ ] Toggling "Colorize" on color-codes all Assembly parts by their assigned color in the 3D Viewer
- [ ] Toggling "Colorize" off returns all parts to their default appearance
- [ ] Toggling "Assembly Tags" on shows identification labels for each Assembly in the 3D Viewer
- [ ] Toggling "Assembly Tags" off hides the labels
- [ ] Selection mode "Assemblies" (default): clicking one part selects the entire Assembly
- [ ] Selection mode "Parts": clicking a part selects only that individual element
- [ ] All settings persist between user sessions

**Constraints:** None  
**Dependencies:** 3D Viewer rendering APIs for color overlay and tag rendering  
**DoR:** 3D Viewer color overlay API available; Assembly data includes color assignments  
**DoD:** All three settings toggle correctly; persistence verified across sessions; dark mode tested  
**Out of Scope:** Work Package selection mode (visible but out of scope)  
**Related Scenarios:** 2.2, 2.3, 2.4, 2.5, 2.6, 2.7

---

### US-13: Assembly Information and Bounding Box Display

**Epic:** Assembly Display & Visualization [Proposed]  
**Priority:** Medium  
**Estimated Effort:** M  
**Requirements:** N/A — proposed epic  
**Video Reference:** `Assembly Creation requirements demo.mp4` 00:08:49 - 00:20:55  
**Jira Ref:** `New`  
**Jira Status:** `Draft`

**As a** VDC Coordinator  
**I want to** see the part count, estimated weight, and bounding box dimensions of my selection during Assembly creation, with an optional visual bounding box in the 3D Viewer  
**So that** I can verify the Assembly's size and composition before committing

**Functional Summary:**
During Assembly creation mode, the side panel displays the number of selected parts, estimated weight (when available), and bounding box dimensions. A semi-transparent ghosted bounding box appears in the 3D Viewer around the selected parts by default, showing metric dimensions. The user can toggle the visual bounding box on or off; dimensions remain available in the panel regardless.

**Acceptance Criteria:**

- [ ] The creation panel shows: selected part count, estimated weight (if available), bounding box dimensions
- [ ] A ghosted (semi-transparent) visual bounding box is displayed around the selected parts in the 3D Viewer by default
- [ ] The bounding box shows metric dimensions (length, width, height)
- [ ] The user can toggle the visual bounding box off; dimensions remain in the panel
- [ ] The user can toggle the visual bounding box back on
- [ ] Information updates in real-time as parts are added or removed from the selection

**Constraints:** Weight data depends on model data availability  
**Dependencies:** 3D Viewer bounding box rendering API  
**DoR:** 3D Viewer bounding box API available; Assembly creation mode implemented  
**DoD:** Info display updates correctly; bounding box renders and toggles; metric units verified  
**Out of Scope:** None  
**Related Scenarios:** 5.1, 5.2, 5.3, 5.4

---

### US-14: Automatic Color Assignment

**Epic:** Assembly Display & Visualization [Proposed]  
**Priority:** High  
**Estimated Effort:** S  
**Requirements:** REQ-05  
**Video Reference:** `Assembly Creation requirements demo.mp4` 00:20:55 - 00:22:18  
**Jira Ref:** `New`  
**Jira Status:** `Draft`

**As a** VDC Coordinator  
**I want to** have each new Assembly automatically assigned a distinguishable color from a predefined palette  
**So that** Assemblies are visually distinct from their neighbors in the 3D Viewer and the side panel

**Functional Summary:**
When an Assembly is created, the system assigns the next color from the predefined ASSEMBLY_COLORS palette following a specific sequence designed to maximize visual contrast between neighboring Assemblies. The color appears as a bar on the Assembly card and is used for 3D highlighting when colorize mode is on. If all colors are exhausted, the system falls back to a random color.

**Acceptance Criteria:**

- [ ] New Assemblies are automatically assigned the next color from the ASSEMBLY_COLORS palette
- [ ] The assignment sequence ensures sequentially created Assemblies have distinguishable colors
- [ ] The color appears as a color bar on the Assembly card in the side panel
- [ ] The color is used for 3D model highlighting when colorize mode is enabled
- [ ] When all predefined colors are exhausted, the system falls back to a random color

**Constraints:** Color list and sequence must be defined  
**Dependencies:** ASSEMBLY_COLORS palette definition  
**DoR:** ASSEMBLY_COLORS palette with sequence defined  
**DoD:** Colors assigned correctly in sequence; visual contrast verified; fallback tested  
**Out of Scope:** User-customizable colors per Assembly  
**Related Scenarios:** 6.1, 6.2

---

### US-15: Material Group Display on Assembly Cards

**Epic:** Assembly Display & Visualization [Proposed]  
**Priority:** Low  
**Estimated Effort:** S  
**Requirements:** N/A — proposed epic  
**Video Reference:** `Assembly Creation requirements demo.mp4` 00:22:18 - 00:23:53  
**Jira Ref:** `New`  
**Jira Status:** `Draft`

**As a** Workshop Superintendent  
**I want to** see material group chips on each Assembly card  
**So that** I can identify the material composition of each Assembly at a glance

**Functional Summary:**
When Assemblies contain parts imported from Revit with material data, the system maps each Revit material to a standard material group and displays the group(s) as chips on the Assembly card. Most Assemblies show a single material group chip; some may show multiple if parts span different material groups.

**Acceptance Criteria:**

- [ ] Assembly cards display material group chip(s) for Assemblies with Revit material data
- [ ] Most Assemblies show a single material group chip
- [ ] Assemblies spanning multiple material groups show multiple chips
- [ ] Material group chips are visually consistent with other chip/badge styling

**Constraints:** Depends on material-to-material group mapping being defined (separate user story)  
**Dependencies:** Material-to-material group mapping configuration; Revit import pipeline (US-10)  
**DoR:** Material group mapping defined; Assembly import pipeline operational  
**DoD:** Chips render correctly; single and multi-group cases verified  
**Out of Scope:** Material group mapping configuration UI (separate user story)  
**Related Scenarios:** 6.3, 6.4

---

### US-16: Assembly Creation Mode Part Isolation

**Epic:** Assembly Display & Visualization [Proposed]  
**Priority:** High  
**Estimated Effort:** S  
**Requirements:** REQ-03  
**Video Reference:** `Assembly Creation requirements demo.mp4` 00:07:29 - 00:08:49  
**Jira Ref:** `New`  
**Jira Status:** `Draft`

**As a** VDC Coordinator  
**I want to** have parts already belonging to Assemblies lowlighted and made unselectable when I enter creation mode  
**So that** I can only select unassigned parts, preventing accidental double-assignment

**Functional Summary:**
When the user enters Assembly creation mode by clicking "New Assembly," the 3D Viewer lowlights (dims) all parts that already belong to an existing Assembly and makes them unselectable. Only unassigned parts remain interactive. This prevents accidental double-assignment of parts to multiple Assemblies.

**Acceptance Criteria:**

- [ ] Entering creation mode lowlights all parts already belonging to existing Assemblies
- [ ] Lowlighted parts are visually dimmed and unselectable
- [ ] Only unassigned parts remain selectable and at normal brightness
- [ ] Exiting creation mode (Cancel or after last Create) restores all parts to their normal state
- [ ] The lowlight treatment works correctly when colorize mode is both on and off

**Constraints:** None  
**Dependencies:** 3D Viewer lowlight/isolation API  
**DoR:** 3D Viewer isolation API available  
**DoD:** Lowlight applied correctly; unselectable verified; restoration on exit verified  
**Out of Scope:** None  
**Related Scenarios:** 3.1

---

## Summary

| # | User Story | Epic | Persona | Priority | Requirements | Scenarios | Jira Ref | Jira Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| US-1 | End-to-End Selection (Shift Key) | Advanced 3D Selection Mechanics | VDC Coordinator | High | REQ-01 | 2 | New | Draft |
| US-2 | Sequential Part Selection (Tab / Shift+Tab) | Advanced 3D Selection Mechanics | VDC Coordinator | High | REQ-02 | 4 | New | Draft |
| US-3 | Standard and Multi-Select in Creation Mode | Advanced 3D Selection Mechanics | VDC Coordinator | High | REQ-01 | 4 | New | Draft |
| US-4 | View Assembly List and Cards | Assembly CRUD & State Management UI | VDC Coordinator | High | REQ-09 | 3 | New | Draft |
| US-5 | Search and Filter Assembly List | Assembly CRUD & State Management UI | VDC Coordinator | Medium | REQ-09 | 2 | New | Draft |
| US-6 | Create Assembly with Prefix and Number | Assembly CRUD & State Management UI | VDC Coordinator | High | REQ-03, REQ-04, REQ-05 | 8 | Partial: FAB-201 | Draft |
| US-7 | Edit Existing Assembly | Assembly CRUD & State Management UI | VDC Coordinator | High | REQ-06, REQ-07 | 5 | Partial: FAB-202 | Draft |
| US-8 | Delete Assembly | Assembly CRUD & State Management UI | VDC Coordinator | High | REQ-08 | 5 | Partial: FAB-203 | Draft |
| US-9 | Assembly Selection and Zoom-to-Fit | Assembly CRUD & State Management UI | Workshop Superintendent | High | REQ-07 | 1 | New | Draft |
| US-10 | Import Assemblies from Revit | Bidirectional Revit Sync | VDC Coordinator | High | REQ-12 | 3 | Partial: FAB-218 | Draft |
| US-11 | Push Assembly Changes to Revit | Bidirectional Revit Sync | VDC Coordinator | High | REQ-12, REQ-13 | 2 | New | Draft |
| US-12 | Display Settings (Colorize, Tags, Selection Mode) | Assembly Display & Visualization [Proposed] | VDC Coordinator | Medium | REQ-07 | 6 | New | Draft |
| US-13 | Assembly Information and Bounding Box Display | Assembly Display & Visualization [Proposed] | VDC Coordinator | Medium | N/A | 4 | New | Draft |
| US-14 | Automatic Color Assignment | Assembly Display & Visualization [Proposed] | VDC Coordinator | High | REQ-05 | 2 | New | Draft |
| US-15 | Material Group Display on Assembly Cards | Assembly Display & Visualization [Proposed] | Workshop Superintendent | Low | N/A | 2 | New | Draft |
| US-16 | Assembly Creation Mode Part Isolation | Assembly Display & Visualization [Proposed] | VDC Coordinator | High | REQ-03 | 1 | New | Draft |
| **Total** | | | | | | **52** | | |

### Epic Coverage

| Epic | Source | Jira Epic | Stories | Total Scenarios | Priority Breakdown |
| --- | --- | --- | --- | --- | --- |
| Advanced 3D Selection Mechanics | FRD | FAB-112 | US-1, US-2, US-3 | 10 | 3 High |
| Assembly CRUD & State Management UI | FRD | FAB-112 | US-4, US-5, US-6, US-7, US-8, US-9 | 24 | 5 High, 1 Medium |
| Bidirectional Revit Sync | FRD | FAB-115 | US-10, US-11 | 5 | 2 High |
| Assembly Display & Visualization | Proposed | New | US-12, US-13, US-14, US-15, US-16 | 13 | 2 High, 2 Medium, 1 Low |

> **Proposed epics** are not defined in the FRD. They were created to capture stories that don't fit existing FRD epics. Review with the product owner to confirm, merge into existing epics, or discard.

### Requirements Traceability

| Requirement | Description | Stories |
| --- | --- | --- |
| REQ-01 | Connected-routing selection (first click, last click) | US-1, US-3 |
| REQ-02 | Hover and tab mechanics | US-2 |
| REQ-03 | Disable Create/Save when no elements selected | US-6, US-16 |
| REQ-04 | Idempotent Assembly entity with unique ID, Name, Domain | US-6 |
| REQ-05 | Auto-assign color from ASSEMBLY_COLORS palette | US-6, US-14 |
| REQ-06 | Edit Name and Domain of existing Assembly | US-7 |
| REQ-07 | Edit membership of existing Assembly | US-7, US-9, US-12 |
| REQ-08 | Delete Assembly | US-8 |
| REQ-09 | List filtering (Domain, Status, Name search) | US-4, US-5 |
| REQ-10 | Update AssemblyStatusType | *Deferred — not detailed in transcript; status badge visible on cards but update workflow not described* |
| REQ-11 | Full keyboard navigation in Assembly list | *Partially covered — Tab/Shift+Tab for 3D selection (US-2); list-level keyboard nav not described in transcript* |
| REQ-12 | Bidirectional sync (GUIDs, tags, statuses, membership) | US-10, US-11 |
| REQ-13 | Sync deletions to Revit | US-11 |

---

## Personas

### VDC Coordinator

- **Role:** Prepares models and documentation in the office; primary Assembly creator
- **Primary Goals:** Create accurate spool maps; maintain data integrity between Corsa and Revit
- **Key Features:** Assembly creation mode, advanced 3D selection, bidirectional Revit sync, edit/delete Assemblies

### Workshop Superintendent

- **Role:** Manages fabrication on the shop floor
- **Primary Goals:** Track fabrication statuses; understand Assembly composition and materials
- **Key Features:** Assembly list viewing, material group display, status badges, zoom-to-fit

### Site Superintendent

- **Role:** Oversees installation on the job site
- **Primary Goals:** Install Assemblies accurately based on design
- **Key Features:** Mobile-friendly Assembly viewing (future), Assembly tags in 3D, zoom-to-fit

---

## Priority Guidelines

| FRD Priority | Story Priority | Meaning |
|---|---|---|
| P0 | High | Core functionality required for basic operation |
| P1 | Medium | Enhances productivity and workflow efficiency |
| P2 | Low | Nice-to-have features that improve UX |

---

**Next step:** Review each story and change `**Jira Status:** Draft` to `**Jira Status:** Accepted`, then use `/publish` to push accepted stories to Jira.
