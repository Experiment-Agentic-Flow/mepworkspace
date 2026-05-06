# Assembly Creation & Management User Stories

**Generated From:** `workflow-extractions/ASSEMBLY_CREATION_AND_MANAGEMENT_WORKFLOW_EXTRACTION.md`  
**Date:** 2026-03-25  
**Total Scenarios:** 54+  
**User Stories:** 21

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

### FAB-112: Defining assemblies (spooling)

1. [US-1: Create Assembly with Prefix and Number](#us-1-create-assembly-with-prefix-and-number)
2. [US-2: Assembly Creation Mode Part Isolation](#us-2-assembly-creation-mode-part-isolation)
3. [US-3: Standard and Multi-Select in Creation Mode](#us-3-standard-and-multi-select-in-creation-mode)
4. [US-4: Automatic Color Assignment](#us-4-automatic-color-assignment)
5. [US-5: Material Group Assignment During Assembly Creation](#us-5-material-group-assignment-during-assembly-creation) ⚠️ *Incomplete*
6. [US-6: Assembly Information Display](#us-6-assembly-information-display)

### FAB-314: Assembly list and management UI

1. [US-7: View Assembly List and Cards](#us-7-view-assembly-list-and-cards)
2. [US-8: Search and Filter Assembly List](#us-8-search-and-filter-assembly-list)
3. [US-9: Assembly Selection and Zoom-to-Fit](#us-9-assembly-selection-and-zoom-to-fit)
4. [US-10: Edit Existing Assembly](#us-10-edit-existing-assembly)
5. [US-11: Delete Assembly](#us-11-delete-assembly)
6. [US-12: Material Group Display on Assembly Cards](#us-12-material-group-display-on-assembly-cards)

### FAB-315: Advanced 3D selection mechanics

1. [US-13: End-to-End Selection (Shift Key)](#us-13-end-to-end-selection-shift-key)
2. [US-14: Sequential Part Selection (Tab / Shift+Tab)](#us-14-sequential-part-selection-tab--shifttab)

### FAB-113: Assembly 3D viewer interaction

1. [US-15: Colorize Assemblies](#us-15-colorize-assemblies)
2. [US-16: Assembly Tags in 3D Viewer](#us-16-assembly-tags-in-3d-viewer)
3. [US-17: Assembly vs Parts Selection Mode](#us-17-assembly-vs-parts-selection-mode)
4. [US-18: Visual Bounding Box Display](#us-18-visual-bounding-box-display)

### FAB-115: Bidirectional Revit Sync

1. [US-19: Import Assemblies from Revit](#us-19-import-assemblies-from-revit)
2. [US-20: Spike — Revit Write-Back Investigation](#us-20-spike--revit-write-back-investigation)
3. [US-21: Push Assembly Changes to Revit (Corsa → Revit)](#us-21-push-assembly-changes-to-revit-corsa--revit)

---

## FAB-112: Defining assemblies (spooling)

> Core creation flow: enter creation mode, select parts, name the Assembly, assign a color, and save.  
> **Goals supported:** Streamline 3D Interaction & Management  
> **Related use cases:** Idempotent Creation, Selection in Creation Mode  
> **Jira Epic:** FAB-112

### US-1: Create Assembly with Prefix and Number

**Epic:** Defining assemblies (spooling)  
**Priority:** High  
**Estimated Effort:** L  
**Requirements:** REQ-03, REQ-04, REQ-05  
**Video Reference:** `Assembly Creation requirements demo.mp4` 00:07:29 - 00:12:29  
**Jira Ref:** `FAB-316`  
**Jira Status:** `Published: FAB-316`

**As a** Corsa user responsible for defining assemblies  
**I want to** enter Assembly creation mode, select parts, assign a unique prefix and auto-incremented number, and create the Assembly using "Create and Continue"  
**So that** I can rapidly define multiple Assemblies in sequence without leaving creation mode

**Functional Summary:**
Clicking "New Assembly" enters creation mode where parts already belonging to an assembly are lowlighted and unselectable. The user selects parts using any available method. A creation dialog requires a unique prefix (with searchable dropdown recalling the last-used prefix) and an auto-incremented number. "Create and Continue" saves the Assembly, assigns a color, transitions the created parts to a transparent colorized ghost state (visible at reduced opacity in the Assembly's color but unselectable), increments the number, and keeps the user in creation mode. "Cancel" exits without creating.

**Acceptance Criteria:**

- Within the Assemblies side panel, clicking "New Assembly" enters creation mode and lowlights/disables parts already in Assemblies
- If parts belonging to an existing Assembly are selected prior to clicking "New Assembly", these parts are deselected when entering creation mode
- When no parts have been selected in the model, an informational message is shown to advise the user to select the required parts
- Parts can be selected using any of the selection methods, including default Connect controls (US-3) and advanced selection methods (US-13 and US-14)
- When at least 1 part is selected, the Selection Dialog appears in the bottom left of the 3D Model Viewer to convey selection options
- The prefix and number fields, and the "Create and Continue" button are all disabled until at least one part is selected
- The prefix field recalls the last-used prefix and provides a searchable dropdown of existing prefixes for the project
- The number field auto-increments based on the highest existing number for the selected prefix in the project
- The number field is padded with zeros to create a 3 digit number, eg. 001, 002 etc.
- Changing the prefix recalculates the number for the new prefix
- The user can manually override the calculated number, assuming it hasn't already been used
- Prefix + number must be unique per project
- "Create and Continue" creates the Assembly, assigns a color, transitions created parts to a transparent ghost state (visible at 25% opacity in the Assembly's color, unselectable), increments number, and stays in creation mode
- When successful, a temporary green toast appears on the Assemblies side panel to confirm the creation of the new assembly
- When unsuccessful, a temporary red toast appears on the Assemblies side panel to inform the user why the assembly could not be created (eg. duplicate prefix + number)
- "Cancel" exits creation mode without creating an Assembly and returns to the default panel

**Constraints:** Prefix + number uniqueness is project-scoped  
**Dependencies:** NgRx state for Assembly CRUD; ASSEMBLY_COLORS palette defined  
**DoR:** Assembly data model finalized; NgRx actions/effects for create implemented; color palette defined  
**DoD:** Full creation flow works end-to-end; continuous creation verified; validation tested; unit tests pass  
**Out of Scope:** Status assignment during creation (default status applied)  
**Related Scenarios:** 3.1, 3.2, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9

---

### US-2: Assembly Creation Mode Part Isolation

**Epic:** Defining assemblies (spooling)  
**Priority:** High  
**Estimated Effort:** S  
**Requirements:** REQ-03  
**Video Reference:** `Assembly Creation requirements demo.mp4` 00:07:29 - 00:08:49  
**Jira Ref:** `FAB-317`  
**Jira Status:** `Published: FAB-317`

**As a** Corsa user responsible for defining assemblies  
**I want to** have parts already belonging to Assemblies lowlighted and made unselectable when I enter creation mode  
**So that** I can only select unassigned parts, preventing accidental double-assignment

**Functional Summary:**
When the user enters Assembly creation mode by clicking "New Assembly," the 3D Viewer lowlights (dims) all parts that already belong to an existing Assembly and makes them unselectable. Only unassigned parts remain interactive. This prevents accidental double-assignment of parts to multiple Assemblies.

**Acceptance Criteria:**

- Entering creation mode lowlights all parts already belonging to existing Assemblies
- Lowlighted parts are visually dimmed (25% opacity) and unselectable
- Only unassigned parts remain selectable and at normal brightness
- Exiting creation mode (Cancel or after last Create) restores all parts to their normal state
- When colorize toggle is on (US-15), lowlighted parts retain their Assembly color at reduced opacity
- When colorize is off, lowlighted parts are shown as uniform grey at reduced opacity

**Constraints:** None  
**Dependencies:** 3D Viewer lowlight/isolation API  
**DoR:** 3D Viewer isolation API available  
**DoD:** Lowlight applied correctly; unselectable verified; restoration on exit verified  
**Out of Scope:** None  
**Related Scenarios:** 3.1

---

### US-3: Standard and Multi-Select in Creation Mode

**Epic:** Defining assemblies (spooling)  
**Priority:** High  
**Estimated Effort:** M  
**Requirements:** REQ-01  
**Video Reference:** `Assembly Creation requirements demo.mp4` 00:07:29 - 00:13:50  
**Jira Ref:** `FAB-318`  
**Jira Status:** `Published: FAB-318`

**As a** Corsa user responsible for defining assemblies  
**I want to** select parts using single click, Ctrl+click multi-select, and window selection in Assembly creation mode  
**So that** I have familiar selection methods available alongside the advanced Corsa-native modes

**Functional Summary:**
In Assembly creation mode, standard selection methods are available: single click selects one part, Ctrl+click adds/removes individual parts from the selection, and drawing a window selects all parts within the area. These methods work alongside end-to-end and sequential Tab selection.

**Acceptance Criteria:**

- Single-clicking an unassigned part selects it and shows the creation dialog
- Ctrl+clicking additional parts adds them to the current selection
- Drawing a selection window selects all unassigned parts within the window area
- All standard selection methods perform in line with the default Connect behaviour and can be combined with the Corsa-native end-to-end and tab selection
- The creation panel updates to reflect the total selection count from any combination of methods (US-6)

**Constraints:** None  
**Dependencies:** None beyond Assembly creation mode UI  
**DoR:** Assembly creation mode UI scaffolded  
**DoD:** All three selection methods work in creation mode; combination tested; unit tests pass  
**Out of Scope:** None  
**Related Scenarios:** 4.1, 4.2, 3.2, 3.3

---

### US-4: Automatic Color Assignment

**Epic:** Defining assemblies (spooling)  
**Priority:** High  
**Estimated Effort:** S  
**Requirements:** REQ-05  
**Video Reference:** `Assembly Creation requirements demo.mp4` 00:20:55 - 00:22:18  
**Jira Ref:** `FAB-319`  
**Jira Status:** `Published: FAB-319`

**As a** Corsa user responsible for defining assemblies  
**I want to** have each new Assembly automatically assigned a distinguishable color from a predefined palette  
**So that** Assemblies are visually distinct from their neighbors in the 3D Viewer and the side panel

**Functional Summary:**
When an Assembly is created, the system assigns the next color from the predefined ASSEMBLY_COLORS palette following a specific sequence designed to maximize visual contrast between neighboring Assemblies. The color appears as a bar on the Assembly card and is used for 3D highlighting when colorize mode is on. If all colors are exhausted, the system recycles the color palette (as many times as necessary).

**Acceptance Criteria:**

- New Assemblies are automatically assigned the next color from the ASSEMBLY_COLORS palette
- The assignment sequence ensures sequentially created Assemblies have distinguishable colors
- The color appears as a color bar on the Assembly card in the side panel
- The color is used for 3D model highlighting when colorize mode is enabled (US-15)
- When all predefined colors are exhausted, the system should recycle the color palette (as many times as necessary)

**Constraints:** Color list and sequence must be defined (see palette below)  
**Dependencies:** ASSEMBLY_COLORS palette definition  
**DoR:** ASSEMBLY_COLORS palette with sequence defined  
**DoD:** Colors assigned correctly in sequence; visual contrast verified; fallback tested  
**Out of Scope:** User-customizable colors per Assembly  
**Related Scenarios:** 6.1, 6.2

**ASSEMBLY_COLORS Palette (30 colors):**

This is a dedicated palette, separate from Project colors. Project colors (20) are optimised for WCAG AA text contrast on cards. Assembly colors (30) are optimised purely for visual distinction in the 3D viewer — a larger set is possible because they only appear as model highlights and thin card bars, not as text backgrounds. Assemblies pick forward from #1; Work Packages pick backward from #30.


| #   | Name           | HEX       |
| --- | -------------- | --------- |
| 1   | Vivid Red      | `#E63946` |
| 2   | Bright Blue    | `#2196F3` |
| 3   | Emerald        | `#2ECC71` |
| 4   | Sunflower      | `#F39C12` |
| 5   | Amethyst       | `#9B59B6` |
| 6   | Cyan           | `#00BCD4` |
| 7   | Hot Pink       | `#E84393` |
| 8   | Turquoise      | `#1ABC9C` |
| 9   | Carrot         | `#E67E22` |
| 10  | Indigo         | `#3F51B5` |
| 11  | Nephritis      | `#27AE60` |
| 12  | Pomegranate    | `#D63031` |
| 13  | Soft Purple    | `#6C5CE7` |
| 14  | Golden Yellow  | `#FDCB6E` |
| 15  | Burnt Sienna   | `#E17055` |
| 16  | Mint           | `#00B894` |
| 17  | Apple Green    | `#6AB04C` |
| 18  | Watermelon     | `#EB4D4B` |
| 19  | Royal Blue     | `#4834D4` |
| 20  | Vibrant Yellow | `#F9CA24` |
| 21  | Navy           | `#30336B` |
| 22  | Deep Rose      | `#6D214F` |
| 23  | Teal Blue      | `#1289A7` |
| 24  | Magenta        | `#B53471` |
| 25  | Ocean Blue     | `#0984E3` |
| 26  | Lime           | `#A3CB38` |
| 27  | Dark Plum      | `#6F1E51` |
| 28  | Robin Egg      | `#00CEC9` |
| 29  | Pumpkin        | `#D35400` |
| 30  | Midnight Blue  | `#2C3E8C` |


---

### US-5: Material Group Assignment During Assembly Creation

> **⚠️ Status: Draft — Incomplete.** This story requires further prototype refinement before acceptance criteria can be finalized.

**Epic:** Defining assemblies (spooling)  
**Priority:** Medium  
**Estimated Effort:** M  
**Requirements:** N/A — new capability  
**Video Reference:** TBD — pending prototype refinement  
**Jira Ref:** `FAB-320`  
**Jira Status:** `Published: FAB-320`

**As a** Corsa user responsible for defining assemblies  
**I want to** have material groups automatically suggested based on the material properties of my selected parts during Assembly creation and editing, with the ability to accept, reject, or edit the suggestion  
**So that** each Assembly has accurate material group metadata without manual lookup, enabling downstream material-based workflows

**Functional Summary:**
When parts are selected during Assembly creation or edit mode, the system analyzes the material properties of the selected parts and automatically suggests one or more material groups from a predefined set. The user can accept the suggestion as-is, reject it, edit it by choosing a different material group from the predefined set, or add a new material group if none of the existing options are appropriate. The assigned material group(s) are stored with the Assembly and displayed on Assembly cards (US-12).

**Acceptance Criteria:**

- When parts are selected in creation/edit mode, the system suggests material group(s) based on the material properties of the selected parts
- The suggestion is presented to the user for review before being applied
- The user can accept the suggested material group(s)
- The user can reject the suggestion and leave the material group unassigned
- The user can edit the suggestion by selecting from a predefined set of material groups
- The user can add a new material group if the predefined set does not include an appropriate option
- The material group suggestion updates as parts are added or removed from the selection
- Assigned material group(s) persist with the saved Assembly

> **Note:** Acceptance criteria are preliminary and will be refined following prototype validation. Areas needing further definition include: the UI for reviewing/editing suggestions, the material-to-group mapping logic, and the workflow for adding new material groups.

**Constraints:** Material-to-material group mapping rules need to be defined; predefined material group set needs to be established  
**Dependencies:** Assembly creation mode (US-1); material property data available from Revit model  
**DoR:** Material-to-material group mapping rules defined; predefined material group set agreed; prototype validated  
**DoD:** Auto-suggestion works correctly for single and multi-material selections; accept/reject/edit flows verified; new material group creation tested  
**Out of Scope:** Material group display on Assembly cards (US-12); material group mapping configuration UI  
**Related Scenarios:** TBD — pending workflow extraction

---

### US-6: Assembly Information Display

**Epic:** Defining assemblies (spooling)  
**Priority:** Medium  
**Estimated Effort:** S  
**Requirements:** N/A — display layer  
**Video Reference:** `Assembly Creation requirements demo.mp4` 00:08:49 - 00:20:55  
**Jira Ref:** `FAB-321`  
**Jira Status:** `Published: FAB-321`

**As a** Corsa user responsible for defining assemblies  
**I want to** see the part count, estimated weight, bounding box dimensions, and a list of selected parts during Assembly creation  
**So that** I can verify the Assembly's composition and size before committing

**Functional Summary:**
During Assembly creation mode, the side panel displays the number of selected parts, estimated weight (when available), and bounding box dimensions (length, width, height in metric units). The creation panel also displays a list of selected parts with key properties. This information updates in real-time as parts are added or removed from the selection.

**Acceptance Criteria:**

- The creation panel shows: selected part count, estimated weight (if available), bounding box dimensions (length, width, height)
- Dimensions are displayed in metric units
- The creation panel displays a list of selected parts, including the Product Description, Length and Material fields
- Information updates in real-time as parts are added or removed from the selection

**Constraints:** Weight data depends on model data availability  
**Dependencies:** Assembly creation mode implemented  
**DoR:** Assembly creation mode implemented  
**DoD:** Info display updates correctly with accurate part count, weight, and dimensions; metric units verified  
**Out of Scope:** Visual bounding box rendering in the 3D Viewer (see US-18)  
**Related Scenarios:** 5.1

---

## FAB-314: Assembly list and management UI

> View, search, edit, and delete Assemblies via the side panel and 3D Viewer interaction.  
> **Goals supported:** Streamline 3D Interaction & Management  
> **Related use cases:** Filter & View Assembly List, Edit Details/Membership, Delete  
> **Jira Epic:** FAB-314

### US-7: View Assembly List and Cards

**Epic:** Assembly list and management UI  
**Priority:** High  
**Estimated Effort:** M  
**Requirements:** REQ-09  
**Video Reference:** `Assembly Creation requirements demo.mp4` 00:00:00 - 00:02:58  
**Jira Ref:** `FAB-322`  
**Jira Status:** `Published: FAB-322`

**As a** Corsa user responsible for defining assemblies  
**I want to** open the Assemblies side panel and see all existing Assemblies as cards showing name, part count, status, material groups, and color  
**So that** I can quickly understand the current Assembly landscape for the active model(s)

**Functional Summary:**
Clicking the "Assemblies" icon on the right-hand menu opens a side panel displaying all existing Assemblies for the active model(s) as cards. Each card shows the Assembly name, part count, status badge/chip, material group chips, and a color bar corresponding to the Assembly's 3D highlight color. An empty state is shown when no Assemblies exist.

**Acceptance Criteria:**

- Clicking the "Assemblies" icon opens the side panel showing Assembly cards
- At least one model must be turned on for the panel to show Assemblies
- Each card displays: Assembly name, part count, status badge, material group chip(s), color bar
- The color bar matches the Assembly's color in the 3D model
- An empty state is shown when no Assemblies exist, with the "New Assembly" button available
- Multiple models can be active simultaneously, and Assemblies from all active models are shown

**Constraints:** None  
**Dependencies:** NgRx state for Assembly data  
**DoR:** Assembly data model defined; NgRx state scaffolded  
**DoD:** Panel renders correctly with mock and real data; empty state verified; dark mode tested  
**Out of Scope:** None  
**Related Scenarios:** 1.1, 1.2, 1.5

---

### US-8: Search and Filter Assembly List

**Epic:** Assembly list and management UI  
**Priority:** Medium  
**Estimated Effort:** S  
**Requirements:** REQ-09  
**Video Reference:** `Assembly Creation requirements demo.mp4` 00:01:39 - 00:02:58  
**Jira Ref:** `FAB-323`  
**Jira Status:** `Published: FAB-323`

**As a** Corsa user responsible for defining assemblies  
**I want to** search for Assemblies by text in the side panel  
**So that** I can quickly find specific Assemblies in large projects without scrolling through the entire list

**Functional Summary:**
A search bar at the top of the Assemblies side panel allows generic text search across Assembly names and prefixes. The list filters in real-time as the user types. Clearing the search restores the full list. The search only filters the card list — it does not affect model visibility in the 3D Viewer.

**Acceptance Criteria:**

- Typing text in the search bar filters the Assembly card list in real-time (partial text match)
- Search matches across Assembly names (prefix + number)
- Clearing the search bar restores the full Assembly card list
- The search does NOT affect the visibility of elements in the 3D model
- Search works across Assemblies from multiple active models
- When no assemblies match the search criteria, a "No results found" message is displayed

**Constraints:** None  
**Dependencies:** US-7 (Assembly list panel)  
**DoR:** Assembly list panel implemented  
**DoD:** Search filters correctly; clear restores list; no model impact verified  
**Out of Scope:** Advanced filtering by Domain, Status, or date (managed by model filters)  
**Related Scenarios:** 1.3, 1.4

---

### US-9: Assembly Selection and Zoom-to-Fit

**Epic:** Assembly list and management UI  
**Priority:** High  
**Estimated Effort:** S  
**Requirements:** REQ-07  
**Video Reference:** `Assembly Creation requirements demo.mp4` 00:00:00 - 00:04:36  
**Jira Ref:** `FAB-324`  
**Jira Status:** `Published: FAB-324`

**As a** Workshop Superintendent  
**I want to** click an Assembly card in the side panel and have the 3D Viewer select and zoom to that Assembly  
**So that** I can quickly locate and inspect any Assembly within the model

**Functional Summary:**
Clicking an Assembly card in the side panel selects all parts of that Assembly in the 3D Viewer and automatically zooms the camera to fit the Assembly in view. This allows users to see the Assembly's physical location within the larger model.

**Acceptance Criteria:**

- Clicking an Assembly card selects the entire Assembly in the 3D Viewer
- The 3D Viewer automatically zooms to fit the selected Assembly
- The Assembly's location within the larger model is clearly visible after zoom
- Selection mode setting (US-17 Assemblies vs Parts) does not affect this card-click behavior

**Constraints:** None  
**Dependencies:** 3D Viewer zoom-to-fit API  
**DoR:** Assembly list panel implemented; 3D Viewer selection API available  
**DoD:** Click-to-zoom works for all Assemblies; camera position is appropriate  
**Out of Scope:** None  
**Related Scenarios:** 2.1

---

### US-10: Edit Existing Assembly

**Epic:** Assembly list and management UI  
**Priority:** High  
**Estimated Effort:** M  
**Requirements:** REQ-06, REQ-07  
**Video Reference:** `Assembly Creation requirements demo.mp4` 00:23:53 - 00:25:04  
**Jira Ref:** `FAB-325`  
**Jira Status:** `Published: FAB-325`

**As a** Corsa user responsible for defining assemblies  
**I want to** edit an existing Assembly by clicking the pencil icon, then add or remove parts and save or cancel my changes  
**So that** I can adjust Assembly boundaries as designs evolve without recreating from scratch

**Functional Summary:**
Hovering over an Assembly card reveals a pencil (edit) icon. Clicking it enters edit mode — similar to creation mode but with all existing parts pre-selected. The user can add unassigned parts or remove existing parts using all available selection methods. Save persists changes; Cancel reverts to the pre-edit state. Externally defined Assemblies (from Revit) are fully editable, unlike Connect2Fab which locked them.

**Acceptance Criteria:**

- Hovering over an Assembly card reveals a pencil (edit) icon
- Clicking the pencil icon enters edit mode with all Assembly parts selected in the 3D Viewer
- The 3D Viewer automatically zooms to fit the selected Assembly
- All selection methods (click, Ctrl+click, window, end-to-end, Tab) are available for adding parts
- It is only possible to add parts that do not already belong to an Assembly
- Parts can be removed from the Assembly in edit mode
- Clicking "Save" persists the membership changes and updates the card's part count and the 3D Viewer automatically updates to color new parts added to the assembly
- Clicking "Cancel" reverts all changes to the pre-edit state
- Assemblies originally defined in Revit are fully editable (not locked)

**Constraints:** No edit permission rules for current phase (assume always editable)  
**Dependencies:** US-1 (Assembly creation mode); ~~External Assembly import (US-19)~~  
**DoR:** Assembly creation mode implemented; edit NgRx action defined  
**DoD:** Edit flow works for local and imported Assemblies; save/cancel verified; unit tests pass  
**Out of Scope:** Edit permission rules based on fabrication status (future)  
**Related Scenarios:** 7.1, 7.2, 7.3, 7.4, 7.5

---

### US-11: Delete Assembly

**Epic:** Assembly list and management UI  
**Priority:** High  
**Estimated Effort:** S  
**Requirements:** REQ-08  
**Video Reference:** `Assembly Creation requirements demo.mp4` 00:25:04 - 00:26:15  
**Jira Ref:** `FAB-326`  
**Jira Status:** `Published: FAB-326`

**As a** Corsa user responsible for defining assemblies  
**I want to** delete an Assembly via the trash icon with a confirmation dialog  
**So that** I can remove incorrect or obsolete Assemblies and return their parts to the unassembled state

**Functional Summary:**
Hovering over an Assembly card reveals a trash can (delete) icon alongside the pencil icon. Clicking it shows a confirmation dialog referencing the Assembly name and warning that deletion is irreversible. Confirming deletes the Assembly, returns parts to the unassembled state, removes the card, and updates the 3D Viewer. Externally defined Assemblies (from Revit) can also be deleted.

**Acceptance Criteria:**

- Hovering over an Assembly card reveals a trash can (delete) icon
- Clicking the trash icon shows a confirmation dialog with the Assembly name and irreversibility warning
- Clicking "Delete" permanently deletes the Assembly
- All parts return to the unassembled state (selectable for new Assemblies)
- The Assembly card is removed from the side panel
- The 3D Viewer removes the Assembly's color coding from affected parts
- Clicking "Cancel" closes the dialog without deleting
- Assemblies originally defined in Revit can be deleted (not locked)

**Constraints:** Deletion is irreversible  
**Dependencies:** NgRx state for Assembly delete  
**DoR:** Assembly data model finalized; delete NgRx action defined  
**DoD:** Delete flow works for local and imported Assemblies; confirmation tested; 3D update verified  
**Out of Scope:** Soft-delete or undo functionality  
**Related Scenarios:** 8.1, 8.2, 8.3, 8.4, 8.5

---

### US-12: Material Group Display on Assembly Cards

**Epic:** Assembly list and management UI  
**Priority:** Low  
**Estimated Effort:** S  
**Requirements:** N/A — display layer  
**Video Reference:** `Assembly Creation requirements demo.mp4` 00:22:18 - 00:23:53  
**Jira Ref:** `FAB-327`  
**Jira Status:** `Published: FAB-327`

**As a** Workshop Superintendent  
**I want to** see material group chips on each Assembly card  
**So that** I can identify the material composition of each Assembly at a glance

**Functional Summary:**
When Assemblies contain parts imported from Revit with material data, the system maps each Revit material to a standard material group and displays the group(s) as chips on the Assembly card. Most Assemblies show a single material group chip; some may show multiple if parts span different material groups.

**Acceptance Criteria:**

- Assembly cards display material group chip(s) for Assemblies with Revit material data
- Most Assemblies show a single material group chip
- Assemblies spanning multiple material groups show multiple chips
- Material group chips are visually consistent with other chip/badge styling

**Constraints:** Depends on material-to-material group mapping being defined (separate user story)  
**Dependencies:** Material Group Assignment (US-5); Material-to-material group mapping configuration; Revit import pipeline (US-19)  
**DoR:** Material group assignment implemented (US-5); Material group mapping defined; Assembly import pipeline operational  
**DoD:** Chips render correctly; single and multi-group cases verified  
**Out of Scope:** Material group mapping configuration UI (separate user story)  
**Related Scenarios:** 6.3, 6.4

---

## FAB-315: Advanced 3D selection mechanics

> Advanced selection tools that accelerate part selection during Assembly creation, building on top of the core creation mode (FAB-112).  
> **Goals supported:** Streamline 3D Interaction & Management  
> **Related use cases:** Advanced 3D Selection  
> **Jira Epic:** FAB-315

### US-13: End-to-End Selection (Shift Key)

**Epic:** Advanced 3D selection mechanics  
**Priority:** High  
**Estimated Effort:** L  
**Requirements:** REQ-01  
**Video Reference:** `Assembly Creation requirements demo.mp4` 00:12:29 - 00:14:53  
**Jira Ref:** `FAB-328`  
**Jira Status:** `Published: FAB-328`

**As a** Corsa user responsible for defining assemblies  
**I want to** select a first and last part using Shift+click and have the system auto-select all connected parts between them  
**So that** I can rapidly define Assembly boundaries without clicking every individual element

**Functional Summary:**
When in Assembly creation mode, the user selects one part, then holds Shift and clicks a second part further along a connected run. The system identifies the connected path via the Revit model's connectivity data and selects all adjoining parts between the two points. If no connected path exists, only the first and last parts are selected without error.

The system resolves connectivity using a tiered approach: first by explicit Revit connection IDs, then by connection point proximity, then by bounding box adjacency as a fallback.  
Connection point proximity uses a configurable tolerance (default 10mm) with scoring based on direction alignment, size matching, and category compatibility.  
At tee/junction elements, the selection follows the main run (largest diameter path) rather than branching.  
If the model lacks explicit connection data (e.g., legacy or IFC models), the system falls back to spatial proximity with adaptive tolerances based on model quality.  
Selection stops at domain boundaries (e.g., does not cross from pipe to duct).

**Acceptance Criteria:**

- Holding Shift and clicking a second part selects all adjoining parts between the first and second selection points
- A temporary green toast appears on the selection controls dialog to report how many elements were selected
- The selection follows the connectivity defined in the Revit model
- If no connected path exists between the two parts, only the first and last parts are selected and a temporary red toast appears on the selection controls dialog to report "no path found between elements"
- The creation panel updates to reflect the total number of selected parts
- End-to-end selection works in combination with other selection methods (Ctrl+click, window select)

**Constraints:** Connectivity resolution accuracy depends on the quality of Revit model data. Models with explicit connection IDs (fabrication models) yield the highest accuracy. Standard Revit models fall back to spatial proximity with adaptive tolerances. Legacy/IFC models use bounding box adjacency as a last resort.  
**Dependencies:** Connected-routing API with 4-tier resolution (explicit IDs, connection point proximity, bounding box adjacency, system template matching); Run Builder for main-vs-branch classification at junctions  
**DoR:** Connected-routing API endpoint available; Assembly creation mode UI scaffolded  
**DoD:** Selection works for connected runs; no-path fallback verified; unit tests pass  
**Out of Scope:** Mobile/tablet selection controls (design pending)  
**Related Scenarios:** 4.3, 4.4

---

### US-14: Sequential Part Selection (Tab / Shift+Tab)

**Epic:** Advanced 3D selection mechanics  
**Priority:** High  
**Estimated Effort:** L  
**Requirements:** REQ-02  
**Video Reference:** `Assembly Creation requirements demo.mp4` 00:14:53 - 00:18:21  
**Jira Ref:** `FAB-329`  
**Jira Status:** `Published: FAB-329`

**As a** Corsa user responsible for defining assemblies  
**I want to** press Tab to grow my selection forward along the connected run and Shift+Tab to grow it backward, with undo-before-reverse behaviour when I change direction  
**So that** I can precisely extend an Assembly selection one part at a time in either direction from the initial part, and easily correct course if I started in the wrong direction

**Functional Summary:**
After selecting an initial part, pressing Tab adds the next adjoining part forward along the connected run. Shift+Tab adds the next adjoining part in the opposite direction (backward from the start of the selection chain). When the user reverses direction (e.g. presses Shift+Tab after growing forward with Tab), the system first undoes the previously grown elements one step at a time. Only after all prior growth in the original direction has been unwound does it begin growing in the new direction. When no more parts can be added in a direction, the system displays "End of run." The two directions work independently once the undo stack is cleared — the user can alternate between Tab and Shift+Tab to build the selection outward from both ends of the chain.

The system resolves connectivity using a tiered approach: first by explicit Revit connection IDs, then by connection point proximity, then by bounding box adjacency as a fallback.  
Connection point proximity uses a configurable tolerance (default 10mm) with scoring based on direction alignment, size matching, and category compatibility.  
At tee/junction elements, the selection follows the main run (largest diameter path) rather than branching.  
If the model lacks explicit connection data (e.g., legacy or IFC models), the system falls back to spatial proximity with adaptive tolerances based on model quality.  
Selection stops at domain boundaries (e.g., does not cross from pipe to duct).

**Acceptance Criteria:**

- Pressing Tab after selecting a part adds the next adjoining part forward along the connected run
  - Click part A → chain: A
  - Tab → chain: A, B (grow forward)
- Repeated Tab presses continue adding parts in the forward direction
  - Tab → chain: A, B, C (grow forward)
- Pressing Shift+Tab after forward growth first undoes the most recently added forward element (one per press)
  - Shift+Tab → chain: A, B (undo: remove C)
- Once all forward growth is undone, subsequent Shift+Tab presses grow the selection backward from the original starting element
  - Shift+Tab → chain: A (undo: remove B)
  - Shift+Tab → chain: Z, A (all undone, now grow backward)
- The same undo-before-reverse logic applies in the opposite direction (Tab undoes backward growth before growing forward)
- When the end of the connected run is reached in either direction, "End of run" is displayed and no further parts are added
- The creation panel and bottom-right dialog update to reflect the current selection count
- If the user makes a new click selection, the growth history resets

**Constraints:** Relies on standard Windows keyboard commands; mobile equivalents need separate design  
Connectivity resolution accuracy depends on the quality of Revit model data. Models with explicit connection IDs (fabrication models) yield the highest accuracy. Standard Revit models fall back to spatial proximity with adaptive tolerances. Legacy/IFC models use bounding box adjacency as a last resort.  
**Dependencies:** Connected-routing API with 4-tier resolution (explicit IDs, connection point proximity, bounding box adjacency, system template matching); Run Builder for main-vs-branch classification at junctions  
**DoR:** Connected-routing API endpoint available; Assembly creation mode UI scaffolded  
**DoD:** Tab/Shift+Tab selection works end-to-end; undo-before-reverse verified; end-of-run boundary tested; unit tests pass  
**Out of Scope:** Mobile device selection tools (design team to design corresponding controls)  
**Related Scenarios:** 4.5, 4.6, 4.7, 4.8

---

## FAB-113: Assembly 3D viewer interaction

> 3D Viewer display and interaction stories: colorization, tags, selection modes, and bounding box visualization.  
> **Goals supported:** Streamline 3D Interaction & Management  
> **Origin:** Covers scenarios from extraction categories: Assembly Selection & Display Settings, Color Assignment & Material Groups.  
> **Jira Epic:** FAB-113

### US-15: Colorize Assemblies

**Epic:** Assembly 3D viewer interaction  
**Priority:** Medium  
**Estimated Effort:** S  
**Requirements:** REQ-07  
**Video Reference:** `Assembly Creation requirements demo.mp4` 00:02:58 - 00:04:36  
**Jira Ref:** `FAB-330`  
**Jira Status:** `Published: FAB-330`

**As a** Corsa user responsible for defining assemblies  
**I want to** toggle colorize mode via the settings cog on the Assemblies side panel  
**So that** I can visually distinguish Assemblies in the 3D Viewer by their assigned color

**Functional Summary:**
The settings cog on the Assemblies side panel includes a "Colorize" toggle. When enabled, all parts belonging to an Assembly are color-coded in the 3D Viewer using the Assembly's assigned color from the ASSEMBLY_COLORS palette. When disabled, all parts return to their default material appearance. The setting persists between user sessions.

**Acceptance Criteria:**

- Settings cog on the Assemblies panel includes the "Colorize" toggle
- Toggling "Colorize" on color-codes all Assembly parts by their assigned color in the 3D Viewer
- Toggling "Colorize" off returns all parts to their default appearance
- Parts that are not assigned to an Assembly are not affected by the colorize toggle
- The setting persists between user sessions

**Constraints:** None  
**Dependencies:** 3D Viewer color overlay API; ASSEMBLY_COLORS palette (US-4)  
**DoR:** 3D Viewer color overlay API available; Assembly data includes color assignments  
**DoD:** Colorize toggle works correctly; persistence verified across sessions; dark mode tested  
**Out of Scope:** Assembly Tags (US-16); Selection Mode (US-17)  
**Related Scenarios:** 2.2, 2.3

---

### US-16: Assembly Tags in 3D Viewer

**Epic:** Assembly 3D viewer interaction  
**Priority:** Medium  
**Estimated Effort:** S  
**Requirements:** REQ-07  
**Video Reference:** `Assembly Creation requirements demo.mp4` 00:04:36 - 00:05:48  
**Jira Ref:** `FAB-331`  
**Jira Status:** `Published: FAB-331`

**As a** Corsa user responsible for defining assemblies  
**I want to** toggle Assembly tags via the settings cog on the Assemblies side panel  
**So that** I can see identification labels for each Assembly directly in the 3D Viewer

**Functional Summary:**
The settings cog on the Assemblies side panel includes an "Assembly Tags" toggle. When enabled, identification labels (Assembly name/prefix+number) are rendered in the 3D Viewer at the centroid of each Assembly's bounding box. When disabled, the labels are hidden. The setting persists between user sessions.

**Acceptance Criteria:**

- Settings cog on the Assemblies panel includes the "Assembly Tags" toggle
- Toggling "Assembly Tags" on shows identification labels for each Assembly in the 3D Viewer
- Labels are positioned at the centroid of each Assembly's bounding box, laid out to avoid overlapping or intersecting with other tags so they are readable at the current view angle
- When the user rotates, pans, or moves the camera, tags are temporarily hidden during the movement
- Once the camera settles at its new position, tags are redrawn with layout recalculated for the new view angle
- Toggling "Assembly Tags" off hides the labels
- The setting persists between user sessions

**Constraints:** None  
**Dependencies:** 3D Viewer tag rendering API  
**DoR:** 3D Viewer tag rendering API available; Assembly data includes names  
**DoD:** Tags toggle correctly; label positioning verified; persistence verified across sessions; dark mode tested  
**Out of Scope:** Colorize (US-15); Selection Mode (US-17)  
**Related Scenarios:** 2.4, 2.5

---

### US-17: Assembly vs Parts Selection Mode

**Epic:** Assembly 3D viewer interaction  
**Priority:** Medium  
**Estimated Effort:** S  
**Requirements:** REQ-07  
**Video Reference:** `Assembly Creation requirements demo.mp4` 00:05:48 - 00:07:29  
**Jira Ref:** `FAB-332`  
**Jira Status:** `Published: FAB-332`

**As a** Corsa user responsible for defining assemblies  
**I want to** switch between Assembly and Parts selection modes via the settings cog  
**So that** I can choose whether clicking a part in the 3D Viewer selects the entire Assembly or just that individual element

**Functional Summary:**
The settings cog on the Assemblies side panel includes a selection mode toggle. In "Assemblies" mode (default), clicking any part that belongs to an Assembly selects all parts of that Assembly. In "Parts" mode, clicking a part selects only that individual element regardless of Assembly membership. The setting persists between user sessions.

**Acceptance Criteria:**

- Settings cog includes a selection mode toggle with "Assemblies" and "Parts" options
- Selection mode "Assemblies" (default): clicking one part selects all parts belonging to the parent Assembly
- Selection mode "Parts": clicking a part selects only that individual element
- Active selection mode should work for both click and window/area selection functions
- The setting persists between user sessions

**Constraints:** None  
**Dependencies:** 3D Viewer selection API  
**DoR:** 3D Viewer selection API available; Assembly membership data accessible  
**DoD:** Both selection modes work correctly; default verified; persistence verified across sessions  
**Out of Scope:** Work Package selection mode (visible but out of scope); Colorize (US-15); Assembly Tags (US-16)  
**Related Scenarios:** 2.6, 2.7

---

### US-18: Visual Bounding Box Display

**Epic:** Assembly 3D viewer interaction  
**Priority:** Medium  
**Estimated Effort:** S  
**Requirements:** N/A — display layer  
**Video Reference:** `Assembly Creation requirements demo.mp4` 00:08:49 - 00:20:55  
**Jira Ref:** `FAB-333`  
**Jira Status:** `Published: FAB-333`

**As a** Corsa user responsible for defining assemblies  
**I want to** see a visual bounding box rendered around my selected parts in the 3D Viewer during Assembly creation and edit, with the ability to toggle it on and off  
**So that** I can visually gauge the spatial extent of the Assembly in 3D space

**Functional Summary:**
During Assembly creation and edit modes, a semi-transparent ghosted bounding box is rendered in the 3D Viewer around the currently selected parts, showing metric dimensions. The bounding box is displayed by default and updates in real-time as parts are added or removed. The user can toggle the visual bounding box off (dimensions remain available in the creation panel via US-6) and back on.

**Acceptance Criteria:**

- A ghosted (semi-transparent) visual bounding box is displayed around the selected parts in the 3D Viewer by default
- The bounding box shows metric dimensions (length, width, height)
- The bounding box updates in real-time as parts are added or removed from the selection
- The user can toggle the visual bounding box off; dimensions remain in the creation panel (US-6)
- The user can toggle the visual bounding box back on
- The bounding box is visible during assembly creation and edit modes

**Constraints:** None  
**Dependencies:** 3D Viewer bounding box rendering API; Assembly creation mode implemented (US-1)  
**DoR:** 3D Viewer bounding box API available; Assembly creation mode implemented  
**DoD:** Bounding box renders correctly around selection; toggle works; dimensions match panel values; metric units verified  
**Out of Scope:** Panel-only dimension display (covered by US-6)  
**Related Scenarios:** 5.2, 5.3, 5.4

---

## FAB-115: Bidirectional Revit Sync

> Background sync pipeline to push/pull Assembly GUIDs, tags, statuses, and deletions between Corsa and Revit.  
> **Goals supported:** Establish Single Source of Truth, Eliminate Manual Workarounds  
> **Related use cases:** Bidirectional Sync  
> **Jira Epic:** FAB-115

### US-19: Import Assemblies from Revit

**Epic:** Bidirectional Revit Sync  
**Priority:** High  
**Estimated Effort:** XL  
**Requirements:** REQ-12  
**Video Reference:** `Assembly Creation requirements demo.mp4` 00:26:15 - 00:29:40  
**Jira Ref:** `FAB-334`  
**Jira Status:** `Published: FAB-334`

**As a** VDC Coordinator  
**I want to** have Assemblies defined in Revit automatically created in Corsa when the model is ingested  
**So that** Assembly assignments made by the VDC team in Revit are honored and visible in the web viewer

**Functional Summary:**
When a Revit model containing Assembly (spool) assignments is published to Corsa, the ingestion process automatically creates corresponding Assembly entities. Each imported Assembly is populated with its parts, assigned a color from the standard palette, and appears in the Assemblies side panel as a fully editable card — unlike Connect2Fab which locked externally defined Assemblies.

**Acceptance Criteria:**

- Assemblies defined in Revit are automatically created in Corsa during model ingestion
- Each imported Assembly is populated with its corresponding Revit parts
- Each imported Assembly is assigned a color from the ASSEMBLY_COLORS palette
- Imported Assemblies appear as standard cards in the side panel, distinguishable from local ones with a "Revit" badge
- Imported Assemblies are fully editable and deletable (not locked)

**Constraints:** Depends on Revit model data structure and Revit API stability  
**Dependencies:** Revit add-in support for Assembly metadata export  
**DoR:** Revit data schema for Assembly export defined; ingestion pipeline accessible  
**DoD:** Import creates correct Assemblies; parts mapped accurately; colors assigned; edit/delete verified  
**Out of Scope:** Conflict resolution for simultaneous edits in Revit and Corsa  
**Related Scenarios:** 9.1, 9.2, 9.3

---

### US-20: Spike — Revit Write-Back Investigation

**Epic:** Bidirectional Revit Sync  
**Priority:** High  
**Estimated Effort:** Spike (timeboxed)  
**Requirements:** REQ-12, REQ-13  
**Video Reference:** N/A — research spike  
**Jira Ref:** `FAB-335`  
**Jira Status:** `Published: FAB-335`

**As a** engineering team  
**I want to** investigate the available options for writing Assembly changes back to Revit and understand how changes will be sent and reviewed before being applied  
**So that** we can fully define the technical requirements and approach for US-21 (Push Assembly Changes to Revit)

**Functional Summary:**
This is a technical research spike to de-risk the Revit write-back capability before committing to implementation. The investigation should produce a recommendation document covering API options, change review workflow, and sync mechanism feasibility, enabling the team to finalize the requirements and acceptance criteria for US-21.

**Scope / Questions to Investigate:**

1. **API Options:** Investigate the best way to write changes back to Revit — specifically comparing the standard Revit API versus the Forge/APS platform, and the implications of each (e.g., whether the Revit model must be open for changes to be applied, silent vs. interactive application, licensing constraints)
2. **Change Review Process:** Determine how changes (such as assembly membership edits, material group updates, or deletions made in Corsa) will be sent to Revit and how they will be reviewed on the Revit side before being applied — including whether a diff/preview is feasible
3. **Sync Mechanism:** Although the team discussed a manually initiated sync button, investigate the technical feasibility of this approach and clarify whether background/automatic sync is viable as an option
4. **Data Mapping:** Confirm which Assembly properties can be round-tripped (GUIDs, names, membership, tags, statuses, material groups) and identify any that are read-only or require special handling
5. **Conflict Resolution:** Identify potential conflict scenarios (e.g., Assembly edited in both Corsa and Revit simultaneously) and document recommended resolution strategies

**Deliverables:**

- Recommendation document comparing API options with pros/cons
- Sequence diagram showing the proposed change review workflow (Corsa → Revit)
- Technical feasibility assessment of manually-triggered vs. automatic sync
- List of round-trippable properties and any limitations
- Identified risks and open questions for product review

**Constraints:** Timeboxed spike — agree on duration with team lead before starting  
**Dependencies:** Access to Revit API documentation; Revit add-in development environment  
**DoR:** Spike timeboxed and approved by team lead; Revit dev environment available  
**DoD:** Recommendation document reviewed by engineering and product; decision on API approach agreed; US-21 requirements updated based on findings  
**Out of Scope:** Actual implementation of write-back (that's US-21)  
**Related Scenarios:** 9.4, 9.5

---

### US-21: Push Assembly Changes to Revit (Corsa → Revit)

**Epic:** Bidirectional Revit Sync  
**Priority:** High  
**Estimated Effort:** XL  
**Requirements:** REQ-12, REQ-13  
**Video Reference:** `Assembly Creation requirements demo.mp4` 00:27:46 - 00:29:40  
**Jira Ref:** `FAB-336`  
**Jira Status:** `Published: FAB-336`

**As a** VDC Coordinator  
**I want to** have all Assembly assignments, edits, and deletions made in Corsa automatically synced back to the Revit model  
**So that** the VDC team can consume up-to-date Assembly data in Revit without relying on Dynamo scripts or CSV exports

**Functional Summary:**
The system maintains bidirectional sync between Corsa and Revit. When Assemblies are created, modified (membership, rename), or deleted in Corsa, these changes are pushed back to the Revit model in the background. This works regardless of whether Assemblies were originally defined in Revit or created entirely in Corsa. The VDC team can then consume the Assembly assignment data for documentation and reference.

**Acceptance Criteria:**

- New Assemblies created in Corsa are synced to the Revit model with GUIDs, tags, and membership
- Membership changes (add/remove parts) in Corsa are synced to Revit
- Assembly deletions in Corsa clear the corresponding Assembly parameters in Revit
- Deleted Assembly elements in Revit return to an unassigned state
- Sync works for both Revit-originated and Corsa-originated Assemblies
- Sync operates in the background without blocking the user

**Constraints:** Requires Revit add-in support for write-back operations; "last-write-wins" conflict resolution TBD  
**Dependencies:** Revit Write-Back Investigation spike (US-20); Revit API for write-back; US-19 (import pipeline established)  
**DoR:** Spike (US-20) completed and API approach agreed; Sync API contract defined; Revit write-back endpoint available  
**DoD:** Full round-trip sync verified (create, edit, delete); sync logs available for troubleshooting  
**Out of Scope:** Conflict resolution UI for simultaneous Revit/Corsa edits; offline sync  
**Related Scenarios:** 9.4, 9.5

---

## Summary


| #         | User Story                                         | Epic                            | Persona                 | Priority | Requirements           | Scenarios | Jira Ref         | Jira Status        |
| --------- | -------------------------------------------------- | ------------------------------- | ----------------------- | -------- | ---------------------- | --------- | ---------------- | ------------------ |
| US-1      | Create Assembly with Prefix and Number             | Defining assemblies (spooling)  | VDC Coordinator         | High     | REQ-03, REQ-04, REQ-05 | 8         | FAB-316          | Published: FAB-316 |
| US-2      | Assembly Creation Mode Part Isolation              | Defining assemblies (spooling)  | VDC Coordinator         | High     | REQ-03                 | 1         | FAB-317          | Published: FAB-317 |
| US-3      | Standard and Multi-Select in Creation Mode         | Defining assemblies (spooling)  | VDC Coordinator         | High     | REQ-01                 | 4         | FAB-318          | Published: FAB-318 |
| US-4      | Automatic Color Assignment                         | Defining assemblies (spooling)  | VDC Coordinator         | High     | REQ-05                 | 2         | FAB-319          | Published: FAB-319 |
| US-5      | Material Group Assignment During Assembly Creation | Defining assemblies (spooling)  | VDC Coordinator         | Medium   | N/A                    | TBD       | FAB-320          | Published: FAB-320 |
| US-6      | Assembly Information Display                       | Defining assemblies (spooling)  | VDC Coordinator         | Medium   | N/A                    | 1         | FAB-321          | Published: FAB-321 |
| US-7      | View Assembly List and Cards                       | Assembly list and management UI | VDC Coordinator         | High     | REQ-09                 | 3         | FAB-322          | Published: FAB-322 |
| US-8      | Search and Filter Assembly List                    | Assembly list and management UI | VDC Coordinator         | Medium   | REQ-09                 | 2         | FAB-323          | Published: FAB-323 |
| US-9      | Assembly Selection and Zoom-to-Fit                 | Assembly list and management UI | Workshop Superintendent | High     | REQ-07                 | 1         | FAB-324          | Published: FAB-324 |
| US-10     | Edit Existing Assembly                             | Assembly list and management UI | VDC Coordinator         | High     | REQ-06, REQ-07         | 5         | FAB-325          | Published: FAB-325 |
| US-11     | Delete Assembly                                    | Assembly list and management UI | VDC Coordinator         | High     | REQ-08                 | 5         | FAB-326          | Published: FAB-326 |
| US-12     | Material Group Display on Assembly Cards           | Assembly list and management UI | Workshop Superintendent | Low      | N/A                    | 2         | FAB-327          | Published: FAB-327 |
| US-13     | End-to-End Selection (Shift Key)                   | Advanced 3D selection mechanics | VDC Coordinator         | High     | REQ-01                 | 2         | FAB-328          | Published: FAB-328 |
| US-14     | Sequential Part Selection (Tab / Shift+Tab)        | Advanced 3D selection mechanics | VDC Coordinator         | High     | REQ-02                 | 4         | FAB-329          | Published: FAB-329 |
| US-15     | Colorize Assemblies                                | Assembly 3D viewer interaction  | VDC Coordinator         | Medium   | REQ-07                 | 2         | FAB-330          | Published: FAB-330 |
| US-16     | Assembly Tags in 3D Viewer                         | Assembly 3D viewer interaction  | VDC Coordinator         | Medium   | REQ-07                 | 2         | FAB-331          | Published: FAB-331 |
| US-17     | Assembly vs Parts Selection Mode                   | Assembly 3D viewer interaction  | VDC Coordinator         | Medium   | REQ-07                 | 2         | FAB-332          | Published: FAB-332 |
| US-18     | Visual Bounding Box Display                        | Assembly 3D viewer interaction  | VDC Coordinator         | Medium   | N/A                    | 3         | FAB-333          | Published: FAB-333 |
| US-19     | Import Assemblies from Revit                       | Bidirectional Revit Sync        | VDC Coordinator         | High     | REQ-12                 | 3         | FAB-334          | Published: FAB-334 |
| US-20     | Spike — Revit Write-Back Investigation             | Bidirectional Revit Sync        | Engineering Team        | High     | REQ-12, REQ-13         | —         | FAB-335          | Published: FAB-335 |
| US-21     | Push Assembly Changes to Revit                     | Bidirectional Revit Sync        | VDC Coordinator         | High     | REQ-12, REQ-13         | 2         | FAB-336          | Published: FAB-336 |
| **Total** |                                                    |                                 |                         |          |                        | **54+**   |                  |                    |


### Epic Coverage


| Epic                            | Source   | Jira Epic | Stories                               | Total Scenarios | Priority Breakdown      |
| ------------------------------- | -------- | --------- | ------------------------------------- | --------------- | ----------------------- |
| Defining assemblies (spooling)  | FRD      | FAB-112   | US-1, US-2, US-3, US-4, US-5, US-6    | 16+             | 4 High, 2 Medium        |
| Assembly list and management UI | Proposed | FAB-314   | US-7, US-8, US-9, US-10, US-11, US-12 | 18              | 4 High, 1 Medium, 1 Low |
| Advanced 3D selection mechanics | Proposed | FAB-315   | US-13, US-14                          | 6               | 2 High                  |
| Assembly 3D viewer interaction  | FRD      | FAB-113   | US-15, US-16, US-17, US-18            | 9               | 4 Medium                |
| Bidirectional Revit Sync        | FRD      | FAB-115   | US-19, US-20, US-21                   | 5               | 3 High                  |


> Proposed epics (FAB-314, FAB-315) have been created in Jira and linked to FAB-111 (Assembly Management feature).

### Requirements Traceability


| Requirement | Description                                             | Stories                                                                                                           |
| ----------- | ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| REQ-01      | Connected-routing selection (first click, last click)   | US-3, US-13                                                                                                       |
| REQ-02      | Hover and tab mechanics                                 | US-14                                                                                                             |
| REQ-03      | Disable Create/Save when no elements selected           | US-1, US-2                                                                                                        |
| REQ-04      | Idempotent Assembly entity with unique ID, Name, Domain | US-1                                                                                                              |
| REQ-05      | Auto-assign color from ASSEMBLY_COLORS palette          | US-1, US-4                                                                                                        |
| REQ-06      | Edit Name and Domain of existing Assembly               | US-10                                                                                                             |
| REQ-07      | Edit membership of existing Assembly                    | US-9, US-10, US-15, US-16, US-17                                                                                  |
| REQ-08      | Delete Assembly                                         | US-11                                                                                                             |
| REQ-09      | List filtering (Domain, Status, Name search)            | US-7, US-8                                                                                                        |
| REQ-10      | Update AssemblyStatusType                               | *Deferred — not detailed in transcript; status badge visible on cards but update workflow not described*          |
| REQ-11      | Full keyboard navigation in Assembly list               | *Partially covered — Tab/Shift+Tab for 3D selection (US-14); list-level keyboard nav not described in transcript* |
| REQ-12      | Bidirectional sync (GUIDs, tags, statuses, membership)  | US-19, US-21                                                                                                      |
| REQ-13      | Sync deletions to Revit                                 | US-21                                                                                                             |


---

## Personas

### Site Superintendent

- **Role:** Determines how assemblies are grouped and work packages are structured; plans fabrication delivery for optimal field installation. May also perform 3D model spooling directly.
- **Primary Goals:** Define assembly grouping strategy; ensure work packages are structured for efficient field installation
- **Key Features:** Assembly creation mode, work package creation, advanced 3D selection, Assembly tags in 3D, zoom-to-fit

### VDC Coordinator

- **Role:** Translates 2D designs into 3D models, manages design changes. Executes assembly definition and spooling in the 3D viewer, often under Site Superintendent direction.
- **Primary Goals:** Create accurate spool maps; maintain data integrity between Corsa and Revit
- **Key Features:** Assembly creation mode, advanced 3D selection, bidirectional Revit sync, edit/delete Assemblies

### Workshop Superintendent

- **Role:** Organizes fabrication schedule across projects and shops. Reviews assembly composition and material groups; consumes work packages on the shop floor.
- **Primary Goals:** Track fabrication statuses; understand Assembly composition and materials
- **Key Features:** Assembly list viewing, material group display, status badges, zoom-to-fit

---

## Priority Guidelines


| FRD Priority | Story Priority | Meaning                                         |
| ------------ | -------------- | ----------------------------------------------- |
| P0           | High           | Core functionality required for basic operation |
| P1           | Medium         | Enhances productivity and workflow efficiency   |
| P2           | Low            | Nice-to-have features that improve UX           |


---

**Next step:** All 21 stories published to Jira (FAB-316 through FAB-336). Stories are ready for sprint planning and implementation.