# BOM Feature Workflow Extraction

**Purpose:** Source document for user story generation via Gemini gem  
**Detail Level:** Granular (step-by-step UI interactions)  
**Format:** Gherkin-style scenarios  
**Source:** Derived from current implementation in `fabui-design`

---

## Table of Contents

1. [View BOM Data](#1-view-bom-data)
2. [Search BOM Items](#2-search-bom-items)
3. [Filter BOM Items](#3-filter-bom-items)
4. [Group BOM Items](#4-group-bom-items)
5. [Sort BOM Items](#5-sort-bom-items)
6. [Select BOM Items](#6-select-bom-items)
7. [Column Configuration](#7-column-configuration)
8. [3D Viewer Synchronization](#8-3d-viewer-synchronization)
9. [Panel Operations](#9-panel-operations)
10. [Export BOM Data](#10-export-bom-data)
11. [Create Assembly from Selection](#11-create-assembly-from-selection)
12. [Create Work Package from Selection](#12-create-work-package-from-selection)
13. [Toolbar Collapse/Expand](#13-toolbar-collapseexpand)
14. [State Persistence](#14-state-persistence)

---

## 1. VIEW BOM DATA

### 1.1 Open BOM Panel

```gherkin
GIVEN I am viewing the 3D Viewer page
WHEN I click the "BOM" button in the toolbar
THEN the BOM panel opens on the right side of the screen
AND the panel displays a data grid with BOM items
AND the panel shows a summary bar with total items, quantity, and weight
```

### 1.2 View BOM Item Details

```gherkin
GIVEN the BOM panel is open with items loaded
WHEN I view a row in the BOM grid
THEN I can see the following columns: Part Number, Name, Category, Quantity, Size, Length, Weight, Total Weight, Work Package, Status
AND each row displays values for the corresponding BOM item
```

### 1.3 View Summary Statistics

```gherkin
GIVEN the BOM panel is open with items loaded
WHEN I view the summary section
THEN I can see the total number of items
AND I can see the total quantity across all items
AND I can see the total weight in pounds
```

---

## 2. SEARCH BOM ITEMS

### 2.1 Search by Text

```gherkin
GIVEN the BOM panel is open with items loaded
WHEN I click in the search input field in the toolbar
AND I type "HSS" into the search field
THEN the grid filters to show only items where Part Number, Name, Family Name, Work Package Name, Spool Name, or Material contains "HSS"
AND the summary statistics update to reflect the filtered results
```

### 2.2 Clear Search

```gherkin
GIVEN I have an active search filter applied
WHEN I clear the text in the search input field
THEN the grid displays all items (subject to other active filters)
AND the summary statistics update to reflect the full dataset
```

---

## 3. FILTER BOM ITEMS

### 3.1 Filter by Category

```gherkin
GIVEN the BOM panel is open with items loaded
WHEN I click the "Category" dropdown in the toolbar
THEN a dropdown menu displays with options: All Categories, Pipe, Fitting, Valve, Flange, Support, Structural Column, Structural Framing, Structural Connection, Plate, Fastener
WHEN I select "Pipe"
THEN the grid filters to show only items with category "Pipe"
AND the summary statistics update to reflect the filtered results
```

### 3.2 Filter by Status

```gherkin
GIVEN the BOM panel is open with items loaded
WHEN I click the "Status" dropdown in the toolbar
THEN a dropdown menu displays with options: All Statuses, Pending, Validated, Approved, Fabricated, Shipped, Installed
WHEN I select "Approved"
THEN the grid filters to show only items with status "Approved"
AND the summary statistics update to reflect the filtered results
```

### 3.3 Filter by Work Package

```gherkin
GIVEN the BOM panel is open with items loaded
AND work packages exist in the system
WHEN I click the "Work Package" dropdown in the toolbar
THEN a dropdown menu displays with "All Work Packages" and a list of available work packages
WHEN I select "Work Package A"
THEN the grid filters to show only items assigned to "Work Package A"
AND the summary statistics update to reflect the filtered results
```

### 3.4 Filter by Assembly (Spool)

```gherkin
GIVEN the BOM panel is open with items loaded
AND assemblies exist in the system
WHEN I click the "Assembly" dropdown in the toolbar
THEN a dropdown menu displays with "All Assemblies" and a list of available assemblies
WHEN I select "Assembly-001"
THEN the grid filters to show only items assigned to "Assembly-001"
AND the summary statistics update to reflect the filtered results
```

### 3.5 Apply Multiple Filters

```gherkin
GIVEN the BOM panel is open with items loaded
WHEN I select "Pipe" from the Category dropdown
AND I select "Approved" from the Status dropdown
THEN the grid filters to show only items that match BOTH criteria (Pipe AND Approved)
AND the summary statistics update to reflect the combined filter results
```

### 3.6 Clear All Filters

```gherkin
GIVEN I have multiple filters applied (category, status, work package)
WHEN I click the "Clear Filters" button
THEN all filter dropdowns reset to their "All" state
AND the search field is cleared
AND the grid displays all items
AND the grouping is removed
```

---

## 4. GROUP BOM ITEMS

### 4.1 Group by Category

```gherkin
GIVEN the BOM panel is open with items loaded
WHEN I click the "Group By" dropdown in the toolbar
THEN a dropdown menu displays with options: No Grouping, Category, Work Package, Assembly, Sub-Assembly
WHEN I select "Category"
THEN the grid groups items by their category
AND each group header shows the category name
AND each group header shows the count of items in that group
AND group headers are collapsible
```

### 4.2 Expand/Collapse Group

```gherkin
GIVEN the BOM grid is grouped by Category
AND a group is collapsed
WHEN I click the expand arrow on a group header
THEN the group expands to show all items within that category
WHEN I click the collapse arrow on an expanded group header
THEN the group collapses to hide the items
```

### 4.3 Remove Grouping via Group Panel

```gherkin
GIVEN the BOM grid is grouped by Category
AND a group chip is visible in the group panel area
WHEN I click the "X" close button on the group chip
THEN the grouping is removed
AND the grid displays items in a flat list
AND the "Group By" dropdown resets to "No Grouping"
```

### 4.4 Drag Column to Group Panel

```gherkin
GIVEN the BOM panel is open with items loaded
AND no grouping is currently applied
WHEN I drag a column header (e.g., "Work Package") to the group panel area above the grid
THEN the grid groups items by that column
AND a group chip appears in the group panel showing the grouped column name
```

---

## 5. SORT BOM ITEMS

### 5.1 Sort by Column (Ascending)

```gherkin
GIVEN the BOM panel is open with items loaded
WHEN I click on a column header (e.g., "Part Number")
THEN the grid sorts by that column in ascending order
AND a sort indicator (up arrow) appears in the column header
```

### 5.2 Sort by Column (Descending)

```gherkin
GIVEN the BOM grid is sorted by "Part Number" in ascending order
WHEN I click on the "Part Number" column header again
THEN the grid sorts by that column in descending order
AND the sort indicator changes to a down arrow
```

### 5.3 Clear Sort

```gherkin
GIVEN the BOM grid is sorted by a column
WHEN I click on the sorted column header a third time
THEN the sort is removed
AND the sort indicator disappears
AND the grid returns to its default order
```

---

## 6. SELECT BOM ITEMS

### 6.1 Select Single Item (Row Click)

```gherkin
GIVEN the BOM panel is open with items loaded
WHEN I click on a row in the grid (not on the checkbox)
THEN the item is emitted as "selected item" (for viewer highlighting)
AND the row is visually highlighted
```

### 6.2 Select Single Item (Checkbox)

```gherkin
GIVEN the BOM panel is open with items loaded
WHEN I click the checkbox on a row
THEN the row is added to the selection
AND the checkbox shows as checked
AND the selection count updates in the action bar (if visible)
```

### 6.3 Select Multiple Items

```gherkin
GIVEN the BOM panel is open with items loaded
WHEN I click the checkbox on row 1
AND I click the checkbox on row 3
AND I click the checkbox on row 5
THEN all three rows are selected
AND all three checkboxes show as checked
AND the selection count shows "3 items selected"
```

### 6.4 Select All Items

```gherkin
GIVEN the BOM panel is open with items loaded
WHEN I click the "Select All" checkbox in the header row
THEN all visible rows are selected
AND all row checkboxes show as checked
AND the header checkbox shows as checked
```

### 6.5 Deselect All Items

```gherkin
GIVEN all items are selected
WHEN I click the "Select All" checkbox in the header row
THEN all rows are deselected
AND all row checkboxes show as unchecked
AND the header checkbox shows as unchecked
```

### 6.6 Select Group (All Children)

```gherkin
GIVEN the BOM grid is grouped by Category
AND the "Pipe" group is expanded showing 10 items
WHEN I click the checkbox on the "Pipe" group header row
THEN all 10 items within the "Pipe" group are selected
AND all 10 row checkboxes show as checked
AND the group header checkbox shows as checked
```

### 6.7 Partial Group Selection (Indeterminate State)

```gherkin
GIVEN the BOM grid is grouped by Category
AND the "Pipe" group contains 10 items
WHEN I select 3 of the 10 items individually via checkboxes
THEN the group header checkbox shows an indeterminate state (partially filled)
AND only the 3 selected row checkboxes show as checked
```

---

## 7. COLUMN CONFIGURATION

### 7.1 Open Column Chooser

```gherkin
GIVEN the BOM panel is open with items loaded
WHEN I click the "Columns" button (columns icon) in the toolbar
THEN the Column Chooser modal opens
AND the modal displays a list of all available columns
AND visible columns are shown in one section
AND hidden columns are shown in another section (or indicated differently)
```

### 7.2 Hide a Column

```gherkin
GIVEN the Column Chooser modal is open
AND the "Material" column is currently visible in the grid
WHEN I drag the "Material" column from the visible section to the hidden section
THEN the "Material" column is removed from the grid
AND the Column Chooser updates to show "Material" as hidden
```

### 7.3 Show a Hidden Column

```gherkin
GIVEN the Column Chooser modal is open
AND the "Description" column is currently hidden
WHEN I drag the "Description" column from the hidden section to the visible section
THEN the "Description" column appears in the grid
AND the Column Chooser updates to show "Description" as visible
```

### 7.4 Close Column Chooser

```gherkin
GIVEN the Column Chooser modal is open
WHEN I click the close button (X) on the Column Chooser
THEN the Column Chooser modal closes
AND the grid reflects any column visibility changes made
```

### 7.5 Reorder Columns (Drag and Drop)

```gherkin
GIVEN the BOM panel is open with columns displayed
WHEN I drag the "Category" column header to the left of the "Part Number" column
THEN the "Category" column moves to the new position
AND the grid re-renders with the new column order
```

### 7.6 Resize a Column

```gherkin
GIVEN the BOM panel is open with columns displayed
WHEN I hover over the right edge of the "Name" column header
THEN the cursor changes to a resize cursor (col-resize)
WHEN I drag the column edge to the right
THEN the "Name" column width increases
AND adjacent columns adjust accordingly
```

---

## 8. 3D VIEWER SYNCHRONIZATION

### 8.1 BOM Selection → Viewer Highlight (Auto-Select ON)

```gherkin
GIVEN the BOM panel is open with items loaded
AND the "Auto-Select" toggle is enabled (ON)
AND items have associated Revit Element IDs
WHEN I select one or more items in the BOM grid
THEN the corresponding elements are highlighted in the 3D Viewer
AND the Viewer selection count badge updates
```

### 8.2 Viewer Selection → BOM Highlight (Auto-Select ON)

```gherkin
GIVEN the BOM panel is open with items loaded
AND the "Auto-Select" toggle is enabled (ON)
WHEN I select elements in the 3D Viewer (by clicking on model elements)
THEN the corresponding BOM items are selected in the grid
AND the selected rows are visually highlighted
AND the row checkboxes show as checked
```

### 8.3 Disable Auto-Select

```gherkin
GIVEN the BOM panel is open
AND the "Auto-Select" toggle is enabled (ON)
WHEN I click the "Auto-Select" toggle to turn it OFF
THEN the toggle shows as disabled
AND subsequent BOM selections do NOT highlight elements in the 3D Viewer
AND subsequent Viewer selections do NOT select items in the BOM grid
```

### 8.4 Enable Auto-Select

```gherkin
GIVEN the BOM panel is open
AND the "Auto-Select" toggle is disabled (OFF)
WHEN I click the "Auto-Select" toggle to turn it ON
THEN the toggle shows as enabled
AND BOM ↔ Viewer selection synchronization is restored
```

---

## 9. PANEL OPERATIONS

### 9.1 Resize Panel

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

### 9.2 Detach Panel to New Window

```gherkin
GIVEN the BOM panel is open in the main viewer
WHEN I click the "Detach" button (open in new window icon)
THEN a new browser window opens
AND the new window displays the BOM panel in full-page mode
AND the BOM panel closes in the main viewer
AND the new window syncs selection state with the main viewer via BroadcastChannel
```

### 9.3 Close Detached Window

```gherkin
GIVEN the BOM panel is open in a detached window
WHEN I close the detached browser window
THEN the detached window closes
AND the main viewer detects the window closure
```

### 9.4 Cross-Window Selection Sync

```gherkin
GIVEN the BOM panel is open in a detached window
AND the main viewer is visible with the 3D model
WHEN I select elements in the 3D Viewer (main window)
THEN the corresponding BOM items are selected in the detached window
AND the selection is highlighted in both windows
```

### 9.5 Cross-Window Filter Sync

```gherkin
GIVEN the BOM panel is open in a detached window
WHEN I change the Category filter to "Valve" in the detached window
THEN the filter is applied in the detached window
AND the same filter is synced to any other open BOM panel windows
AND the grid filters update in all synchronized windows
```

### 9.6 Close Panel

```gherkin
GIVEN the BOM panel is open in the main viewer
WHEN I click the "Close" button (X) on the panel header
THEN the BOM panel closes
AND the 3D Viewer expands to fill the available space
```

---

## 10. EXPORT BOM DATA

### 10.1 Export to CSV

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

## 11. CREATE ASSEMBLY FROM SELECTION

### 11.1 Initiate Create Assembly

```gherkin
GIVEN the BOM panel is open
AND I have selected 5 BOM items via checkboxes
WHEN I click the "Create Assembly" action button
THEN a dialog/action is triggered to create an assembly from the 5 selected items
AND the selected items are passed to the assembly creation process
```

---

## 12. CREATE WORK PACKAGE FROM SELECTION

### 12.1 Initiate Create Work Package

```gherkin
GIVEN the BOM panel is open
AND I have selected 10 BOM items via checkboxes
WHEN I click the "Create Work Package" action button
THEN a dialog/action is triggered to create a work package from the 10 selected items
AND the selected items are passed to the work package creation process
```

---

## 13. TOOLBAR COLLAPSE/EXPAND

### 13.1 Collapse Toolbar

```gherkin
GIVEN the BOM panel is open
AND the toolbar is expanded showing all filter controls
WHEN I click the toolbar collapse button
THEN the toolbar collapses to a minimal state
AND the collapse state is saved to localStorage
```

### 13.2 Expand Toolbar

```gherkin
GIVEN the BOM panel is open
AND the toolbar is collapsed
WHEN I click the toolbar expand button
THEN the toolbar expands to show all filter controls
AND the expand state is saved to localStorage
```

---

## 14. STATE PERSISTENCE

### 14.1 Persist Grid State on Page Refresh

```gherkin
GIVEN I have the BOM panel open
AND I have applied filters (Category: Pipe, Status: Approved)
AND I have set grouping (Group By: Work Package)
WHEN I refresh the browser page
AND I reopen the BOM panel
THEN the previously applied filters are restored
AND the grouping is restored
AND the toolbar collapse state is restored
```

---

## Summary

| # | Workflow | Scenarios |
|---|----------|-----------|
| 1 | View BOM Data | 3 |
| 2 | Search BOM Items | 2 |
| 3 | Filter BOM Items | 6 |
| 4 | Group BOM Items | 4 |
| 5 | Sort BOM Items | 3 |
| 6 | Select BOM Items | 7 |
| 7 | Column Configuration | 6 |
| 8 | 3D Viewer Synchronization | 4 |
| 9 | Panel Operations | 6 |
| 10 | Export BOM Data | 1 |
| 11 | Create Assembly | 1 |
| 12 | Create Work Package | 1 |
| 13 | Toolbar Collapse/Expand | 2 |
| 14 | State Persistence | 1 |
| **Total** | | **47 scenarios** |

---

## Data Model Reference

### BOMItem Fields

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Unique identifier |
| `globalId` | string | Unique across all models |
| `partNumber` | string | Part number |
| `name` | string | Part name |
| `description` | string | Part description |
| `category` | BOMCategory | Pipe, Fitting, Valve, etc. |
| `familyName` | string | Family/category name |
| `quantity` | number | Number of pieces |
| `length` | number | Length in project units |
| `size` | string | Display size (e.g., "6\"") |
| `weight` | number | Unit weight in lb |
| `totalWeight` | number | Calculated: weight × quantity |
| `status` | BOMItemStatus | pending, validated, approved, etc. |
| `workPackageId` | string | Associated work package |
| `workPackageName` | string | Work package display name |
| `spoolId` | string | Associated assembly/spool |
| `spoolName` | string | Assembly display name |
| `revitElementIds` | string[] | 3D viewer element mapping |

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
