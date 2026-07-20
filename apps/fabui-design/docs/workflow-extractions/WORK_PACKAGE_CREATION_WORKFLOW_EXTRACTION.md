# Work Package Creation & Management Workflow Extraction

**Purpose:** Source document for user story generation  
**Detail Level:** Granular (step-by-step UI interactions)  
**Format:** Gherkin-style scenarios  
**Source:** Derived from requirements recording by Ian Struthers (2026-03-18)  
**Recording:** `Work Package Creation Requirements demo.mp4`  
**Jira Epics:**

- **FAB-116** — Defining work packages (Workflows 1–3, 20 scenarios)
- **FAB-118** — Manage work packages: project & master lists (Workflows 4–10, 25 scenarios)

---

## Table of Contents

### FAB-116: Defining work packages

1. [Create Work Package from Project List](#1-create-work-package-from-project-list)
2. [Create Work Package from Master List](#2-create-work-package-from-master-list)
3. [Create Work Package from 3D Viewer](#3-create-work-package-from-3d-viewer)

### FAB-118: Manage work packages (project & master lists)

4. [View Project Work Package List](#4-view-project-work-package-list)
5. [View Master Work Package List](#5-view-master-work-package-list)
6. [Search Work Packages](#6-search-work-packages)
7. [Sort Work Packages](#7-sort-work-packages)
8. [Filter Work Packages](#8-filter-work-packages)
9. [Column Configuration](#9-column-configuration)
10. [Bulk Status Actions](#10-bulk-status-actions)

---

## FAB-116: Defining work packages

## 1. CREATE WORK PACKAGE FROM PROJECT LIST

### Flow Diagram

```mermaid
flowchart LR
    ProjectWPList["Project Work Package List"] -->|"Click 'New Work Package'"| Modal["Creation Modal"]
    Modal -->|"Enter prefix"| AutoNumber["Auto-number populates"]
    AutoNumber -->|"Fill fields"| FieldsComplete["Form populated"]
    FieldsComplete -->|"Click 'Create'"| Created["WP added to list, highlighted"]
    FieldsComplete -->|"Click 'Cancel'"| ConfirmDiscard["Confirm discard prompt"]
    ConfirmDiscard -->|"Confirm"| ProjectWPList
    ConfirmDiscard -->|"Dismiss"| FieldsComplete
```

### 1.1 Open Creation Modal from Project

```gherkin
GIVEN I am viewing the work packages list within an existing project
WHEN I click the "New Work Package" button
THEN a creation modal opens
AND the modal displays input fields for: Prefix, Number, Due Date, Status, Workshop, Description
AND the modal displays expandable sections for: Dates (VDC Due Date, Fabrication Start Date) and Tags
```

### 1.2 Enter Work Package Prefix

```gherkin
GIVEN the work package creation modal is open within a project context
WHEN I enter a prefix value (e.g., "WP")
THEN the Number field automatically populates with the next sequential number for that prefix within the project
AND the number is determined by the highest existing work package number for that prefix plus one
```

### 1.3 Change Prefix Resets Number

```gherkin
GIVEN the work package creation modal is open
AND I have entered a prefix "WP" with auto-populated number "5"
WHEN I change the prefix to "HP"
THEN the Number field resets to "1" if no previous work packages exist with the prefix "HP" for this project
```

### 1.4 Set Due Date

```gherkin
GIVEN the work package creation modal is open
WHEN I click the "Due Date" date picker field
THEN a calendar date picker is displayed
AND the due date is optional at the point of creation
AND the due date represents the primary on-site delivery date for the work package
```

### 1.5 Select Status

```gherkin
GIVEN the work package creation modal is open
WHEN I view the "Status" field
THEN the status defaults to "Draft"
AND I can select an alternative status from the dropdown
AND the status must be set to "Ready" before the work package can be released to fabrication
```

### 1.6 Select Workshop

```gherkin
GIVEN the work package creation modal is open
AND only one workshop is configured for the project
WHEN I view the "Workshop" dropdown field
THEN the workshop field defaults to the single configured workshop

GIVEN the work package creation modal is open
AND multiple workshops are configured for the project
WHEN I view the "Workshop" dropdown field
THEN the workshop field is left blank for the user to select or leave empty
AND a workshop must be specified when the work package status is set to "Ready"
```

### 1.7 Enter Description

```gherkin
GIVEN the work package creation modal is open
WHEN I click the "Description" field
THEN I can enter free-form multi-line text
AND the description is optional
```

### 1.8 Set Additional Dates

```gherkin
GIVEN the work package creation modal is open
WHEN I expand the "Dates" section
THEN I see input fields for "VDC Due Date" and "Fabrication Start Date"
AND both dates are optional at the point of creation
```

### 1.9 Add Tags

```gherkin
GIVEN the work package creation modal is open
WHEN I expand the "Tags" section
THEN I can select from existing generic tags or create new tags
AND new tags are limited to a maximum of 20 characters
AND I can add a maximum of 5 tags per work package
```

### 1.10 Cancel with Unsaved Changes

```gherkin
GIVEN the work package creation modal is open
AND I have entered data into one or more fields
WHEN I click the "Cancel" button
THEN a confirmation prompt appears asking if I wish to discard my changes
AND if I confirm, the modal closes and no work package is created
AND if I dismiss, the modal remains open with my entered data preserved
```

### 1.11 Create Work Package

```gherkin
GIVEN the work package creation modal is open
AND I have entered required fields (prefix, number)
WHEN I click the "Create" button
THEN the new work package is created with status "Draft" (or the selected status)
AND the work package is added to the project work package list
AND the newly created work package row is temporarily highlighted in the list
```

---

## 2. CREATE WORK PACKAGE FROM MASTER LIST

### Flow Diagram

```mermaid
flowchart LR
    MasterWPList["Master Work Package List"] -->|"Click 'New Work Package'"| ModalMaster["Creation Modal"]
    ModalMaster -->|"Select project (mandatory)"| ProjectSelected["Project chosen"]
    ProjectSelected -->|"Enter prefix"| AutoNumberMaster["Auto-number populates"]
    AutoNumberMaster -->|"Fill remaining fields"| FieldsCompleteMaster["Form populated"]
    FieldsCompleteMaster -->|"Click 'Create'"| CreatedMaster["WP added to master list, highlighted"]
```

### 2.1 Open Creation Modal from Master List

```gherkin
GIVEN I am viewing the master work package list (all projects)
WHEN I click the "New Work Package" button
THEN a creation modal opens
AND the first field displayed is a "Project" dropdown, which is mandatory
AND the project dropdown is searchable to help find the relevant project
AND only existing Corsa projects are available for selection
```

### 2.2 Select Project

```gherkin
GIVEN the work package creation modal is open from the master list
WHEN I select a project from the searchable "Project" dropdown
THEN the prefix and numbering logic is applied based on the selected project's existing work packages
AND all other input fields become available (Prefix, Number, Due Date, Status, Workshop, Description, Dates, Tags)
```

### 2.3 Create from Master List

```gherkin
GIVEN the work package creation modal is open from the master list
AND I have selected a project and filled in the required fields
WHEN I click the "Create" button
THEN the new work package is created and associated with the selected project
AND the work package appears in the master work package list
AND the newly created work package row is temporarily highlighted
AND all other behavior (prefix/number, due date, status, workshop, description, dates, tags) is identical to creating from the project work package list
```

---

## 3. CREATE WORK PACKAGE FROM 3D VIEWER

### Flow Diagram

```mermaid
flowchart LR
    Viewer3D["3D Model Viewer"] -->|"Open Work Packages side panel"| SidePanel["WP Side Panel"]
    SidePanel -->|"Click 'New Work Package'"| CreationForm["Creation Form (inline)"]
    CreationForm -->|"Fill fields + 'Create and Continue'"| WPCreated["WP created, number auto-increments"]
    WPCreated -->|"Continue filling next WP"| CreationForm
    WPCreated -->|"Click Cancel or tick icon"| ExitMode["Exit creation mode, show WP list"]
```

### 3.1 Open Creation Form in 3D Viewer

```gherkin
GIVEN I am viewing the 3D model viewer
AND I have opened the work packages side panel
WHEN I click the "New Work Package" button in the side panel
THEN an inline creation form appears within the side panel
AND the form has the same input fields as the modal: Prefix, Number, Due Date, Status, Workshop, Description, Dates, Tags
AND the form logic for prefix, numbering, due date, status, workshop, description, dates, and tags is identical to the project list creation modal
```

### 3.2 Create and Continue

```gherkin
GIVEN the work package creation form is open in the 3D viewer side panel
AND I have filled in the required fields
WHEN I click the "Create and Continue" button
THEN the work package is created with the entered properties
AND the Number field automatically increments to the next sequential number for the current prefix
AND the form remains open in creation mode for the next work package
AND other fields retain their previous values where appropriate
```

### 3.3 Continuous Creation Mode

```gherkin
GIVEN I have created a work package using "Create and Continue" in the 3D viewer
WHEN I view the creation form
THEN the form is pre-populated with the next sequential number
AND I can immediately enter details for the next work package
AND I can repeat this process to create multiple work packages in sequence
```

### 3.4 Exit Creation Mode via Cancel

```gherkin
GIVEN I am in continuous creation mode in the 3D viewer work packages side panel
WHEN I click the "Cancel" button
THEN the creation mode exits
AND the side panel displays the list of all work packages created for this project
```

### 3.5 Exit Creation Mode via Tick Icon

```gherkin
GIVEN I am in continuous creation mode in the 3D viewer work packages side panel
WHEN I click the tick icon at the top of the work packages side panel
THEN the creation mode exits
AND the side panel displays the list of all work packages created for this project
```

### 3.6 3D Model Element Selection (Out of Scope)

```gherkin
GIVEN I am creating a work package from the 3D viewer side panel
WHEN I view the creation form
THEN it will be possible to select elements from the 3D model to assign to the work package
BUT this functionality is out of scope for the current set of user stories
```

---

## FAB-118: Manage work packages (project & master lists)

## 4. VIEW PROJECT WORK PACKAGE LIST

### Flow Diagram

```mermaid
flowchart LR
    Project["Project"] -->|"Click 'Work Packages'"| ProjectWPList["Project WP List"]
    ProjectWPList -->|"View columns"| DataGrid["Data Grid with WP columns"]
```

### 4.1 Access Project Work Package List

```gherkin
GIVEN I have navigated to an existing project
WHEN I click on "Work Packages" to access the work package list
THEN the project work package list is displayed
AND the list shows all work packages belonging to the current project
```

### 4.2 View Work Package Columns

```gherkin
GIVEN the project work package list is displayed
WHEN I view the data grid
THEN I can see the following columns reflecting work package data:
  | Column              | Description                                      |
  | Package ID          | Prefix plus number (e.g., "WP-1024")             |
  | Description         | Work package description text                     |
  | Status              | Current status (Draft, Ready, In Progress, etc.)  |
  | Workshop            | Assigned workshop name                            |
  | Due Date            | Primary on-site due date                          |
  | VDC Due Date        | VDC team due date                                 |
  | Fabrication Start   | Fabrication start date                            |
  | Tags                | Applied categorization tags                       |
  | Work Area           | Assigned work area (future scope)                 |
  | Progress            | Completion progress (future scope)                |
  | Materials           | Required materials (future scope)                 |
```

### 4.3 View Empty State

```gherkin
GIVEN I have navigated to a project with no work packages
WHEN the project work package list is displayed
THEN an empty state is shown
AND the "New Work Package" button is available to create the first work package
```

---

## 5. VIEW MASTER WORK PACKAGE LIST

### Flow Diagram

```mermaid
flowchart LR
    MasterNav["Navigate to Master WP List"] -->|"View all projects"| MasterGrid["Master WP Grid"]
    MasterGrid -->|"Identify project"| ProjectColor["Project color bar + Project column"]
```

### 5.1 Access Master Work Package List

```gherkin
GIVEN I am in the application
WHEN I navigate to the master work package list
THEN a list of all work packages across all open projects is displayed
AND the list includes all columns from the project work package list
AND an additional "Project" column is displayed indicating which project each work package belongs to
```

### 5.2 View Project Color Indicator

```gherkin
GIVEN the master work package list is displayed
WHEN I view the data grid
THEN each row displays a colored indication bar on the left side
AND the color corresponds to the project's assigned color
AND projects are automatically assigned a color when created in Corsa
AND the color bar helps identify which project a work package belongs to without reading the project name column
```

### 5.3 View Work Packages Across Projects

```gherkin
GIVEN the master work package list is displayed
AND multiple projects have work packages
WHEN I view the list
THEN work packages from all open projects are shown together
AND each work package's project affiliation is identifiable via the project column and the color indicator bar
```

---

## 6. SEARCH WORK PACKAGES

### Flow Diagram

```mermaid
flowchart LR
    WPList["Work Package List"] -->|"Type in search bar"| Searching["Searching across fields"]
    Searching -->|"Results found"| FilteredResults["Grid shows matching WPs"]
    Searching -->|"No results"| EmptySearch["Empty state shown"]
```

### 6.1 Search Work Packages by Text

```gherkin
GIVEN the work package list is displayed (project or master)
WHEN I type text into the search bar at the top of the list
THEN the grid filters in real-time to show only work packages matching the search criteria
AND the search matches across all appropriate fields (Package ID, Description, Tags, etc.)
```

### 6.2 Clear Search

```gherkin
GIVEN I have entered search text and the grid is showing filtered results
WHEN I clear the search bar
THEN the grid returns to showing all work packages (subject to any active filters)
```

---

## 7. SORT WORK PACKAGES

### 7.1 Sort by Column Header

```gherkin
GIVEN the work package list is displayed (project or master)
WHEN I click on a column header (e.g., "Due Date", "Package ID", "Status")
THEN the list is sorted in ascending order by that column
AND a sort indicator is displayed on the column header
```

### 7.2 Toggle Sort Direction

```gherkin
GIVEN the work package list is sorted in ascending order by a column
WHEN I click the same column header again
THEN the sort direction toggles to descending order
AND the sort indicator updates to reflect the descending direction
```

### 7.3 Sort by Different Column

```gherkin
GIVEN the work package list is sorted by one column
WHEN I click a different column header
THEN the list is re-sorted by the new column in ascending order
AND the previous sort is cleared
```

---

## 8. FILTER WORK PACKAGES

### Flow Diagram

```mermaid
flowchart LR
    WPList["Work Package List"] -->|"Open filter panel"| FilterPanel["Filter Panel (right side)"]
    FilterPanel -->|"Select filter criteria"| LiveFilter["Grid updates automatically"]
    LiveFilter -->|"Apply more filters"| LiveFilter
    LiveFilter -->|"Clear filters"| WPList
```

### 8.1 Open Filter Panel

```gherkin
GIVEN the work package list is displayed (project or master)
WHEN I click the filter panel toggle
THEN the filter panel opens on the right side of the screen
AND the filter panel displays filter options for all relevant work package fields
AND the filter panel is available for both the project and master work package lists
```

### 8.2 Filter by Available Fields

```gherkin
GIVEN the filter panel is open
WHEN I view the available filter options
THEN I can filter by the following fields:
  | Filter Field        | Description                              |
  | Project             | Filter by project (master list only)     |
  | Workshop            | Filter by assigned workshop              |
  | Status              | Filter by work package status            |
  | Released to Shop    | Filter by release status                 |
  | Due Date            | Filter by primary due date range         |
  | VDC Due Date        | Filter by VDC due date range             |
  | Fabrication Start   | Filter by fabrication start date range   |
  | Tags                | Filter by applied tags                   |
  | Materials           | Filter by material types (future scope)  |
  | Work Area           | Filter by work area (future scope)       |
```

### 8.3 Apply Live Filtering

```gherkin
GIVEN the filter panel is open
WHEN I select a filter criterion (e.g., Status = "Draft")
THEN the grid automatically updates to show only work packages matching the applied filter
AND no separate "Apply" button is needed — filtering is live
AND the filter state is visually indicated in the filter panel
```

### 8.4 Apply Multiple Filters

```gherkin
GIVEN I have applied a filter (e.g., Status = "Draft")
WHEN I apply an additional filter (e.g., Workshop = "Pipe Shop")
THEN the grid updates to show only work packages matching all active filters (AND logic)
AND both active filters are visually indicated in the filter panel
```

### 8.5 Clear All Filters

```gherkin
GIVEN one or more filters are active
WHEN I click the "Clear All" option in the filter panel
THEN all filters are removed
AND the grid returns to showing all work packages
```

---

## 9. COLUMN CONFIGURATION

### 9.1 Open Column Picker

```gherkin
GIVEN the work package list is displayed (project or master)
WHEN I click the column picker control
THEN a column selection interface is displayed
AND it shows all available columns with checkboxes indicating which are currently visible
```

### 9.2 Toggle Column Visibility

```gherkin
GIVEN the column picker is open
WHEN I uncheck a column (e.g., "VDC Due Date")
THEN the column is hidden from the data grid
AND the grid adjusts to fill the available space

GIVEN the column picker is open
WHEN I check a previously hidden column
THEN the column becomes visible in the data grid
```

### 9.3 Reorder Columns by Drag and Drop

```gherkin
GIVEN the work package list is displayed with multiple visible columns
WHEN I drag a column header to a new position
THEN the column moves to the new position in the grid
AND the grid layout updates immediately
AND the new column order persists for the current session
```

---

## 10. BULK STATUS ACTIONS

### Flow Diagram

```mermaid
flowchart LR
    WPList["Work Package List"] -->|"Check one or more rows"| Selected["Rows selected"]
    Selected -->|"Draft WPs selected"| ReleaseOption["'Release to Shop' option appears"]
    Selected -->|"Released WPs selected"| UnreleaseOption["'Unrelease from Shop' option appears"]
    Selected -->|"Any WPs selected"| HoldOption["'Put on Hold' / 'Take off Hold' option appears"]
    ReleaseOption -->|"Click 'Release to Shop'"| StatusReady["Status changes to Ready"]
    UnreleaseOption -->|"Click 'Unrelease from Shop'"| StatusDraft["Status returns to Draft"]
    HoldOption -->|"Click 'Put on Hold'"| OnHold["Hold status set to true"]
```

### 10.1 Select Work Packages for Bulk Actions

```gherkin
GIVEN the work package list is displayed (project or master)
WHEN I check the checkbox on the left side of one or more rows
THEN the selected rows are visually highlighted
AND contextual action options appear at the top right of the grid
AND the available options depend on the status of the selected work packages
```

### 10.2 Release to Shop

```gherkin
GIVEN I have selected one or more work packages that are in "Draft" status
AND the selected work packages have a due date and workshop specified
WHEN I click the "Release to Shop" action
THEN the status of the selected work packages changes from "Draft" to "Ready"
AND the work packages become visible to the shop floor
AND the grid updates to reflect the new status
```

### 10.3 Unrelease from Shop

```gherkin
GIVEN I have selected one or more work packages with a status beyond "Draft" (e.g., "Ready")
WHEN I click the "Unrelease from Shop" action
THEN the status of the selected work packages returns to "Draft"
AND the work packages are no longer visible to the shop floor
AND the grid updates to reflect the reverted status
```

### 10.4 Put on Hold

```gherkin
GIVEN I have selected one or more work packages
WHEN I click the "Put on Hold" action
THEN the hold status of each selected work package is set to true
AND the work package is visually indicated as being on hold in the grid
AND the primary status field is preserved (hold is independent of the primary status)
AND downstream behavior related to visibility of on-hold work packages will be scoped in future stories
```

### 10.5 Take off Hold

```gherkin
GIVEN I have selected one or more work packages that are currently on hold
WHEN I click the "Take off Hold" action
THEN the hold status of each selected work package is set to false
AND the on-hold visual indicator is removed
AND the primary status remains unchanged
```

### 10.6 Contextual Action Visibility

```gherkin
GIVEN I have selected work packages via checkboxes
WHEN I view the contextual actions at the top right
THEN the following logic determines which actions are visible:
  | Selected WP Status            | Available Actions                            |
  | All in "Draft"                | "Release to Shop", "Put on Hold"             |
  | All beyond "Draft"            | "Unrelease from Shop", "Put on Hold"         |
  | All on hold                   | "Take off Hold"                               |
  | Mixed statuses                | Only actions valid for all selected WPs       |
```

---

## Summary

| #         | Workflow                              | Epic    | Scenarios        |
| --------- | ------------------------------------- | ------- | ---------------- |
| 1         | Create Work Package from Project List | FAB-116 | 11               |
| 2         | Create Work Package from Master List  | FAB-116 | 3                |
| 3         | Create Work Package from 3D Viewer    | FAB-116 | 6                |
| 4         | View Project Work Package List        | FAB-118 | 3                |
| 5         | View Master Work Package List         | FAB-118 | 3                |
| 6         | Search Work Packages                  | FAB-118 | 2                |
| 7         | Sort Work Packages                    | FAB-118 | 3                |
| 8         | Filter Work Packages                  | FAB-118 | 5                |
| 9         | Column Configuration                  | FAB-118 | 3                |
| 10        | Bulk Status Actions                   | FAB-118 | 6                |
| **Total** |                                       |         | **45 scenarios** |

---

## Workflow Overview

```mermaid
flowchart TD
    subgraph creation ["Work Package Creation"]
        A1["Project WP List"] -->|"New WP modal"| A2["Create WP"]
        A3["Master WP List"] -->|"New WP modal (project required)"| A2
        A4["3D Viewer Side Panel"] -->|"Create and Continue"| A2
    end
    subgraph viewing ["Work Package Viewing"]
        B1["Project WP List"] -->|"View project WPs"| B2["Data Grid"]
        B3["Master WP List"] -->|"View all WPs + project color bar"| B2
    end
    subgraph management ["Work Package Management"]
        B2 -->|"Search"| C1["Filtered Results"]
        B2 -->|"Sort"| C2["Sorted Results"]
        B2 -->|"Filter panel"| C3["Filtered by fields"]
        B2 -->|"Column picker"| C4["Customized columns"]
        B2 -->|"Select + action"| C5["Status updated"]
    end
    creation --> viewing
    viewing --> management
```

---

## Scenario Coverage

| State Category   | Covered | Missing                            | Notes                                                            |
| ---------------- | ------- | ---------------------------------- | ---------------------------------------------------------------- |
| Happy path       | Yes     | -                                  | All 3 creation paths, viewing, management                        |
| Loading states   | No      | Loading grid                       | Not described in transcript; implement per standard patterns     |
| Empty states     | Partial | -                                  | 4.3 covers empty project list                                    |
| Error states     | No      | Creation errors, network errors    | Not described in transcript; implement per standard patterns     |
| Validation       | Partial | -                                  | Prefix/number auto-logic, due date/workshop required for "Ready" |
| Permissions/auth | No      | Role-based access                  | Not described in transcript                                      |
| Offline/degraded | No      | -                                  | Not described in transcript                                      |
| Mobile behavior  | Partial | -                                  | Column picker implies device adaptation (15:08 timestamp)        |
| Dark mode        | N/A     | -                                  | Handled by design system                                         |
| Accessibility    | No      | Keyboard navigation, screen reader | Not described in transcript                                      |
| Edge cases       | Partial | Concurrent edits, large datasets   | Prefix collision logic partially covered                         |

**Coverage Score:** 4/11 categories fully covered (happy path, empty states partially, validation partially, edge cases partially)

---

## Data Model Reference

### WorkPackage Fields

| Field                 | Type                 | Description                                                     |
| --------------------- | -------------------- | --------------------------------------------------------------- |
| `id`                  | string               | Unique identifier                                               |
| `packageId`           | string               | Display ID: prefix + number (e.g., "WP-1024")                   |
| `name`                | string               | Human-readable name                                             |
| `description`         | string (optional)    | Multi-line free-form description                                |
| `projectId`           | string               | Reference to the associated Corsa project                       |
| `status`              | WorkPackageStatus    | Current lifecycle status                                        |
| `workshopAssignments` | WorkshopAssignment[] | Workshop(s) the WP is assigned to                               |
| `needByDate`          | Date (optional)      | Primary on-site due date (required before status = "Ready")     |
| `dueDate`             | Date (optional)      | Alias for needByDate                                            |
| `tags`                | string[]             | Categorization tags (max 5, each max 20 chars)                  |
| `workAreaSlugs`       | string[]             | Assigned work area identifiers                                  |
| `materials`           | Material[]           | Required materials (future scope for this feature set)          |
| `progress`            | number               | Completion percentage 0-100 (future scope for this feature set) |
| `isReleasedToShop`    | boolean              | Whether the WP is visible to the shop floor                     |
| `releasedAt`          | Date (optional)      | Timestamp of release to shop                                    |
| `createdAt`           | Date                 | Creation timestamp                                              |
| `updatedAt`           | Date                 | Last modification timestamp                                     |

### WorkPackageStatus Values

- `Draft` - Default status for newly created work packages
- `Ready` - Work package is released to fabrication (requires due date + workshop)
- `In Progress` - Fabrication has started
- `At Risk` - Work package is at risk of missing deadlines
- `Complete` - Fabrication is complete
- `Hold` - Work package is paused (independent hold flag also exists)

### Additional Date Fields (from transcript)

| Field             | Type            | Description                        |
| ----------------- | --------------- | ---------------------------------- |
| VDC Due Date      | Date (optional) | Due date for VDC team coordination |
| Fabrication Start | Date (optional) | Planned fabrication start date     |

### Workshop Fields

| Field       | Type           | Description                                   |
| ----------- | -------------- | --------------------------------------------- |
| `id`        | string         | Unique identifier                             |
| `slug`      | string         | URL-friendly identifier (used in assignments) |
| `name`      | string         | Display name (e.g., "Pipe Shop")              |
| `code`      | string         | Short code for compact display (e.g., "PS")   |
| `status`    | WorkshopStatus | Operational status                            |
| `color`     | string         | Brand/accent color for UI                     |
| `workAreas` | WorkArea[]     | Child work areas                              |

### Project Fields (from transcript context)

| Field   | Type   | Description                                                 |
| ------- | ------ | ----------------------------------------------------------- |
| `id`    | string | Unique identifier                                           |
| `name`  | string | Project name                                                |
| `color` | string | Auto-assigned project color (for master list indicator bar) |

### Tag Constraints

- Maximum 20 characters per tag
- Maximum 5 tags per work package
- Tags can be selected from existing generic tags or created as new

### Hold Status (from transcript)

The hold status is **independent** of the primary `status` field:

| Property   | Type    | Description                                   |
| ---------- | ------- | --------------------------------------------- |
| `isOnHold` | boolean | Whether the work package is currently on hold |

The primary status is preserved when a work package is put on hold, allowing it to be taken off hold and resume at its previous status.

---

## Notes

### Placeholder Work Packages

The scenarios in this extraction focus on "placeholder work packages" — work packages created **before** 3D models are published from Revit for fabrication. The intent is for the field foreman or project team to define these in advance to:

- Establish a project schedule
- Provide visibility to VDC and fabrication teams
- Communicate required delivery dates to upstream departments

### Out of Scope (for current user stories)

- 3D model element selection during work package creation (3.6)
- Customizable statuses (separate user story)
- Workshop and work area configuration (separate user story)
- Downstream behavior when work packages are released to shop or placed on hold
- Future columns: materials, work area, progress (visible in grid but future scope)

### Transcript Timestamps

| Timestamp Range     | Topic                                              |
| ------------------- | -------------------------------------------------- |
| 00:00:00 - 00:01:30 | Purpose and overview of placeholder work packages  |
| 00:01:30 - 00:02:49 | Creating WPs within a project, prefix/number logic |
| 00:02:49 - 00:04:01 | Due date, status, customizable statuses            |
| 00:04:01 - 00:05:27 | Workshop selection, description, additional dates  |
| 00:05:27 - 00:06:59 | Tags, cancel with unsaved changes                  |
| 00:06:59 - 00:08:15 | Creating from master list, project selection       |
| 00:08:15 - 00:09:45 | Creating from 3D viewer side panel                 |
| 00:09:45 - 00:10:55 | Create and Continue mode, exit creation mode       |
| 00:10:55 - 00:12:17 | Project WP list columns, sorting, search           |
| 00:12:17 - 00:13:42 | Master WP list, project column, color indicator    |
| 00:13:42 - 00:15:08 | Filter panel, available filter fields              |
| 00:15:08 - 00:16:23 | Column picker, column reorder, device adaptation   |
| 00:16:23 - 00:19:22 | Bulk actions: release, unrelease, hold/unhold      |

---

## Next Step: Generate User Stories

After reviewing this workflow extraction, generate user stories using the companion template.

### Output Location

```
apps/fabui-design/docs/
└── workflow-extractions/
    ├── WORK_PACKAGE_CREATION_WORKFLOW_EXTRACTION.md  ← This file
    └── WORK_PACKAGE_CREATION_USER_STORIES.md         ← User stories file
```

### Process

1. Group related scenarios into user stories (1-7 scenarios per story)
2. Identify personas (Site Superintendent, VDC Coordinator, Workshop Superintendent, Project Manager)
3. Write stories in "As a / I want to / So that" format
4. Extract acceptance criteria from GIVEN/WHEN/THEN
5. Assign priority (High/Medium/Low)
6. Create summary table

**See:** `docs/guides/WORKFLOW_EXTRACTION_PROCESS.md` for detailed instructions
