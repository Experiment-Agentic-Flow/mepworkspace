# Work Package Creation & Management User Stories

**Generated From:** `workflow-extractions/WORK_PACKAGE_CREATION_WORKFLOW_EXTRACTION.md`  
**Date:** March 2026  
**Total Scenarios:** 45  
**User Stories:** 11 (+ 4 deferred)  
**Jira Epics:**

- **FAB-116** — Defining work packages (US-1 – US-3)
- **FAB-118** — Manage work packages: project & master lists (US-4 – US-11)

---

## Table of Contents

### FAB-116: Defining work packages

1. [US-1: Create Placeholder Work Package from Project List](#us-1-create-placeholder-work-package-from-project-list)
2. [US-2: Create Placeholder Work Package from Master List](#us-2-create-placeholder-work-package-from-master-list)
3. [US-3: Create Placeholder Work Package from 3D Viewer](#us-3-create-placeholder-work-package-from-3d-viewer)

### FAB-118: Manage work packages (project & master lists)

4. [US-4: View Project Work Package List](#us-4-view-project-work-package-list)
5. [US-5: View Master Work Package List](#us-5-view-master-work-package-list)
6. [US-6: Search Work Packages](#us-6-search-work-packages)
7. [US-7: Sort Work Packages](#us-7-sort-work-packages)
8. [US-8: Filter Work Packages](#us-8-filter-work-packages)
9. [US-9: Edit Work Package Properties](#us-9-edit-work-package-properties)
10. [US-10: Delete Work Package](#us-10-delete-work-package)
11. [US-11: Configure Work Package List Columns](#us-11-configure-work-package-list-columns)

### Out of Scope (Future)

- [~~US-12: Release Work Packages to Shop~~](#out-of-scope-future-stories)
- [~~US-13: Unrelease Work Packages from Shop~~](#out-of-scope-future-stories)
- [~~US-14: Put Work Package on Hold~~](#out-of-scope-future-stories)
- [~~US-15: Take Work Package off Hold~~](#out-of-scope-future-stories)

---

## FAB-116: Defining work packages

### US-1: Create Placeholder Work Package from Project List

**Priority:** High  
**Estimated Effort:** L  
**Jira Ref:** `FAB-254` — UI creation flow (API: FAB-221)  
**Jira Status:** `Published: FAB-254`

**As a** Site Superintendent  
**I want to** create placeholder work packages from within a project's work package list  
**So that** I can define the project schedule and give VDC and fabrication teams visibility into required delivery dates before 3D models are published

**Functional Summary:**

The Site Superintendent (field foreman) navigates to a project's work package list and clicks "New Work Package" to open a creation modal. The modal collects a prefix and number (with auto-incrementing logic based on existing work packages for that prefix within the selected project), an optional due date, a status defaulting to "Draft", an optional workshop, an optional description, optional additional dates (VDC Due Date, Fabrication Start Date), and up to 5 tags. When saved, the new work package appears in the list with a temporary highlight. If cancelled with unsaved changes, a confirmation prompt ensures data is not accidentally lost.

**Acceptance Criteria:**

- **Open modal:** Clicking "New Work Package" opens a creation modal with fields for Prefix, Number, Due Date, Status, Workshop, Description, and expandable sections for Dates and Tags
- **Default Prefix** The prefix field is populated with the prefix of the last work package created for the selected project. If this is the first work package for this project, prefix should be blank
- **Auto-number by prefix:** Entering a prefix auto-populates the Number field with the next sequential number for that prefix within the project
- **Prefix change resets number:** Changing the prefix recalculates the next number; if no WPs exist with the new prefix, the number resets to 1
- **Due date optional at creation:** The due date (primary on-site date) is optional during creation but must be specified before status can be set to "Ready"
- **Status defaults to Draft:** Status defaults to "Draft"; alternative statuses are selectable from a dropdown
- **Workshop defaults when single:** If only one workshop is configured, it auto-fills; if multiple, the field is blank for user selection; workshop is required before status = "Ready"
- **Description is optional:** Multi-line free-form text entry
- **Additional dates optional:** VDC Due Date and Fabrication Start Date are optional at creation
- **Tag constraints:** Users can search and select from existing tags or create new ones (max 20 chars per tag, max 5 tags per work package)
- **Cancel with unsaved changes:** Clicking Cancel when data has been entered triggers a confirmation prompt; confirming discards changes, dismissing preserves them
- **Create adds to list:** Clicking "Create" saves the WP and adds it to the project work package list. A toast notification confirms successful creation. The grid scrolls to and temporarily highlights the new row. If the new work package falls outside the currently applied filters, it should not navigate to or highlight the WP

**Constraints:**

- Prefix + number combination must be unique within the project
- Customizable statuses are out of scope (separate user story)
- Workshop/work area configuration is out of scope (separate user story)

**Dependencies:**

- Projects must already exist in Corsa
- Workshop configuration must be available

**Definition of Ready:**

- Prefix/number auto-increment logic is specified
- Workshop list is available from configuration
- Tag list is available from existing data

**Definition of Done:**

- All acceptance criteria pass
- Cancel confirmation prompt works correctly
- Newly created WP appears highlighted in list
- Prefix/number auto-increment is accurate

**Out of Scope:**

- 3D model element assignment during creation
- Customizable status configuration
- Workshop and work area configuration

**Related Scenarios:** 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 1.10, 1.11

---

### US-2: Create Placeholder Work Package from Master List

**Priority:** High  
**Estimated Effort:** M  
**Jira Ref:** `FAB-255` — UI master list creation (API: FAB-221)  
**Jira Status:** `Published: FAB-255`

**As a** Site Superintendent  
**I want to** create work packages from the master work package list  
**So that** I can define work packages for any project without navigating into the project first

**Functional Summary:**

From the master work package list (which shows all work packages across all projects), the user clicks "New Work Package" and must first select an existing Corsa project from a searchable dropdown. Once the project is selected, the prefix/number auto-increment logic and all other creation behavior is identical to creating from the project list (US-1).

**Acceptance Criteria:**

- **Project selection mandatory:** The creation modal opens with a mandatory "Project" dropdown as the first field
- **Searchable project dropdown:** The project dropdown is searchable to help locate the relevant project
- **Only existing projects:** Only existing open Corsa projects appear in the dropdown
- **Same logic after project selection:** After selecting a project, prefix/number auto-increment, due date, status, workshop, description, dates, and tags all behave identically to the project list creation flow (US-1)
- **Created WP appears in master list:** Clicking "Create" saves the WP and adds it to the project work package list. A toast notification confirms successful creation. The grid scrolls to and temporarily highlights the new row. If the new work package falls outside the currently applied filters, it should not navigate to or highlight the WP

**Constraints:**

- Cannot create a work package without selecting a project
- Project must already exist in Corsa

**Dependencies:**

- US-1 (creation logic is shared)
- Project list must be available

**Definition of Ready:**

- Project list endpoint/data is available
- Searchable dropdown component is available

**Definition of Done:**

- Project selection is mandatory and searchable
- All creation behavior matches US-1 after project selection
- New WP appears highlighted in master list (when possible)

**Out of Scope:**

- Creating a new project from within the creation modal

**Related Scenarios:** 2.1, 2.2, 2.3

---

### US-3: Create Placeholder Work Package from 3D Viewer

**Priority:** Medium  
**Estimated Effort:** M  
**Jira Ref:** `FAB-256` — UI 3D viewer creation (API: FAB-221)  
**Jira Status:** `Published: FAB-256`

**As a** Site Superintendent  
**I want to** create a work package from the 3D model viewer side panel  
**So that** I can define work packages while reviewing the model without leaving the viewer

**Functional Summary:**

Within the 3D model viewer, the user opens the work packages side panel and clicks "New Work Package." An inline creation form appears with the same fields and logic as the project list modal (US-1). After clicking "Create," the work package is saved and the form closes, returning the user to the work package list in the side panel. The user can create another work package by clicking "New Work Package" again.

**Acceptance Criteria:**

- **Inline creation form:** Clicking "New Work Package" in the side panel opens an inline creation form (not a modal)
- **Same fields and logic:** Prefix, Number, Due Date, Status, Workshop, Description, Dates, Tags fields behave identically to US-1
- **Create saves and closes:** Clicking "Create" saves the work package and returns to the work package list in the side panel
- **Cancel returns to list:** Clicking Cancel closes the creation form and returns to the work package list
- **Exit via x icon:** Clicking the x icon at the top of the side panel also closes the creation form and returns to the list
- **3D element selection out of scope:** The ability to select 3D model elements for assignment is acknowledged but out of scope

**Constraints:**

- Less common for placeholder WPs since 3D models may not be published yet
- 3D model element selection is out of scope for this user story set

**Dependencies:**

- US-1 (creation logic is shared)
- 3D viewer side panel infrastructure

**Definition of Ready:**

- Work packages side panel exists in the 3D viewer
- Prefix/number auto-increment service is available

**Definition of Done:**

- Create saves the WP and returns to the list view
- Cancel and x icon both close the form correctly
- Newly created WP appears in the side panel list

**Out of Scope:**

- Selecting 3D model elements to assign to the work package
- Assembly creation within the 3D viewer

**Related Scenarios:** 3.1, 3.4, 3.5, 3.6

---

## FAB-118: Manage work packages (project & master lists)

### US-4: View Project Work Package List

**Priority:** High  
**Estimated Effort:** M  
**Jira Ref:** `FAB-257` — UI project list view (API: FAB-220)  
**Jira Status:** `Published: FAB-257`

**As a** Site Superintendent  
**I want to** view the work package list within a project  
**So that** I can see all work packages for my project with their status, dates, and assignments

**Functional Summary:**

The user navigates to a project and clicks "Work Packages" to view the project work package list. The list is presented as a data grid with columns for Package ID, Description, Status, Workshop, Due Date, VDC Due Date, Fabrication Start Date, Tags, Work Area, Progress, Quantity of assemblies and Materials. Some columns (Work Area, Progress, Materials, Quantity of assemblies) are present but will become functional in future stories.

**Acceptance Criteria:**

- **Access from project:** Clicking "Work Packages" within a project displays the project work package list
- **Column display:** The grid shows columns: Package ID (prefix + number), Description, Status, Workshop, Due Date, VDC Due Date, Fabrication Start, Tags, Work Area, Progress, Materials, Quantity of assemblies
- **All project WPs shown:** The list shows all work packages belonging to the current project
- **Empty state:** If no work packages exist, an empty state is shown with the "New Work Package" button available
- **Default sort order** The grid should be sorted by due date field (ascending) by default
- **Persisted grid layout:** Column visibility, column order, column widths, and sort preferences are persisted to localStorage so the grid restores the user's previous layout when they return

**Constraints:**

- Work Area, Progress, and Materials columns are visible but will be fully functional in future stories

**Dependencies:**

- Project navigation infrastructure
- Work package data service

**Definition of Ready:**

- Work package data is available from service
- Grid component is available
- localStorage key naming convention is defined

**Definition of Done:**

- All columns are visible and display correct data
- Empty state renders correctly
- Data loads without errors
- Grid layout (column visibility, order, widths, sort) persists across navigation and page reloads

**Related Scenarios:** 4.1, 4.2, 4.3

---

### US-5: View Master Work Package List

**Priority:** High  
**Estimated Effort:** M  
**Jira Ref:** `FAB-258` — UI master list view (API: FAB-220)  
**Jira Status:** `Published: FAB-258`

**As a** Shop Foreman
**I want to** view all work packages across all open projects in a single list  
**So that** I can get a holistic view of workload and scheduling across the organization

**Functional Summary:**

The master work package list displays all work packages from all open projects. In addition to the columns in the project list (US-4), it includes a "Project" column and a colored indication bar on the left side of each row that matches the project's assigned color, enabling quick visual identification of project affiliation.

**Acceptance Criteria:**

- **All-project view:** The master list displays work packages from all open projects
- **Project column:** An additional "Project" column shows which project each WP belongs to
- **Project color indicator bar:** Each row displays a colored bar on the left side matching the project's auto-assigned color
- **Color identification:** The color bar helps identify project affiliation without reading the project name
- **Same base columns:** All columns from the project work package list are also present
- **Persisted grid layout:** Column visibility, column order, column widths, and sort preferences are persisted to localStorage (independently from the project list) so the grid restores the user's previous layout when they return

**Constraints:**

- Project colors are automatically assigned when projects are created in Corsa
- Master list and project list persist their grid state independently (separate localStorage keys)

**Dependencies:**

- US-4 (shares base grid structure)
- Project color assignment system

**Definition of Ready:**

- Project color data is available
- Cross-project WP query is available
- localStorage key naming convention is defined (separate from project list)

**Definition of Done:**

- Project column displays correct project name
- Color indicator bar matches project color
- WPs from all open projects are displayed
- Grid layout (column visibility, order, widths, sort) persists independently from the project list

**Related Scenarios:** 5.1, 5.2, 5.3

---

### US-6: Search Work Packages

**Priority:** High  
**Estimated Effort:** S  
**Jira Ref:** `FAB-259` — UI search experience (API: FAB-224)  
**Jira Status:** `Published: FAB-259`

**As a** Corsa user
**I want to** search work packages by typing text into a search bar  
**So that** I can quickly find specific work packages by ID, description, or other attributes

**Functional Summary:**

A generic search bar at the top of the work package list (both project and master) allows the user to type text that is matched against specific fields in real-time. The grid filters as the user types. Clearing the search restores the full list (subject to any active filters).

**Acceptance Criteria:**

- **Search bar available:** A search input is visible at the top of both the project and master work package lists
- **Real-time filtering:** As text is entered, the grid filters to show only matching work packages with a debounce to avoid excessive updates
- **Searchable fields:** Search matches across all visible text columns: Package ID, Description, Status, Workshop, Due Date, VDC Due Date, Fabrication Start, Tags, Work Area, Materials, and Project name (master list only)
- **Case-insensitive:** Search is case-insensitive (e.g., "wp" matches "WP-1024")
- **Partial matching:** Partial text matches are supported (e.g., "102" matches "WP-1024")
- **Clear restores list:** Clearing the search bar returns the grid to showing all WPs (subject to active filters)

**Dependencies:**

- US-4 or US-5 (grid must be rendered)

**Definition of Ready:**

- Searchable fields are defined

**Definition of Done:**

- Search filters in real-time
- Clearing search restores full list
- Works on both project and master lists

**Related Scenarios:** 6.1, 6.2

---

### US-7: Sort Work Packages

**Priority:** Medium  
**Estimated Effort:** S  
**Jira Ref:** `FAB-260`  
**Jira Status:** `Published: FAB-260`

**As a** Corsa user  
**I want to** sort the work package list by clicking column headers  
**So that** I can organize work packages by due date, status, or other criteria

**Functional Summary:**

Clicking a column header sorts the list in ascending order by that column. Clicking the same header again toggles to descending order. Clicking a different column header re-sorts by the new column and clears the previous sort.

**Acceptance Criteria:**

- **Sort by click:** Clicking a column header sorts the list ascending by that column
- **Sort indicator:** A visual sort indicator appears on the active column header
- **Toggle direction:** Clicking the same header again toggles between ascending and descending
- **Single-column sort:** Clicking a different column replaces the current sort
- **Available on both lists:** Sorting works on both project and master work package lists

**Dependencies:**

- US-4 or US-5 (grid must be rendered)

**Definition of Ready:**

- Sortable columns are defined

**Definition of Done:**

- Sort toggles correctly between ascending/descending
- Sort indicator updates visually
- Works on both project and master lists

**Related Scenarios:** 7.1, 7.2, 7.3

---

### US-8: Filter Work Packages

**Priority:** High  
**Estimated Effort:** M  
**Jira Ref:** `FAB-261` — UI filter panel (API: FAB-224)  
**Jira Status:** `Published: FAB-261`

**As a** Corsa User  
**I want to** filter work packages using a comprehensive filter panel  
**So that** I can narrow down the list to specific statuses, workshops, dates, or other criteria

**Functional Summary:**

A filter panel opens on the right side of the screen and provides filter controls for all relevant work package fields. Filters are applied live — the grid updates automatically when a filter is selected, without requiring a separate "Apply" button. Multiple filters can be combined (AND logic). A "Clear All" option removes all active filters. The filter panel follows the standard filtering component behavior established by previous initiatives. (FAB-175)

**Acceptance Criteria:**

- **Filter panel opens on right:** Clicking the filter toggle opens a panel on the right side
- **Available filter work package fields:** Filters available for: Project (master list only), Workshop, Status, Due Date range, VDC Due Date range, Fabrication Start range, Tags, and future fields (Materials, Work Area) -**Available filter project fields** On the master WP list only additional project Filters will be: Project type, General contractor, project manager, shop foreman, site superintendent, and future fields (eg. project status)
- **Live filtering:** Selecting a filter criterion immediately updates the grid without an "Apply" button
- **Multiple filters (AND):** Multiple active filters are combined with AND logic
- **Visual filter state:** Active filters are visually indicated in the filter panel
- **Clear all:** A "Clear All" option removes all filters and restores the full list
- **Available on both lists:** The filter panel works on both project and master work package lists
- **Standard component behavior:** Follows the behavior of the standard filtering components previously developed (FAB-175)

**Constraints:**

- Materials and Work Area filters will be activated as those features are built out

**Dependencies:**

- US-4 or US-5 (grid must be rendered)
- Standard filter panel component (FAB-175)

**Definition of Ready:**

- Filter panel component is available
- Filterable fields are defined

**Definition of Done:**

- All specified filter fields are functional
- Live filtering updates grid immediately
- Clear All removes all filters
- Works on both project and master lists

**Related Scenarios:** 8.1, 8.2, 8.3, 8.4, 8.5

---

### US-9: Edit Work Package Properties

**Priority:** High  
**Estimated Effort:** M  
**Jira Ref:** `FAB-262` — UI edit flow (API: FAB-222)  
**Jira Status:** `Published: FAB-262`

**As a** Site Superintendent  
**I want to** edit an existing work package's properties directly from the work package list  
**So that** I can correct or update work package details without navigating away from the list

**Functional Summary:**

Each row in the work package grid (project list and master list) displays an edit icon at the end of the row. Clicking the icon opens the work package editing form (modal in the project/master list context) pre-populated with the work package's current values. The user can modify any editable field and save the changes. On save, the grid row updates immediately to reflect the new values.

**Acceptance Criteria:**

- **Edit icon per row:** Each work package row displays an edit icon (pencil) in the last column of the row
- **Icon visibility:** The edit icon is always visible, not only on hover, to ensure discoverability on touch devices
- **Opens editing form:** Clicking the edit icon opens the work package form pre-populated with the current values
- **All creation fields editable:** The editing form exposes the same fields as the creation form (Prefix, Number, Due Date, Status, Workshop, Description, VDC Due Date, Fabrication Start, Tags)
- **Prefix/Number read-only after creation:** The Package ID (prefix + number) is displayed but not editable once the work package has been created
- **Save updates row:** Clicking "Save" persists the changes and the grid row updates immediately to reflect the new values
- **Cancel with unsaved changes:** Clicking Cancel when data has been entered triggers a confirmation prompt; confirming discards changes, dismissing preserves them
- **Validation rules apply:** The same field validation rules from creation apply during editing (e.g., required fields, date constraints)
- **Toast confirmation:** A toast notification confirms the work package was successfully updated
- **Works on both lists:** The edit action is available in both the project work package list and the master work package list

**Constraints:**

- Bulk editing (editing multiple WPs at once) is out of scope for this story

**Dependencies:**

- US-1 (creation form fields and validation logic are shared)
- US-4 or US-5 (grid must be rendered)

**Definition of Ready:**

- Edit icon placement and design are defined
- Editing form layout is confirmed (reuses creation form component)
- Field editability rules are confirmed (which fields become read-only post-creation)

**Definition of Done:**

- Edit icon is displayed on every row in both project and master lists
- Clicking the icon opens the form with pre-populated values
- All editable fields can be updated and saved
- Prefix/Number fields are read-only
- Grid row reflects changes immediately after save
- Validation works identically to the creation flow
- Toast confirms successful update

**Out of Scope:**

- Bulk editing of multiple work packages
- Inline grid cell editing (editing happens in the form, not directly in the grid)

**Related Scenarios:** 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 1.10, 1.11 (reuses creation form field logic)

---

### US-10: Delete Work Package

**Priority:** High  
**Estimated Effort:** M  
**Jira Ref:** `FAB-263` — UI delete flow (API: FAB-223)  
**Jira Status:** `Published: FAB-263`

**As a** Site Superintendent  
**I want to** delete a work package from the list  
**So that** I can remove work packages that were created in error or are no longer needed

**Functional Summary:**

Each row in the work package grid displays a delete icon at the end of the row (next to the edit icon). Clicking the icon opens a confirmation dialog. Upon confirmation, the work package is permanently deleted and the row is removed from the grid. A toast notification confirms the deletion.

**Acceptance Criteria:**

- **Delete icon per row:** Each work package row displays a delete icon (trash) in the last column of the row, alongside the edit icon
- **Icon visibility:** The delete icon is always visible, not only on hover, to ensure discoverability on touch devices
- **Confirmation dialog:** Clicking the delete icon opens a confirmation dialog stating the Package ID of the work package being deleted
- **Confirm deletes:** Confirming the dialog permanently deletes the work package and removes the row from the grid
- **Cancel preserves:** Cancelling the dialog closes it without deleting
- **Toast confirmation:** A toast notification confirms the work package was successfully deleted
- **Grid updates:** The grid row count and layout update immediately after deletion
- **Works on both lists:** The delete action is available in both the project work package list and the master work package list
- **Delete restriction:** Based on future functionality we will want to restrict WP deletion eg. Work Packages that contain Assemblies assigned to them or Work packages that have been released to the shop cannot be deleted

**Constraints:**

- Deletion is permanent; there is no soft-delete or undo mechanism in this story
- Bulk deletion (deleting multiple WPs at once) is out of scope for this story
- Additional delete logic to be defined based on future functionality

**Dependencies:**

- US-4 or US-5 (grid must be rendered)

**Definition of Ready:**

- Delete icon placement and design are defined (alongside edit icon)
- Confirmation dialog content and design are confirmed
- Deletion rules are confirmed (which statuses allow deletion)

**Definition of Done:**

- Delete icon is displayed on every eligible row in both project and master lists
- Confirmation dialog appears on click
- Confirmed deletion removes the row and persists the change
- Toast confirms successful deletion
- Grid updates immediately after deletion

**Out of Scope:**

- Soft-delete or undo functionality
- Bulk deletion of multiple work packages
- Cascading deletion of related entities (e.g., 3D model associations)

**Related Scenarios:** New scenarios (not covered in existing extraction)

---

### US-11: Configure Work Package List Columns

**Priority:** Medium  
**Estimated Effort:** M  
**Jira Ref:** `FAB-264`  
**Jira Status:** `Published: FAB-264`

**As a** Corsa user  
**I want to** choose which columns are visible and reorder them  
**So that** I can customize the work package list layout for my device and workflow

**Functional Summary:**

A column picker allows users to show/hide columns. Columns are also reorderable via drag-and-drop on the column headers. This is particularly important because users will access the list on a range of different devices with varying screen sizes.

**Acceptance Criteria:**

- **Column picker:** A column picker control is available that shows all columns with checkboxes
- **Search column name** A search bar in the column picker allows the user to search for the available column names
- **Toggle visibility:** Unchecking a column hides it; checking it makes it visible again
- **Grid adjusts:** The grid layout adjusts to fill available space when columns are hidden/shown
- **Drag-and-drop reorder:** Column headers can be dragged to reorder columns within the grid
- **Immediate update:** Column order changes take effect immediately
- **Default column order** By default columns should be in the following order: : PACKAGE ID, PROJECT NAME (Master WP list only), STATUS, WORKSHOP, WORK AREA, DUE DATE, PROGRESS, MATERIAL, QUANTITY OF ASSEMBLIES, and TAGS

**Dependencies:**

- US-4 or US-5 (grid must be rendered)

**Definition of Ready:**

- Column picker component is available or specified
- Drag-and-drop reorder behavior is defined

**Definition of Done:**

- Column visibility toggling works correctly
- Column reorder via drag-and-drop works
- Layout adjusts properly on show/hide

**Related Scenarios:** 9.1, 9.2, 9.3

---

## Out of Scope (Future Stories)

The following stories were identified during workflow extraction but are deferred to a future phase:

| Story     | Title                             | Reason                                          |
| --------- | --------------------------------- | ----------------------------------------------- |
| ~~US-12~~ | Release Work Packages to Shop     | Requires downstream shop floor visibility scope |
| ~~US-13~~ | Unrelease Work Packages from Shop | Depends on Release flow                         |
| ~~US-14~~ | Put Work Package on Hold          | Requires data model extension (isOnHold flag)   |
| ~~US-15~~ | Take Work Package off Hold        | Depends on Hold flow                            |

These stories are fully documented in the [Workflow Extraction](WORK_PACKAGE_CREATION_WORKFLOW_EXTRACTION.md) (scenarios 10.1–10.6) and can be picked up in a subsequent iteration.

---

## Summary

| #            | User Story                              | Persona             | Priority | Epic       | Scenarios      | Jira Ref | Jira Status |
| ------------ | --------------------------------------- | ------------------- | -------- | ---------- | -------------- | -------- | ----------- |
| US-1         | Create Placeholder WP from Project List | Site Superintendent | High     | FAB-116    | 11             | FAB-254  | Published   |
| US-2         | Create Placeholder WP from Master List  | Project Manager     | High     | FAB-116    | 3              | FAB-255  | Published   |
| US-3         | Create Placeholder WP from 3D Viewer    | Site Superintendent | Medium   | FAB-116    | 4              | FAB-256  | Published   |
| US-4         | View Project Work Package List          | Site Superintendent | High     | FAB-118    | 3              | FAB-257  | Published   |
| US-5         | View Master Work Package List           | Project Manager     | High     | FAB-118    | 3              | FAB-258  | Published   |
| US-6         | Search Work Packages                    | Site Superintendent | High     | FAB-118    | 2              | FAB-259  | Published   |
| US-7         | Sort Work Packages                      | Site Superintendent | Medium   | FAB-118    | 3              | FAB-260  | Published   |
| US-8         | Filter Work Packages                    | Project Manager     | High     | FAB-118    | 5              | FAB-261  | Published   |
| US-9         | Edit Work Package Properties            | Site Superintendent | High     | FAB-118    | –              | FAB-262  | Published   |
| US-10        | Delete Work Package                     | Site Superintendent | High     | FAB-118    | –              | FAB-263  | Published   |
| US-11        | Configure Work Package List Columns     | Site Superintendent | Medium   | FAB-118    | 3              | FAB-264  | Published   |
| ~~US-12~~    | ~~Release Work Packages to Shop~~       |                     |          | _Deferred_ |                |          |             |
| ~~US-13~~    | ~~Unrelease Work Packages from Shop~~   |                     |          | _Deferred_ |                |          |             |
| ~~US-14~~    | ~~Put Work Package on Hold~~            |                     |          | _Deferred_ |                |          |             |
| ~~US-15~~    | ~~Take Work Package off Hold~~          |                     |          | _Deferred_ |                |          |             |
| **In Scope** |                                         |                     |          |            | **11 stories** |          |             |

---

## Personas

### Site Superintendent

- **Role:** Field foreman overseeing on-site operations and project scheduling
- **Primary Goals:** Define placeholder work packages to establish project schedule and communicate delivery dates to upstream teams (VDC, fabrication)
- **Key Features:** Work package creation from project list, editing, deleting, searching, sorting, column configuration (releasing to shop deferred)

### Project Manager

- **Role:** Oversees project planning across multiple projects, monitors overall progress
- **Primary Goals:** View all work packages across projects, filter and prioritize work, manage hold status
- **Key Features:** Master work package list, filtering, creating from master list (hold management deferred)

### VDC Coordinator

- **Role:** Coordinates virtual design and construction activities, works with 3D models
- **Primary Goals:** Create work packages in context of 3D model review, define VDC-related dates
- **Key Features:** 3D viewer side panel creation, continuous creation mode

### Workshop Superintendent

- **Role:** Manages shop floor operations and fabrication teams
- **Primary Goals:** Visibility into released work packages ready for fabrication
- **Key Features:** Views released work packages (downstream consumer, not primary actor in these stories)

---

## Priority Guidelines

- **High:** Core functionality required for basic work package creation and list management. Without these, the feature does not provide value.
- **Medium:** Enhances productivity and workflow efficiency. The feature is usable without these but significantly improved with them.
- **Low:** Nice-to-have features that improve user experience (none in current scope).

---

## Implementation Notes

### Shared Creation Logic

US-1, US-2, and US-3 share the same core creation logic (prefix/number auto-increment, field validation, tag constraints). US-9 (Edit) reuses the same form with pre-populated values and read-only Package ID. Implementation should extract this into a shared service or form component to avoid duplication across all four entry points.

### Hold as Independent Status (Deferred -- see US-14/US-15)

The transcript explicitly states that hold is **independent** of the primary status field. The current `WorkPackageStatus` type includes `'Hold'` as a status value. When US-14/US-15 are picked up, the implementation should add a separate `isOnHold: boolean` field to the `WorkPackage` model rather than using `'Hold'` as a primary status.

### Future Scope Awareness

Several columns (Work Area, Progress, Materials) are visible in the grid but will be fully functional in future stories. The implementation should render these columns with placeholder or read-only data where applicable.

### Row Actions Column

US-9 (Edit) and US-10 (Delete) introduce a pinned actions column at the end of every grid row containing edit (pencil) and delete (trash) icons. This column should be pinned to the right, excluded from column visibility/reorder controls (US-11), and always visible regardless of horizontal scroll position.

### Standard Filter Component

The filter panel should follow the behavior of the standard filtering components previously developed. Reference the existing `WorkPackagesFilterPanelComponent` and the standard filter panel patterns.

---

**Next step:** Review each story and change `**Jira Status:** Draft` to `**Jira Status:** Accepted`, then use `/publish` to push accepted stories to Jira.
