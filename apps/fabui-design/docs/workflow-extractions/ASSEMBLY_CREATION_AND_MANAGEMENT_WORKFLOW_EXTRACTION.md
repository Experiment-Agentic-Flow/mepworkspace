# Assembly Creation & Management Workflow Extraction

**Purpose:** Source document for user story generation  
**Detail Level:** Granular (step-by-step UI interactions)  
**Format:** Gherkin-style scenarios  
**Source:** Derived from requirements recording by Ian Struthers (2026-03-19) and FRD  
**Recording:** `Assembly Creation requirements demo.mp4`  
**Transcript:** `Assembly Creation requirements demo.docx`  
**FRD:** `docs/frds/ASSEMBLY_CREATION_AND_MANAGEMENT_FRD.md`

---

## Table of Contents

> Categories are ordered by implementation dependency (Foundation → Core → Enhanced → Display → Sync). Scenario numbers are unchanged from the original extraction.

### Foundation

3. [Assembly Creation Mode](#3-assembly-creation-mode)
4. [Color Assignment & Material Groups](#6-color-assignment--material-groups)

### Core

1. [View Assembly List & Search](#1-view-assembly-list--search)
2. [Edit Existing Assembly](#7-edit-existing-assembly)
3. [Delete Assembly](#8-delete-assembly)

### Enhanced Selection

4. [Advanced 3D Selection Mechanics](#4-advanced-3d-selection-mechanics)

### Display

2. [Assembly Selection & Display Settings](#2-assembly-selection--display-settings)
3. [Assembly Information Display](#5-assembly-information-display)

### Sync

9. [External Assembly Import & Bidirectional Sync](#9-external-assembly-import--bidirectional-sync)

---

# Foundation

---

## 3. ASSEMBLY CREATION MODE

### Flow Diagram

```mermaid
flowchart LR
    SidePanel["Assemblies Side Panel"] -->|"Click 'New Assembly'"| CreationMode["Creation Mode"]
    CreationMode -->|"Existing assembly parts lowlighted"| SelectParts["Select parts in 3D"]
    SelectParts -->|"Min 1 part selected"| Dialog["Creation Dialog (prefix, number)"]
    Dialog -->|"'Create and Continue'"| Created["Assembly created, parts ghosted with assembly color"]
    Created -->|"Next number auto-incremented"| SelectParts
    Dialog -->|"'Cancel'"| SidePanel
```

### 3.1 Enter Assembly Creation Mode

<!-- REQ-03 -->

```gherkin
GIVEN the Assemblies side panel is open
WHEN I click the "New Assembly" button
THEN the system enters Assembly creation mode
AND all parts already belonging to an existing Assembly are lowlighted and made unselectable in the 3D Viewer
AND only unassigned parts remain selectable
```

### 3.2 Select Parts via Click

<!-- REQ-03 -->

```gherkin
GIVEN I am in Assembly creation mode
AND no parts have been selected yet
WHEN I click on an unassigned part in the 3D Viewer
THEN the part is selected and visually highlighted
AND a creation dialog appears with selection options and input fields
```

### 3.3 Multi-Select Parts with Ctrl+Click

```gherkin
GIVEN I am in Assembly creation mode
AND one or more parts are already selected
WHEN I hold down the Ctrl key and click additional unassigned parts
THEN each clicked part is added to the current selection
AND the selection count updates in the creation panel
```

### 3.4 Enter Assembly Prefix

<!-- REQ-04 -->

```gherkin
GIVEN the Assembly creation dialog is displayed
WHEN I click the "Prefix" input field and begin typing
THEN a searchable dropdown of existing prefixes for the project is displayed
AND the system recalls and suggests the last-used prefix
AND I can select an existing prefix or enter a new one
```

### 3.5 Auto-Increment Assembly Number

<!-- REQ-04 -->

```gherkin
GIVEN the Assembly creation dialog is displayed
AND I have entered or selected a prefix (e.g., "MP")
WHEN I view the "Number" field
THEN the number automatically populates with the next sequential number for that prefix within the project
AND the prefix + number combination must be unique for the project
```

### 3.6 Change Prefix Resets Number

<!-- REQ-04 -->

```gherkin
GIVEN the Assembly creation dialog is displayed
AND I have a prefix "MP" with auto-populated number "5"
WHEN I change the prefix to "SP"
THEN the Number field recalculates to the next sequential number for the "SP" prefix
AND if no Assemblies exist with prefix "SP", the number resets to "1"
```

### 3.7 Minimum Selection Validation

<!-- REQ-03 -->

```gherkin
GIVEN I am in Assembly creation mode
AND no parts have been selected
WHEN I view the creation dialog
THEN the "Create and Continue" button is disabled
AND an informational message indicates that at least one part must be selected
```

### 3.8 Create Assembly and Continue

<!-- REQ-04, REQ-05 -->

```gherkin
GIVEN I am in Assembly creation mode
AND I have selected one or more parts
AND I have entered a valid prefix and number
WHEN I click the "Create and Continue" button
THEN the new Assembly is created with the specified prefix, number, and selected parts
AND the Assembly is assigned the next color from the predefined ASSEMBLY_COLORS palette
AND the newly created parts transition to a transparent ghost state in the 3D Viewer (visible at 25% opacity in the Assembly's assigned color, unselectable)
AND the Number field auto-increments to the next sequential number for the current prefix
AND I remain in Assembly creation mode to create the next Assembly
```

### 3.9 Cancel Assembly Creation

```gherkin
GIVEN I am in Assembly creation mode
WHEN I click the "Cancel" button
THEN the current Assembly creation is cancelled
AND no Assembly is created
AND the system exits creation mode
AND the default Assemblies side panel view is restored showing all Assembly cards
```

---

## 6. COLOR ASSIGNMENT & MATERIAL GROUPS

### Flow Diagram

```mermaid
flowchart LR
    CreateAssembly["Assembly Created"] -->|"System assigns color"| ColorAssigned["Color from predefined palette"]
    ColorAssigned -->|"Color bar on card"| CardDisplay["Card shows color bar"]
    ColorAssigned -->|"Colorize mode on"| ModelColor["3D parts colored"]
    RevitImport["Parts imported from Revit"] -->|"Material mapped"| MaterialGroup["Material Group assigned to Assembly"]
    MaterialGroup -->|"Chips on card"| CardChips["Material group chips displayed"]
```

### 6.1 Automatic Color Assignment on Creation

<!-- REQ-05 -->

```gherkin
GIVEN I am in Assembly creation mode
AND I have selected parts and entered a valid prefix and number
WHEN I click "Create and Continue" (or save the Assembly)
THEN the system assigns the next color from the predefined ASSEMBLY_COLORS palette following a specific sequence
AND the sequence is designed so that sequentially created Assemblies have distinguishable colors from their neighbors
AND if all predefined colors are exhausted, the system falls back to a random color
```

### 6.2 View Assembly Color in List

```gherkin
GIVEN the Assemblies side panel is open with existing Assemblies
WHEN I view an Assembly card
THEN a color bar is displayed on the left side of the card
AND the color corresponds to how that Assembly's parts are highlighted in the 3D model
```

### 6.3 View Material Group Chips

```gherkin
GIVEN the Assemblies side panel is open with existing Assemblies
AND Assemblies contain parts imported from Revit with material data
WHEN I view an Assembly card
THEN I can see chips representing the material group(s) that the Assembly is comprised of
AND most Assemblies will show a single material group chip
AND some Assemblies may show multiple material group chips if parts span different material groups
```

### 6.4 Material-to-Material Group Mapping (Separate User Story)

```gherkin
GIVEN parts are imported from Revit with material data
WHEN the system processes the import
THEN each material is mapped to a standard set of material groups
AND the material group(s) are automatically assigned to the Assembly
BUT the detailed definition of material-to-material group mappings is a separate user story
```

---

# Core

---

## 1. VIEW ASSEMBLY LIST & SEARCH

### Flow Diagram

```mermaid
flowchart LR
    Viewer3D["3D Model Viewer"] -->|"Click assemblies icon"| SidePanel["Assemblies Side Panel"]
    SidePanel -->|"View assembly cards"| Cards["Assembly Cards (name, parts, status, color)"]
    SidePanel -->|"Type in search bar"| FilteredList["Filtered Assembly List"]
    FilteredList -->|"Clear search"| Cards
```

### 1.1 Open Assembly Side Panel

<!-- REQ-09 -->

```gherkin
GIVEN I am viewing the 3D Model Viewer with at least one model turned on
WHEN I click the "Assemblies" icon on the right-hand menu
THEN the Assemblies side panel opens on the right side of the screen
AND the panel displays any existing Assemblies for the active model(s) as cards
```

### 1.2 View Assembly Card Information

```gherkin
GIVEN the Assemblies side panel is open with existing Assemblies
WHEN I view an Assembly card
THEN I can see the Assembly name
AND I can see how many parts belong to the Assembly
AND I can see the Assembly status as a badge or chip
AND I can see chips for the material group(s) the Assembly is comprised of
AND I can see a color bar on the left side of the card corresponding to the Assembly's color in the 3D model
```

### 1.3 Search Assemblies by Text

<!-- REQ-09 -->

```gherkin
GIVEN the Assemblies side panel is open with Assemblies loaded
WHEN I type text into the search bar at the top of the Assemblies panel (e.g., "MP")
THEN the list of Assembly cards filters to show only Assemblies matching the search text (partial text match)
AND the search is a generic text search across Assembly names and prefixes
AND the search does NOT affect the visibility of elements in the 3D model
```

### 1.4 Clear Assembly Search

<!-- REQ-09 -->

```gherkin
GIVEN I have entered search text and the Assembly list is showing filtered results
WHEN I clear the search bar
THEN the full list of Assembly cards is displayed again
```

### 1.5 View Empty State

```gherkin
GIVEN the Assemblies side panel is open
AND no Assemblies exist for the active model(s)
WHEN I view the panel
THEN an empty state is displayed
AND the "New Assembly" button is available to create the first Assembly
```

---

## 7. EDIT EXISTING ASSEMBLY

### Flow Diagram

```mermaid
flowchart LR
    AssemblyCard["Assembly Card (hover)"] -->|"Click pencil icon"| EditMode["Edit Mode (creation mode with parts pre-selected)"]
    EditMode -->|"Add/remove parts"| Modified["Assembly membership modified"]
    Modified -->|"Click 'Save'"| Saved["Changes persisted"]
    Modified -->|"Click 'Cancel'"| Reverted["Changes undone, return to panel"]
```

### 7.1 Enter Edit Mode

<!-- REQ-06, REQ-07 -->

```gherkin
GIVEN the Assemblies side panel is open with existing Assemblies
WHEN I hover over an Assembly card
THEN a pencil (edit) icon appears on the card
```

### 7.2 Open Assembly for Editing

<!-- REQ-06, REQ-07 -->

```gherkin
GIVEN the pencil icon is visible on an Assembly card
WHEN I click the pencil icon
THEN the system enters edit mode for that Assembly
AND all parts belonging to the Assembly are selected and highlighted in the 3D Viewer
AND the view is similar to Assembly creation mode but in an edit state
AND I can add unassigned parts to the Assembly using all available selection methods
AND I can remove parts from the Assembly
```

### 7.3 Save Assembly Edits

<!-- REQ-06, REQ-07 -->

```gherkin
GIVEN I am in edit mode for an existing Assembly
AND I have added or removed parts
WHEN I click the "Save" button
THEN the changes to the Assembly membership are persisted
AND the Assembly card in the side panel updates to reflect the new part count
AND the system returns to the default Assemblies side panel view
```

### 7.4 Cancel Assembly Edits

```gherkin
GIVEN I am in edit mode for an existing Assembly
AND I have made changes to the Assembly membership
WHEN I click the "Cancel" button
THEN all changes are undone (the Assembly reverts to its state before editing)
AND the system returns to the default Assemblies side panel view
```

### 7.5 Edit Externally Defined Assemblies

<!-- REQ-06, REQ-07 -->

```gherkin
GIVEN an Assembly was originally defined in external authoring software (e.g., Revit)
AND the Assembly has been imported into Corsa
WHEN I hover over the Assembly card and click the pencil icon
THEN the Assembly opens for editing with full functionality
AND I can add or remove parts just like a locally created Assembly
AND the system does NOT lock externally defined Assemblies from editing (unlike Connect2Fab)
```

---

## 8. DELETE ASSEMBLY

### Flow Diagram

```mermaid
flowchart LR
    AssemblyCard["Assembly Card (hover)"] -->|"Click trash icon"| ConfirmDialog["Confirmation Dialog"]
    ConfirmDialog -->|"Click 'Delete'"| Deleted["Assembly deleted, parts return to unassembled state"]
    ConfirmDialog -->|"Click 'Cancel'"| AssemblyCard
```

### 8.1 Show Delete Icon on Hover

<!-- REQ-08 -->

```gherkin
GIVEN the Assemblies side panel is open with existing Assemblies
WHEN I hover over an Assembly card
THEN a trash can (delete) icon appears on the card alongside the pencil icon
```

### 8.2 Confirm Assembly Deletion

<!-- REQ-08 -->

```gherkin
GIVEN the trash can icon is visible on an Assembly card
WHEN I click the trash can icon
THEN a confirmation dialog appears
AND the dialog references the Assembly name
AND the dialog states that the deletion is irreversible
AND the dialog offers "Cancel" and "Delete" buttons
```

### 8.3 Execute Assembly Deletion

<!-- REQ-08 -->

```gherkin
GIVEN the deletion confirmation dialog is displayed
WHEN I click the "Delete" button
THEN the Assembly is permanently deleted
AND all parts that belonged to the Assembly return to the unassembled state (selectable for new Assemblies)
AND the Assembly card is removed from the side panel list
AND the 3D Viewer updates to remove the Assembly's color coding from the affected parts
```

### 8.4 Cancel Assembly Deletion

<!-- REQ-08 -->

```gherkin
GIVEN the deletion confirmation dialog is displayed
WHEN I click the "Cancel" button
THEN the deletion is cancelled
AND the Assembly remains unchanged
AND the confirmation dialog closes
```

### 8.5 Delete Externally Defined Assemblies

<!-- REQ-08 -->

```gherkin
GIVEN an Assembly was originally defined in external authoring software (e.g., Revit)
AND the Assembly has been imported into Corsa
WHEN I hover over the Assembly card and click the trash can icon
THEN the same deletion confirmation dialog appears
AND I can delete the externally defined Assembly with full functionality
AND the system does NOT prevent deletion of externally defined Assemblies (unlike Connect2Fab)
```

---

# Enhanced Selection

---

## 4. ADVANCED 3D SELECTION MECHANICS

### Flow Diagram

```mermaid
flowchart LR
    CreationMode["Assembly Creation Mode"] -->|"Single click"| SingleSelect["Single part selected"]
    CreationMode -->|"Window select"| WindowSelect["Multiple parts selected"]
    SingleSelect -->|"Shift + click last part"| EndToEnd["End-to-end: all adjoining parts selected"]
    EndToEnd -->|"No path found"| OnlyTwoSelected["Only first and last selected"]
    SingleSelect -->|"Tab key"| Sequential["Next adjoining part added"]
    Sequential -->|"Tab again"| Sequential
    Sequential -->|"End of run"| EndOfRun["'End of run' displayed"]
    Sequential -->|"Shift+Tab"| ReverseDeselect["Last selected part removed"]
```

### 4.1 Single Click Selection

```gherkin
GIVEN I am in Assembly creation mode
WHEN I click on a single unassigned part in the 3D Viewer
THEN that part is selected and visually highlighted
AND the creation panel updates to show 1 selected part
```

### 4.2 Window Selection

```gherkin
GIVEN I am in Assembly creation mode
WHEN I draw a selection window around multiple unassigned parts in the 3D Viewer
THEN all parts within the selection window are selected and highlighted
AND the creation panel updates to reflect the total number of selected parts
```

### 4.3 End-to-End Selection (Shift Key) — Path Found

<!-- REQ-01 -->

```gherkin
GIVEN I am in Assembly creation mode
AND I have selected one part as the starting point
WHEN I hold the Shift key and click a second part further along the same run
THEN the system selects all adjoining parts between the first and last selected parts
AND the selection follows the connectivity defined in the Revit model
AND the creation panel updates to reflect the total number of selected parts
```

### 4.4 End-to-End Selection (Shift Key) — No Path Found

<!-- REQ-01 -->

```gherkin
GIVEN I am in Assembly creation mode
AND I have selected one part as the starting point
WHEN I hold the Shift key and click a second part that has no connected path to the first part
THEN only the first and last parts are selected (no intermediate parts)
AND the system does not display an error — the two-part selection is valid
```

### 4.5 Sequential Part Selection (Tab Key)

<!-- REQ-02 -->

```gherkin
GIVEN I am in Assembly creation mode
AND I have selected one part
WHEN I press the Tab key
THEN the next adjoining part in the run is added to the selection
AND the creation panel updates to reflect the growing selection count
AND the dialog in the bottom right shows how many parts have been selected
```

### 4.6 Sequential Selection Continues Along Run

<!-- REQ-02 -->

```gherkin
GIVEN I am in Assembly creation mode
AND I have started sequential selection with the Tab key
WHEN I press the Tab key repeatedly
THEN each press adds the next adjoining part to the selection
AND the selection continues to grow along the connected run
```

### 4.7 Sequential Selection — End of Run

<!-- REQ-02 -->

```gherkin
GIVEN I am sequentially selecting parts using the Tab key
AND the selection has reached the end of the connected run
WHEN I press the Tab key again
THEN the dialog displays "End of run"
AND no further parts are added to the selection
```

### 4.8 Reverse Deselect (Shift+Tab)

<!-- REQ-02 -->

```gherkin
GIVEN I have sequentially selected multiple parts using the Tab key
WHEN I press Shift+Tab
THEN the last sequentially-selected part is removed from the selection
AND the selection shrinks in reverse order of how parts were added
AND I can continue pressing Shift+Tab to progressively deselect parts
```

---

# Display

---

## 2. ASSEMBLY SELECTION & DISPLAY SETTINGS

### Flow Diagram

```mermaid
flowchart LR
    SidePanel["Assemblies Side Panel"] -->|"Click assembly card"| Selected["Assembly selected in 3D + zoom to fit"]
    SidePanel -->|"Click settings cog"| ModeSettings["Mode Settings"]
    ModeSettings -->|"Toggle colorize"| Colorized["Parts colored by Assembly"]
    ModeSettings -->|"Toggle assembly tags"| Tagged["Tags shown in 3D"]
    ModeSettings -->|"Change selection mode"| SelectionMode["Assemblies / Parts / Work Packages"]
```

### 2.1 Select Assembly in Side Panel

```gherkin
GIVEN the Assemblies side panel is open with existing Assemblies
WHEN I click on an Assembly card in the side panel
THEN the entire Assembly is selected in the 3D Viewer
AND the 3D Viewer automatically zooms to fit the selected Assembly
AND the user can see the Assembly's location within the model
```

### 2.2 Open Mode Settings

```gherkin
GIVEN the Assemblies side panel is open
WHEN I click the settings cog icon on the side panel
THEN the "Mode Settings" options are displayed
AND I can see settings for display and selection behaviors
```

### 2.3 Toggle Colorize Setting

```gherkin
GIVEN the Mode Settings panel is open
WHEN I toggle the "Colorize" setting on
THEN all model parts belonging to Assemblies are color-coded to match their Assembly's assigned color in the 3D Viewer
AND parts not belonging to any Assembly retain their default appearance

GIVEN the Mode Settings panel is open
WHEN I toggle the "Colorize" setting off
THEN all model parts return to their default appearance regardless of Assembly membership
```

### 2.4 Toggle Assembly Tags

```gherkin
GIVEN the Mode Settings panel is open
WHEN I toggle the "Assembly Tags" setting on
THEN labels showing the position and identification of each Assembly are displayed in the 3D Viewer

GIVEN the Mode Settings panel is open
WHEN I toggle the "Assembly Tags" setting off
THEN the Assembly identification labels are hidden from the 3D Viewer
```

### 2.5 Change Selection Mode to Assemblies (Default)

<!-- REQ-07 -->

```gherkin
GIVEN the Mode Settings panel is open
WHEN I set the selection mode to "Assemblies" (the default)
THEN clicking any single part in the 3D Viewer automatically selects all elements belonging to that part's Assembly
AND the selection mode persists between user sessions
```

### 2.6 Change Selection Mode to Parts

```gherkin
GIVEN the Mode Settings panel is open
WHEN I set the selection mode to "Parts"
THEN clicking a part in the 3D Viewer selects only that individual element
AND the selection mode persists between user sessions
```

### 2.7 Work Package Selection Mode (Out of Scope)

```gherkin
GIVEN the Mode Settings panel is open
WHEN I view the selection mode options
THEN I can see a "Work Package" selection mode option
BUT this functionality is out of scope for the current phase
```

---

## 5. ASSEMBLY INFORMATION DISPLAY

### Flow Diagram

```mermaid
flowchart LR
    Selection["Parts selected in creation mode"] -->|"Panel updates"| InfoDisplay["Info: part count, weight, bounding box"]
    InfoDisplay -->|"Toggle bounding box"| BBoxOn["Visual bounding box shown in 3D"]
    BBoxOn -->|"Toggle off"| BBoxOff["Bounding box hidden, dims in panel only"]
```

### 5.1 View Selected Parts Information

```gherkin
GIVEN I am in Assembly creation mode
AND I have selected one or more parts
WHEN I view the Assembly creation side panel
THEN I can see the number of selected parts
AND I can see the estimated weight of the selection (if weight data is available)
AND I can see the overall bounding box dimensions (length, width, height) of the selected parts
```

### 5.2 View Visual Bounding Box (Default On)

```gherkin
GIVEN I am in Assembly creation mode
AND I have selected one or more parts
WHEN I view the 3D Viewer
THEN a ghosted (semi-transparent) bounding box is displayed around the selected elements by default
AND the bounding box shows the overall boundary and corresponding metric dimensions of the selection
```

### 5.3 Turn Off Visual Bounding Box

```gherkin
GIVEN the visual bounding box is displayed around the selected parts
WHEN I toggle the bounding box display off
THEN the ghosted bounding box is hidden from the 3D Viewer
AND I can still see the dimensions in the Assembly creation side panel
```

### 5.4 Turn On Visual Bounding Box

```gherkin
GIVEN the visual bounding box is currently hidden
WHEN I toggle the bounding box display on
THEN the ghosted bounding box reappears around the selected elements in the 3D Viewer
AND the corresponding metric dimensions are shown on the bounding box
```

---

# Sync

---

## 9. EXTERNAL ASSEMBLY IMPORT & BIDIRECTIONAL SYNC

### Flow Diagram

```mermaid
flowchart LR
    RevitModel["Revit Model with Assemblies"] -->|"Ingestion process"| AutoCreate["Assemblies auto-created in Corsa"]
    AutoCreate -->|"Color-coded per normal logic"| CorsaAssemblies["Fully editable Assemblies in Corsa"]
    CorsaAssemblies -->|"Edit/delete/create"| Changes["Assembly changes in Corsa"]
    Changes -->|"Push back to Revit"| RevitSync["Revit model updated with Assembly assignments"]
```

### 9.1 Import Assemblies from Revit

<!-- REQ-12 -->

```gherkin
GIVEN a Revit model with pre-defined Assembly assignments is published to Corsa
WHEN the system processes the model ingestion
THEN Assemblies defined in Revit are automatically created in Corsa
AND each imported Assembly is populated with its corresponding parts from the Revit model
AND each imported Assembly is assigned a color from the ASSEMBLY_COLORS palette following the standard sequence
```

### 9.2 Edit Imported Assemblies

<!-- REQ-12 -->

```gherkin
GIVEN Assemblies have been imported from Revit into Corsa
WHEN I view the Assemblies side panel
THEN the imported Assemblies appear as standard Assembly cards
AND I can edit them (add/remove parts, rename) using the same tools as locally created Assemblies
AND the system grants full control to the Assembly creator within Corsa (unlike Connect2Fab which locks externally defined Assemblies)
```

### 9.3 Delete Imported Assemblies

<!-- REQ-13 -->

```gherkin
GIVEN Assemblies have been imported from Revit into Corsa
WHEN I delete an imported Assembly using the trash can icon and confirmation dialog
THEN the Assembly is deleted from Corsa
AND all affected parts return to the unassembled state
AND the deletion is synced back to the Revit model
```

### 9.4 Push Assembly Assignments to Revit (Corsa → Revit)

<!-- REQ-12 -->

```gherkin
GIVEN Assemblies have been created or modified in Corsa (whether originally from Revit or created locally)
WHEN the system syncs Assembly data
THEN all Assembly assignments, membership changes, and new Assemblies created in Corsa are pushed back to the Revit model
AND the VDC team can consume the Assembly assignment data in Revit for additional documentation
AND this sync works regardless of whether Assemblies were initially defined in Revit or entirely in Corsa
```

### 9.5 Sync Assembly Deletions to Revit

<!-- REQ-13 -->

```gherkin
GIVEN an Assembly has been deleted in Corsa (whether originally from Revit or created locally)
WHEN the system syncs Assembly data back to Revit
THEN the corresponding Assembly parameters are cleared in the Revit model
AND the previously assigned elements in Revit return to an unassigned state
```

---

## Summary

> Categories ordered by implementation layer. Scenario numbers unchanged.

| Layer      | #         | Workflow                                      | Scenarios        | REQ-XX Coverage        |
| ---------- | --------- | --------------------------------------------- | ---------------- | ---------------------- |
| Foundation | 3         | Assembly Creation Mode                        | 9                | REQ-03, REQ-04, REQ-05 |
| Foundation | 6         | Color Assignment & Material Groups            | 4                | REQ-05                 |
| Core       | 1         | View Assembly List & Search                   | 5                | REQ-09                 |
| Core       | 7         | Edit Existing Assembly                        | 5                | REQ-06, REQ-07         |
| Core       | 8         | Delete Assembly                               | 5                | REQ-08                 |
| Enhanced   | 4         | Advanced 3D Selection Mechanics               | 8                | REQ-01, REQ-02         |
| Display    | 2         | Assembly Selection & Display Settings         | 7                | REQ-07                 |
| Display    | 5         | Assembly Information Display                  | 4                | —                      |
| Sync       | 9         | External Assembly Import & Bidirectional Sync | 5                | REQ-12, REQ-13         |
|            | **Total** |                                               | **52 scenarios** |                        |

---

## Workflow Overview

```mermaid
flowchart TD
    subgraph foundation ["Foundation: Assembly Creation"]
        C1["'New Assembly' button"] -->|"Enter creation mode"| C2["Select Parts (click, Ctrl+click, window, end-to-end, Tab)"]
        C2 -->|"Enter prefix + number"| C3["Creation Dialog"]
        C3 -->|"'Create and Continue'"| C4["Assembly Created → auto-increment → continue"]
        C3 -->|"'Cancel'"| C5["Exit to panel"]
        C4 -->|"System assigns color"| C6["Color from palette + color bar on card"]
    end
    subgraph core ["Core: Assembly List & Management"]
        V1["Open Assemblies Side Panel"] -->|"View cards"| V2["Assembly Cards (name, parts, status, color, material)"]
        V2 -->|"Search"| V3["Filtered List"]
        M1["Edit (pencil icon)"] -->|"Modify parts"| M2["Save / Cancel"]
        M3["Delete (trash icon)"] -->|"Confirm"| M4["Parts return to unassembled"]
    end
    subgraph enhanced ["Enhanced: Advanced 3D Selection"]
        E1["Shift+click end-to-end"] --> E2["All adjoining parts selected"]
        E3["Tab sequential"] --> E4["Grow selection one part at a time"]
    end
    subgraph display ["Display: Settings & Information"]
        S1["Mode Settings (cog)"] -->|"Toggle"| S2["Colorize / Assembly Tags"]
        S1 -->|"Selection mode"| S3["Assemblies / Parts"]
        I1["Selected Parts"] -->|"Panel shows"| I2["Count, Weight, Dimensions"]
        I1 -->|"3D shows"| I3["Bounding Box (optional)"]
    end
    subgraph sync ["Sync: External Import & Revit"]
        X1["Revit model ingested"] -->|"Auto-create Assemblies"| X2["Fully editable in Corsa"]
        X2 -->|"Changes pushed back"| X3["Revit model updated"]
    end
    foundation --> core
    foundation --> enhanced
    core --> display
    enhanced --> display
    core --> sync
```

---

## Scenario Coverage

| State Category   | Covered | Missing                                               | Notes                                                                   |
| ---------------- | ------- | ----------------------------------------------------- | ----------------------------------------------------------------------- |
| Happy path       | Yes     | -                                                     | All creation paths, viewing, editing, deleting, importing, syncing      |
| Loading states   | No      | Loading panel, loading model                          | Not described in transcript; implement per standard patterns            |
| Empty states     | Partial | -                                                     | 1.5 covers empty Assembly list                                          |
| Error states     | No      | Creation errors, sync failures, network errors        | Not described in transcript; implement per standard patterns            |
| Validation       | Partial | -                                                     | 3.7 covers min selection; prefix/number uniqueness implied              |
| Permissions/auth | No      | Role-based access                                     | Not described in transcript                                             |
| Offline/degraded | No      | -                                                     | Not described in transcript                                             |
| Mobile behavior  | Partial | -                                                     | 00:18:21 notes mobile tools needed for selection; design pending        |
| Dark mode        | N/A     | -                                                     | Handled by design system                                                |
| Accessibility    | Partial | Screen reader support                                 | Keyboard selection modes (Tab, Shift, Shift+Tab) partially address this |
| Edge cases       | Partial | Concurrent edits, large models, no Revit connectivity | End-to-end no-path case (4.4), end-of-run (4.7) covered                 |

**Coverage Score:** 4/11 categories fully covered (happy path); 5 partially covered

---

## Data Model Reference

### Assembly (IFabItem) Fields

| Field             | Type               | Description                                                       |
| ----------------- | ------------------ | ----------------------------------------------------------------- |
| `id`              | string             | Unique identifier                                                 |
| `fabItemType`     | literal 'assembly' | Discriminator for IFabItem type                                   |
| `name`            | string             | Display name: prefix + number (e.g., "MP-5")                      |
| `prefix`          | string             | User-defined prefix (e.g., "MP", "SP", "HP")                      |
| `number`          | number             | Auto-incremented number within prefix scope for the project       |
| `domain`          | AssemblyDomain     | Domain classification (Pipe, Duct, Electrical, None)              |
| `status`          | AssemblyStatusType | Current fabrication status                                        |
| `color`           | string             | Hex color from ASSEMBLY_COLORS palette                            |
| `partIds`         | string[]           | IDs of 3D elements belonging to this Assembly                     |
| `partCount`       | number             | Count of parts in the Assembly                                    |
| `materialGroups`  | string[]           | Material group(s) derived from Revit material mappings            |
| `estimatedWeight` | number (optional)  | Estimated weight if weight data is available from model           |
| `boundingBox`     | BoundingBox (opt.) | Overall boundary dimensions of the Assembly's parts               |
| `projectId`       | string             | Reference to the associated Corsa Project                         |
| `modelIds`        | string[]           | Reference to the active model(s) the Assembly belongs to          |
| `isExternal`      | boolean            | Whether the Assembly was originally defined in authoring software |
| `createdAt`       | Date               | Creation timestamp                                                |
| `updatedAt`       | Date               | Last modification timestamp                                       |

### AssemblyStatusType Values

- `Unassembled` - Default state for parts not belonging to any Assembly
- `Draft` - Assembly created but not released
- `Ready` - Assembly ready for fabrication
- `In Progress` - Fabrication has started
- `Fabricated` - Fabrication complete
- `Installed` - Assembly has been installed on site

### AssemblyDomain Values

- `Pipe` - Piping assemblies
- `Duct` - Ductwork assemblies
- `Electrical` - Electrical assemblies
- `None` - Unclassified

### BoundingBox Fields

| Field    | Type   | Description               |
| -------- | ------ | ------------------------- |
| `length` | number | Length dimension (metric) |
| `width`  | number | Width dimension (metric)  |
| `height` | number | Height dimension (metric) |

### ASSEMBLY_COLORS Palette

A predefined list of hex color values with a specific assignment sequence designed so that sequentially created Assemblies have distinguishable colors from their neighbors. When all predefined colors are exhausted, the system falls back to a random color.

---

## Source Reference Mapping

| Timestamp Range     | Topic                                                            | Categories |
| ------------------- | ---------------------------------------------------------------- | ---------- |
| 00:00:00 - 00:01:39 | Purpose, 3D model viewer, Assemblies side panel, card content    | 1, 2       |
| 00:01:39 - 00:02:58 | Search bar, text filtering, no model impact                      | 1          |
| 00:02:58 - 00:04:36 | Select Assembly → zoom, settings cog, colorize, Assembly tags    | 2          |
| 00:04:36 - 00:06:03 | Selection modes (Assemblies, Parts, Work Packages), persistence  | 2          |
| 00:06:03 - 00:07:29 | Selection mode persistence between sessions                      | 2          |
| 00:07:29 - 00:08:49 | New Assembly mode, lowlighting, dialog, Ctrl+click multi-select  | 3          |
| 00:08:49 - 00:10:09 | Parts count, weight, bounding box, prefix/number, auto-increment | 3, 5       |
| 00:10:09 - 00:11:18 | Prefix recall, searchable dropdown, Create and Continue          | 3          |
| 00:11:18 - 00:12:29 | Continuous creation, cancel exits to panel                       | 3          |
| 00:12:29 - 00:13:50 | Standard selection + end-to-end (Shift key, first/last)          | 4          |
| 00:13:50 - 00:14:53 | End-to-end no-path fallback (only first + last selected)         | 4          |
| 00:14:53 - 00:15:58 | Sequential Tab selection, growing selection                      | 4          |
| 00:15:58 - 00:17:15 | Continued Tab selection, end-of-run dialog                       | 4          |
| 00:17:15 - 00:18:21 | Shift+Tab reverse deselect                                       | 4          |
| 00:18:21 - 00:19:40 | Mobile device tools needed, bounding box display                 | 5          |
| 00:19:40 - 00:20:55 | Bounding box dimensions, toggle on/off, metric units             | 5          |
| 00:20:55 - 00:22:18 | Color assignment logic, predefined sequence, neighbor contrast   | 6          |
| 00:22:18 - 00:23:53 | Material groups, Revit material mapping, chips on cards          | 6          |
| 00:23:53 - 00:25:04 | Edit Assembly (pencil icon), edit mode, add/remove parts, save   | 7          |
| 00:25:04 - 00:26:15 | Delete Assembly (trash icon), confirmation, irreversible         | 8          |
| 00:26:15 - 00:27:46 | External import from Revit, full edit/delete, unlike Connect2Fab | 9          |
| 00:27:46 - 00:29:40 | Bidirectional sync to Revit, high priority, VDC consumption      | 9          |

### FRD Section References

| FRD Section | Reference                                               | Categories                                                             |
| ----------- | ------------------------------------------------------- | ---------------------------------------------------------------------- |
| 3a: REQ-01  | Connected-routing selection (first/last click)          | 4                                                                      |
| 3a: REQ-02  | Hover and tab mechanics                                 | 4                                                                      |
| 3a: REQ-03  | Disable Create/Save when no elements selected           | 3                                                                      |
| 3a: REQ-04  | Idempotent Assembly entity with unique ID, Name, Domain | 3                                                                      |
| 3a: REQ-05  | Auto-assign color from ASSEMBLY_COLORS palette          | 3, 6                                                                   |
| 3a: REQ-06  | Edit Name and Domain of existing Assembly               | 7                                                                      |
| 3a: REQ-07  | Edit membership of existing Assembly                    | 2, 7                                                                   |
| 3a: REQ-08  | Delete Assembly                                         | 8                                                                      |
| 3a: REQ-09  | List filtering (Domain, Status, Name search)            | 1                                                                      |
| 3a: REQ-10  | Update AssemblyStatusType                               | — (not detailed in transcript)                                         |
| 3a: REQ-11  | Keyboard navigation in Assembly list                    | — (not detailed in transcript; Tab/Shift+Tab for 3D selection covered) |
| 3a: REQ-12  | Bidirectional sync (GUIDs, tags, statuses, membership)  | 9                                                                      |
| 3a: REQ-13  | Sync deletions to Revit                                 | 9                                                                      |

---

## Scope Boundaries

### In Scope

**Foundation:**

- Full Assembly creation mode with prefix/number naming (3.1–3.9)
- Color assignment from predefined palette with sequence logic (6.1–6.2)
- Material group display on Assembly cards (6.3)

**Core:**

- Assembly side panel with card display (1.1–1.5)
- Text search filtering of Assembly list (1.3–1.4)
- Edit existing Assemblies including externally defined (7.1–7.5)
- Delete Assemblies including externally defined (8.1–8.5)

**Enhanced Selection:**

- Advanced 3D selection: end-to-end, sequential Tab, reverse Shift+Tab (4.1–4.8)

**Display:**

- Assembly selection in 3D with zoom-to-fit (2.1)
- Display settings: colorize, Assembly tags, selection modes (2.2–2.7)
- Information display: part count, weight, bounding box (5.1–5.4)

**Sync:**

- External Assembly import from Revit with full edit/delete capability (9.1–9.3)
- Bidirectional sync of Assembly assignments to Revit (9.4–9.5)

### Out of Scope (from FRD section 1e + transcript)

- **Work Packages:** Grouping of Assemblies into Work Packages (selection mode visible but OOS)
- **Automated rule-based spooling:** Auto-segmenting based on transport limits or fitting exclusions
- **Shop scheduling & machine integration:** CNC export, cutting machine integrations
- **Material-to-material group mapping definition:** Noted as separate user story (6.4)
- **Mobile device selection tools:** Noted as needing design (00:18:21); controls not yet defined
- **Assembly edit permission rules:** When an Assembly can/cannot be edited (00:23:53 — "for now assume always editable")
- **Status update workflow:** Detailed status transitions not described in transcript (REQ-10 deferred)
- **Keyboard navigation in Assembly list:** List-level keyboard nav not described (REQ-11 partially deferred; 3D keyboard selection covered)

### Future Scope

- Customizable status workflows for Assemblies
- Mobile-optimized selection tools for tablet/field use
- Assembly edit permission rules based on fabrication status
- Material group mapping configuration UI
- Conflict resolution for bidirectional sync (web vs Revit simultaneous edits)

---

## Notes

### New Domain Terms to Flag for Glossary

- **End-to-end selection** — Shift+click selection mode that selects all adjoining parts between two clicked points along a connected run
- **Sequential selection** — Tab key selection mode that adds the next adjoining part along a connected run one at a time
- **End of run** — System message displayed when sequential Tab selection reaches the last connectable part
- **Bounding box** — Optional visual ghosted box showing overall boundary and metric dimensions of selected parts
- **Material group** — Standard grouping category that Revit materials are mapped to (e.g., copper, steel, PVC)
- **Lowlight** — Visual treatment that dims and disables selection of parts already belonging to an Assembly during creation mode

### Transcript Accuracy Notes

- The transcript was computer-generated and may contain errors (noted at end of transcript)
- "Corser" in the transcript refers to "Corsa" (the project name)
- "Connect to fab" / "connector fab" refers to "Connect2Fab" (the predecessor system)

---

## Next Step: Generate User Stories

After reviewing this workflow extraction, generate user stories using:

```
/story docs/frds/ASSEMBLY_CREATION_AND_MANAGEMENT_FRD.md docs/workflow-extractions/ASSEMBLY_CREATION_AND_MANAGEMENT_WORKFLOW_EXTRACTION.md
```

### Output Location

```
apps/fabui-design/docs/
└── workflow-extractions/
    ├── ASSEMBLY_CREATION_AND_MANAGEMENT_WORKFLOW_EXTRACTION.md  ← This file
    └── ASSEMBLY_CREATION_AND_MANAGEMENT_USER_STORIES.md         ← User stories file
```
