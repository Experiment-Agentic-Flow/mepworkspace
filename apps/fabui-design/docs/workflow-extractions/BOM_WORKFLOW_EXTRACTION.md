# BOM Feature Workflow Extraction

**Purpose:** Source document for user story generation via Gemini gem  
**Detail Level:** Granular (step-by-step UI interactions)  
**Format:** Gherkin-style scenarios  
**Source:** Derived from current implementation in `fabui-design`

---

## Table of Contents

1. [View BOM Data](#1-view-bom-data)
2. [Search BOM Items](#2-search-bom-items)
3. [Group BOM Items](#3-group-bom-items)
4. [Sort BOM Items](#4-sort-bom-items)
5. [Select BOM Items](#5-select-bom-items)
6. [Column Configuration](#6-column-configuration)
7. [3D Viewer Synchronization](#7-3d-viewer-synchronization)
8. [Panel Operations](#8-panel-operations)
9. [Export BOM Data](#9-export-bom-data)
10. [Toolbar Accordion](#10-toolbar-accordion)
11. [State Persistence](#11-state-persistence)

---

## 1. VIEW BOM DATA

### 1.1 Open BOM Panel

```gherkin
GIVEN I am viewing the 3D Viewer page
WHEN I click the "BOM" button in the toolbar
THEN the BOM panel opens on the right side of the screen
AND the panel displays a data grid with BOM items
AND the panel shows a summary bar displaying: Items count, Total Qty, and Total Weight
```

### 1.2 View BOM Item Details

```gherkin
GIVEN the BOM panel is open with items loaded
WHEN I view a row in the BOM grid
THEN I can see the following columns: Part Number, Name, Category, Quantity, Size, Length, Weight, Total Weight, Work Package, Status
AND each row displays values for the corresponding BOM item
```

### 1.3 View Loading State

```gherkin
GIVEN I am viewing the 3D Viewer page
WHEN I click the "BOM" button in the toolbar
AND BOM data is being fetched from the server
THEN a loading indicator is displayed with "Loading BOM data..." message
AND the grid area shows the progress indicator
```

### 1.4 View Error State

```gherkin
GIVEN the BOM panel is open
WHEN BOM data fails to load (e.g., network error, server error)
THEN an error message is displayed with an error icon
AND the error message describes the issue
AND a "Retry" button is available
```

### 1.5 Retry Loading BOM Data

```gherkin
GIVEN the BOM panel is showing an error state
WHEN I click the "Retry" button
THEN the system attempts to reload the BOM data
AND the loading indicator is displayed
AND if successful, the grid displays the BOM items
```

### 1.6 Refresh BOM Data

```gherkin
GIVEN the BOM panel is open with items loaded
WHEN I click the "Refresh" button in the panel header
THEN the BOM data is reloaded from the server
AND the loading indicator may briefly appear
AND the grid updates with the latest BOM data
```

### 1.7 View Column Summary Statistics

```gherkin
GIVEN the BOM panel is open with items loaded
WHEN I view the BOM grid
THEN the column headers display summary statistics for numeric columns:
  | Column       | Summary Type | Example Display    |
  | Quantity     | Sum          | "Σ 1,234"          |
  | Weight       | Sum          | "Σ 5,678.50 kg"    |
  | Total Weight | Sum          | "Σ 12,345.00 kg"   |
  | Length       | Sum          | "Σ 890.25 m"       |
AND the summary values update automatically when:
  - The grid data is filtered (via search or Filter Panel)
  - Items are grouped (showing group-level summaries)
  - The data is refreshed
```

### 1.8 View Group Summary Statistics

```gherkin
GIVEN the BOM panel is open with items loaded
AND items are grouped by a column (e.g., Category)
WHEN I view a group header row
THEN the group header displays the group value and item count
AND the group header shows aggregated summary values for numeric columns:
  | Column       | Display                          |
  | Quantity     | Sum of quantities in that group  |
  | Weight       | Sum of weights in that group     |
  | Total Weight | Sum of total weights in group    |
  | Length       | Sum of lengths in that group     |
AND I can compare group totals to the overall column header totals
```

---

## 2. SEARCH BOM ITEMS

### 2.1 Search by Text

```gherkin
GIVEN the BOM panel is open with items loaded
WHEN I click in the search input field in the toolbar
AND I type "HSS" into the search field
THEN the grid filters to show only items where Part Number, Name, Family Name, Work Package Name, Spool Name, or Material contains "HSS"
AND the summary bar updates to reflect the filtered results (Items, Total Qty, Total Weight)
AND a search filter chip appears in the active filters bar showing "Search: HSS"
```

### 2.2 Clear Search

```gherkin
GIVEN I have an active search filter applied
WHEN I clear the text in the search input field
OR I click the close button (X) on the search filter chip
THEN the search filter is removed
AND the grid displays all items (subject to other active filters)
AND the summary bar updates to reflect the results
AND the search filter chip disappears from the active filters bar
```

---

## 3. GROUP BOM ITEMS

### 3.1 Group by Dragging Column to Group Panel

```gherkin
GIVEN the BOM panel is open with items loaded
AND no grouping is currently applied
WHEN I drag a column header (e.g., "Category") to the group panel area above the grid
THEN the grid groups items by that column
AND a group chip appears in the group panel showing the grouped column name
AND each group header shows the column value (e.g., category name)
AND each group header shows the count of items in that group
AND group headers are collapsible
```

### 3.2 Expand/Collapse Group

```gherkin
GIVEN the BOM grid is grouped by Category
AND a group is collapsed
WHEN I click the expand arrow on a group header
THEN the group expands to show all items within that category
WHEN I click the collapse arrow on an expanded group header
THEN the group collapses to hide the items
```

### 3.3 Remove Grouping via Group Panel

```gherkin
GIVEN the BOM grid is grouped by Category
AND a group chip is visible in the group panel area
WHEN I click the "X" close button on the group chip
THEN the grouping is removed
AND the grid displays items in a flat list
AND the group chip disappears from the group panel
```

### 3.4 Change Grouping by Dragging Different Column

```gherkin
GIVEN the BOM grid is already grouped by Category
AND a group chip for "Category" is visible in the group panel
WHEN I drag a different column header (e.g., "Work Package") to the group panel area
THEN the previous grouping is replaced
AND the grid groups items by the new column (Work Package)
AND the group chip updates to show the new grouped column name
```

---

## 4. SORT BOM ITEMS

### 4.1 Sort by Column (Ascending)

```gherkin
GIVEN the BOM panel is open with items loaded
WHEN I click on a column header (e.g., "Part Number")
THEN the grid sorts by that column in ascending order
AND a sort indicator (up arrow) appears in the column header
```

### 4.2 Sort by Column (Descending)

```gherkin
GIVEN the BOM grid is sorted by "Part Number" in ascending order
WHEN I click on the "Part Number" column header again
THEN the grid sorts by that column in descending order
AND the sort indicator changes to a down arrow
```

### 4.3 Clear Sort

```gherkin
GIVEN the BOM grid is sorted by a column
WHEN I click on the sorted column header a third time
THEN the sort is removed
AND the sort indicator disappears
AND the grid returns to its default order
```

---

## 5. SELECT BOM ITEMS

### 5.1 Select Single Item (Row Click)

```gherkin
GIVEN the BOM panel is open with items loaded
WHEN I click on a row in the grid (not on the checkbox)
THEN the item is emitted as "selected item" (for viewer highlighting)
AND the row is visually highlighted
```

### 5.2 Select Single Item (Checkbox)

```gherkin
GIVEN the BOM panel is open with items loaded
WHEN I click the checkbox on a row
THEN the row is added to the selection
AND the checkbox shows as checked
AND the selection count updates in the action bar (if visible)
```

### 5.3 Select Multiple Items

```gherkin
GIVEN the BOM panel is open with items loaded
WHEN I click the checkbox on row 1
AND I click the checkbox on row 3
AND I click the checkbox on row 5
THEN all three rows are selected
AND all three checkboxes show as checked
AND the selection count shows "3 items selected"
```

### 5.4 Select All Items

```gherkin
GIVEN the BOM panel is open with items loaded
WHEN I click the "Select All" checkbox in the header row
THEN all visible rows are selected
AND all row checkboxes show as checked
AND the header checkbox shows as checked
```

### 5.5 Deselect All Items

```gherkin
GIVEN all items are selected
WHEN I click the "Select All" checkbox in the header row
THEN all rows are deselected
AND all row checkboxes show as unchecked
AND the header checkbox shows as unchecked
```

### 5.6 Select Group (All Children)

```gherkin
GIVEN the BOM grid is grouped by Category
AND the "Pipe" group is expanded showing 10 items
WHEN I click the checkbox on the "Pipe" group header row
THEN all 10 items within the "Pipe" group are selected
AND all 10 row checkboxes show as checked
AND the group header checkbox shows as checked
```

### 5.7 Partial Group Selection (Indeterminate State)

```gherkin
GIVEN the BOM grid is grouped by Category
AND the "Pipe" group contains 10 items
WHEN I select 3 of the 10 items individually via checkboxes
THEN the group header checkbox shows an indeterminate state (partially filled)
AND only the 3 selected row checkboxes show as checked
```

---

## 6. COLUMN CONFIGURATION

### 6.1 Open Column Chooser

```gherkin
GIVEN the BOM panel is open with items loaded
WHEN I click the "Columns" button (columns icon) in the toolbar
THEN the Column Chooser modal opens
AND the modal displays a list of all available columns
AND visible columns are shown in one section
AND hidden columns are shown in another section (or indicated differently)
```

### 6.2 Hide a Column

```gherkin
GIVEN the Column Chooser modal is open
AND the "Material" column is currently visible in the grid
WHEN I drag the "Material" column from the visible section to the hidden section
THEN the "Material" column is removed from the grid
AND the Column Chooser updates to show "Material" as hidden
```

### 6.3 Show a Hidden Column

```gherkin
GIVEN the Column Chooser modal is open
AND the "Description" column is currently hidden
WHEN I drag the "Description" column from the hidden section to the visible section
THEN the "Description" column appears in the grid
AND the Column Chooser updates to show "Description" as visible
```

### 6.4 Close Column Chooser

```gherkin
GIVEN the Column Chooser modal is open
WHEN I click the close button (X) on the Column Chooser
THEN the Column Chooser modal closes
AND the grid reflects any column visibility changes made
```

### 6.5 Reorder Columns (Drag and Drop)

```gherkin
GIVEN the BOM panel is open with columns displayed
WHEN I drag the "Category" column header to the left of the "Part Number" column
THEN the "Category" column moves to the new position
AND the grid re-renders with the new column order
```

### 6.6 Resize a Column

```gherkin
GIVEN the BOM panel is open with columns displayed
WHEN I hover over the right edge of the "Name" column header
THEN the cursor changes to a resize cursor (col-resize)
WHEN I drag the column edge to the right
THEN the "Name" column width increases
AND adjacent columns adjust accordingly
```

---

## 7. 3D VIEWER SYNCHRONIZATION

### 7.1 BOM Selection → Viewer Highlight (Link to 3D ON)

```gherkin
GIVEN the BOM panel is open with items loaded
AND the "Link to 3D" toggle is enabled (ON)
AND items have associated Revit Element IDs
WHEN I select one or more items in the BOM grid
THEN the corresponding elements are highlighted in the 3D Viewer
AND the Viewer selection count badge updates
```

### 7.2 Viewer Selection → BOM Highlight (Link to 3D ON)

```gherkin
GIVEN the BOM panel is open with items loaded
AND the "Link to 3D" toggle is enabled (ON)
WHEN I select elements in the 3D Viewer (by clicking on model elements)
THEN the corresponding BOM items are selected in the grid
AND the selected rows are visually highlighted
AND the row checkboxes show as checked
```

### 7.3 Disable Link to 3D

```gherkin
GIVEN the BOM panel is open
AND the "Link to 3D" toggle is enabled (ON)
WHEN I click the "Link to 3D" toggle to turn it OFF
THEN the toggle shows as disabled
AND subsequent BOM selections do NOT highlight elements in the 3D Viewer
AND subsequent Viewer selections do NOT select items in the BOM grid
```

### 7.4 Enable Link to 3D

```gherkin
GIVEN the BOM panel is open
AND the "Link to 3D" toggle is disabled (OFF)
WHEN I click the "Link to 3D" toggle to turn it ON
THEN the toggle shows as enabled
AND BOM ↔ Viewer selection synchronization is restored
```

---

## 8. PANEL OPERATIONS

### 8.1 Resize Panel

```gherkin
GIVEN the BOM panel is open
WHEN I hover over the left edge of the BOM panel
THEN the cursor changes to a resize cursor (col-resize)
WHEN I drag the left edge to the left
THEN the BOM panel width increases
AND the 3D Viewer area width decreases to accommodate
AND the minimum panel width is 300px
AND the maximum panel width is 1200px
```

### 8.2 Detach Panel to New Window

```gherkin
GIVEN the BOM panel is open in the main viewer
WHEN I click the "Detach" button (open in new window icon)
THEN a new browser window opens
AND the new window displays the BOM panel in full-page mode
AND the BOM panel closes in the main viewer
AND the new window syncs selection state with the main viewer via BroadcastChannel
```

### 8.3 Close Detached Window

```gherkin
GIVEN the BOM panel is open in a detached window
WHEN I close the detached browser window
THEN the detached window closes
AND the main viewer detects the window closure
```

### 8.4 Cross-Window Selection Sync

```gherkin
GIVEN the BOM panel is open in a detached window
AND the main viewer is visible with the 3D model
WHEN I select elements in the 3D Viewer (main window)
THEN the corresponding BOM items are selected in the detached window
AND the selection is highlighted in both windows
```

### 8.5 Cross-Window State Sync

```gherkin
GIVEN the BOM panel is open in a detached window
WHEN I change the grid state in the detached window (search term, grouping, or sorting)
THEN the state change is applied in the detached window
AND the same state is synced to any other open BOM panel windows via BroadcastChannel
AND the grid updates in all synchronized windows to reflect the changes
```

### 8.6 Close Panel

```gherkin
GIVEN the BOM panel is open in the main viewer
WHEN I click the "Close" button (X) on the panel header
THEN the BOM panel closes
AND the 3D Viewer expands to fill the available space
```

---

## 9. EXPORT BOM DATA

### 9.1 Export to CSV

```gherkin
GIVEN the BOM panel is open with items loaded
AND items may or may not be filtered
WHEN I click the "Export" button in the toolbar
AND I select "CSV" from the export options (or if CSV is the default)
THEN a CSV file is generated containing the currently displayed (filtered) BOM data
AND the file is downloaded to the user's device
AND the filename includes a date stamp (e.g., "bom-export-2026-01-19.csv")
```

---

## 10. TOOLBAR ACCORDION

### 10.1 Expand Toolbar Accordion

```gherkin
GIVEN the BOM panel is open
AND the toolbar accordion is collapsed (showing only the search input)
WHEN I click on the accordion header or expand icon
THEN the accordion expands to reveal additional toolbar options
AND I can see: Data Load Size selector, Link to 3D toggle, Column Chooser button, and Export button
```

### 10.2 Collapse Toolbar Accordion

```gherkin
GIVEN the BOM panel is open
AND the toolbar accordion is expanded showing all options
WHEN I click on the accordion header or collapse icon
THEN the accordion collapses to show only the search input
AND the additional toolbar options are hidden
```

---

## 11. STATE PERSISTENCE

### 11.1 Persist Grid State on Page Refresh

```gherkin
GIVEN I have the BOM panel open
AND I have applied filters via the Filter Panel (Category: Pipe, Status: Approved)
AND I have set grouping by dragging "Work Package" column to the group panel
AND I have applied a search term "HSS"
WHEN I refresh the browser page
AND I reopen the BOM panel
THEN the previously applied filters are restored via BomStateService
AND the grouping is restored
AND the search term is restored
AND the grid state is synchronized across all open BOM panel windows via BroadcastChannel
```

### 11.2 Multi-Window State Synchronization

```gherkin
GIVEN I have the BOM panel open in the main viewer window
AND I have applied filters and grouping
WHEN I detach the BOM panel to a new window
THEN the new window receives the current state via BroadcastChannel
AND both windows show the same filters, grouping, and search term
WHEN I change filters in one window
THEN the other window automatically updates to reflect the changes
```

---

## Summary

| #         | Workflow                  | Scenarios        |
| --------- | ------------------------- | ---------------- |
| 1         | View BOM Data             | 8                |
| 2         | Search BOM Items          | 2                |
| 3         | Group BOM Items           | 4                |
| 4         | Sort BOM Items            | 3                |
| 5         | Select BOM Items          | 7                |
| 6         | Column Configuration      | 6                |
| 7         | 3D Viewer Synchronization | 4                |
| 8         | Panel Operations          | 6                |
| 9         | Export BOM Data           | 1                |
| 10        | Toolbar Accordion         | 2                |
| 11        | State Persistence         | 2                |
| **Total** |                           | **45 scenarios** |

---

## Data Model Reference

### BOMItem Fields

| Field                   | Type          | Description                        |
| ----------------------- | ------------- | ---------------------------------- |
| `id`                    | string        | Unique identifier                  |
| `globalId`              | string        | Unique across all models           |
| `partNumber`            | string        | Part number                        |
| `name`                  | string        | Part name                          |
| `description`           | string        | Part description                   |
| `category`              | BOMCategory   | Pipe, Fitting, Valve, etc.         |
| `familyName`            | string        | Family/category name               |
| `quantity`              | number        | Number of pieces                   |
| `length`                | number        | Length in project units            |
| `size`                  | string        | Display size (e.g., "6\"")         |
| `diameter`              | number        | Pipe/fitting diameter              |
| `angle`                 | number        | Fitting angle in degrees           |
| `weight`                | number        | Unit weight in lb                  |
| `totalWeight`           | number        | Calculated: weight × quantity      |
| `status`                | BOMItemStatus | pending, validated, approved, etc. |
| `workPackageId`         | string        | Associated work package            |
| `workPackageName`       | string        | Work package display name          |
| `spoolId`               | string        | Associated assembly/spool          |
| `spoolName`             | string        | Assembly display name              |
| `assemblyName`          | string        | Sub-assembly name                  |
| `revitElementIds`       | string[]      | 3D viewer element mapping          |
| `materialSpecification` | string        | Detailed material specification    |
| `upcCode`               | string        | UPC code for procurement           |
| `alpriserCode`          | string        | Alpriser procurement code          |
| `tapDimensioning`       | number        | Tap distance in inches             |
| `phase`                 | string        | Project phase                      |
| `area`                  | string        | Building area                      |
| `floor`                 | string        | Floor level                        |
| `zone`                  | string        | Zone designation                   |
| `suite`                 | string        | Suite/room                         |

### BOMCategory Values

- Pipe
- Fitting
- Valve
- Flange
- Support
- Equipment
- Structural Column
- Structural Framing
- Structural Connection
- Plate
- Fastener
- Weld
- Insulation
- Ductwork
- Electrical
- Other

### BOMItemStatus Values

- pending
- validated
- approved
- fabricated
- shipped
- installed
