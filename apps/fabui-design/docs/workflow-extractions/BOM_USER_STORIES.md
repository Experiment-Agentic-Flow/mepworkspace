# BOM Feature User Stories

**Generated From:** `workflow-extractions/BOM_WORKFLOW_EXTRACTION.md`  
**Date:** January 2026  
**Total Scenarios:** 45  
**User Stories:** 15  
**Jira Epic:** FAB-68 (Bill of materials UX)

---

## Table of Contents

1. [Viewing & Display](#viewing--display)
2. [Search & Discovery](#search--discovery)
3. [Data Organization](#data-organization)
4. [Selection & Actions](#selection--actions)
5. [Customization](#customization)
6. [3D Integration](#3d-integration)
7. [Panel Management](#panel-management)
8. [Data Export](#data-export)
9. [User Experience](#user-experience)

---

## Viewing & Display

### US-1: View BOM Panel

**Jira Ref:** `Exists: FAB-158 (Done)`  
**Jira Status:** `Draft`

**As a** Project Manager  
**I want to** open the BOM panel from the 3D Viewer  
**So that** I can review the bill of materials for the project

**Acceptance Criteria:**

- [ ] When I click the "BOM" button in the toolbar, the BOM panel opens on the right side of the screen
- [ ] The panel displays a data grid with BOM items
- [ ] The panel shows a summary bar with total items, quantity, and weight
- [ ] The panel opens smoothly without disrupting the 3D viewer

**Related Scenarios:** 1.1

---

### US-2: View BOM Item Details

**Jira Ref:** `Exists: FAB-159 (Done)`  
**Jira Status:** `Draft`

**As a** Project Manager  
**I want to** see detailed information for each BOM item in the grid  
**So that** I can understand what materials are included in the project

**Acceptance Criteria:**

- [ ] Each row displays: Part Number, Name, Category, Quantity, Size, Length, Weight, Total Weight, Work Package, Status
- [ ] All values are clearly readable and properly formatted
- [ ] Missing values display as "-" or appropriate placeholder

**Related Scenarios:** 1.2

---

### US-3: View Column Summary Statistics

**Jira Ref:** `New`  
**Jira Status:** `Draft`

**As a** Project Manager  
**I want to** see aggregated totals in column headers for numeric fields  
**So that** I can quickly understand quantities, weights, and other totals without manual calculation

**Acceptance Criteria:**

- [ ] Column headers display sum totals for: Quantity, Weight, Total Weight, Length
- [ ] Summary values are formatted with appropriate units (kg, m, etc.)
- [ ] Summary values update automatically when data is filtered (via search or Filter Panel)
- [ ] When items are grouped, group headers show group-level aggregated totals
- [ ] Group totals allow comparison against overall column header totals
- [ ] Summary values update when data is refreshed

**Related Scenarios:** 1.7, 1.8

---

## Search & Discovery

### US-4: Search BOM Items

**Jira Ref:** `Exists: FAB-160 (Blocked)`  
**Jira Status:** `Draft`

**As a** Project Manager  
**I want to** search for specific BOM items by text  
**So that** I can quickly find items by part number, name, or other attributes

**Acceptance Criteria:**

- [ ] Search input field is available in the toolbar
- [ ] When I type text, the grid filters to show only matching items
- [ ] Search matches: Part Number, Name, Family Name, Work Package Name, Spool Name, Material
- [ ] Summary statistics update to reflect filtered results
- [ ] When I clear the search, all items are displayed again (subject to other filters)

**Related Scenarios:** 2.1, 2.2

---

## Data Organization

### US-5: Group BOM Items

**Jira Ref:** `Exists: FAB-161 (Done)`  
**Jira Status:** `Draft`

**As a** Project Manager  
**I want to** group BOM items by dragging columns to the group panel  
**So that** I can organize and review items in logical groupings

**Acceptance Criteria:**

- [ ] I can drag a column header to the group panel area to create grouping
- [ ] When I drag a column, items are grouped by that column
- [ ] A group chip appears in the group panel showing the grouped column name
- [ ] Each group header shows the group value and item count
- [ ] Groups can be expanded/collapsed individually
- [ ] I can remove grouping by clicking the close button (X) on the group chip
- [ ] I can change grouping by dragging a different column to the group panel

**Related Scenarios:** 3.1, 3.2, 3.3

---

### US-6: Sort BOM Items

**Jira Ref:** `Exists: FAB-162 (Done)`  
**Jira Status:** `Draft`

**As a** Project Manager  
**I want to** sort BOM items by any column  
**So that** I can organize items in the order most useful for my review

**Acceptance Criteria:**

- [ ] Clicking a column header sorts by that column in ascending order
- [ ] Clicking again sorts in descending order
- [ ] Clicking a third time removes the sort
- [ ] Sort indicator (arrow) shows current sort direction
- [ ] Grid maintains sort when filters are applied

**Related Scenarios:** 4.1, 4.2, 4.3

---

## Selection & Actions

### US-7: Select BOM Items

**Jira Ref:** `Exists: FAB-163 (Done)`  
**Jira Status:** `Draft`

**As a** Project Manager  
**I want to** select single or multiple BOM items  
**So that** I can perform actions on specific items (create assemblies, export, etc.)

**Acceptance Criteria:**

- [ ] I can select a single item by clicking its row or checkbox
- [ ] I can select multiple items by clicking individual checkboxes
- [ ] I can select all visible items using the header checkbox
- [ ] I can deselect all items using the header checkbox
- [ ] When items are grouped, I can select all items in a group via the group header checkbox
- [ ] Group header checkbox shows indeterminate state when some (but not all) children are selected
- [ ] Selection count is displayed when items are selected

**Related Scenarios:** 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7

---

## Customization

### US-8: Configure BOM Columns

**Jira Ref:** `Exists: FAB-164 (Done)`  
**Jira Status:** `Draft`

**As a** Project Manager  
**I want to** customize which columns are visible and their order  
**So that** I can focus on the information most relevant to my workflow

**Acceptance Criteria:**

- [ ] Column Chooser button opens a modal with all available columns
- [ ] I can hide columns by dragging them from visible to hidden section
- [ ] I can show hidden columns by dragging them from hidden to visible section
- [ ] I can reorder columns by dragging column headers
- [ ] I can resize columns by dragging column edges
- [ ] Column visibility and order persist across sessions (via localStorage)

**Related Scenarios:** 6.1, 6.2, 6.3, 6.4, 6.5, 6.6

---

## 3D Integration

### US-9: Synchronize BOM Selection with 3D Viewer

**Jira Ref:** `Exists: FAB-166 (Backlog)`  
**Jira Status:** `Draft`

**As a** VDC Designer  
**I want to** have bidirectional synchronization between BOM selection and 3D viewer highlighting  
**So that** I can visually verify which items in the BOM correspond to elements in the 3D model

**Acceptance Criteria:**

- [ ] When Link to 3D is enabled and I select BOM items, corresponding elements highlight in the 3D viewer
- [ ] When Link to 3D is enabled and I select elements in the 3D viewer, corresponding BOM items are selected
- [ ] Viewer selection count badge updates when items are selected
- [ ] I can toggle Link to 3D on/off to enable/disable synchronization
- [ ] When Link to 3D is disabled, selections in BOM and viewer operate independently

**Related Scenarios:** 7.1, 7.2, 7.3, 7.4

---

## Panel Management

### US-10: Resize BOM Panel

**Jira Ref:** `Exists: FAB-167 (Done)`  
**Jira Status:** `Draft`

**As a** Project Manager  
**I want to** resize the BOM panel  
**So that** I can adjust the balance between viewing the BOM and the 3D model

**Acceptance Criteria:**

- [ ] Resize handle is visible on the left edge of the panel
- [ ] Cursor changes to resize indicator when hovering over the handle
- [ ] I can drag to resize the panel width
- [ ] Minimum width is 300px, maximum width is 1200px
- [ ] 3D viewer automatically adjusts its width to accommodate panel changes
- [ ] Panel width persists across sessions (via localStorage)

**Related Scenarios:** 8.1

---

### US-11: Detach BOM Panel to Separate Window

**Jira Ref:** `Exists: FAB-168 (Done)`  
**Jira Status:** `Draft`

**As a** Project Manager  
**I want to** detach the BOM panel to a separate window  
**So that** I can view the BOM on a second monitor while working with the 3D model

**Acceptance Criteria:**

- [ ] Detach button opens the BOM panel in a new browser window
- [ ] New window displays BOM panel in full-page mode
- [ ] Original panel closes in the main viewer
- [ ] Detached window syncs selection state with main viewer via BroadcastChannel
- [ ] Detached window syncs filter state with other windows
- [ ] When I close the detached window, the main viewer detects the closure

**Related Scenarios:** 8.2, 8.3, 8.4, 8.5, 8.6

---

## Data Export

### US-12: Export BOM Data

**Jira Ref:** `Exists: FAB-165 (Done)`  
**Jira Status:** `Draft`

**As a** Project Manager  
**I want to** export BOM data to CSV  
**So that** I can share BOM information with stakeholders or use it in external tools

**Acceptance Criteria:**

- [ ] Export button is available in the toolbar
- [ ] When clicked, a CSV file is generated with currently displayed (filtered) BOM data
- [ ] File downloads to the user's device
- [ ] Filename includes a date stamp (e.g., "bom-export-2026-01-19.csv")
- [ ] Exported data includes all visible columns
- [ ] Export respects current filters (only exports visible/filtered items)

**Related Scenarios:** 9.1

---

## User Experience

### US-13: Toolbar Accordion

**Jira Ref:** `Exists: FAB-169 (Done)`  
**Jira Status:** `Draft`

**As a** Project Manager  
**I want to** expand or collapse the BOM toolbar accordion  
**So that** I can maximize the grid viewing area when additional options aren't needed

**Acceptance Criteria:**

- [ ] Toolbar uses an accordion pattern with search input always visible
- [ ] When collapsed, only the search input is visible
- [ ] When expanded, I can see: Data Load Size selector, Sync Select toggle, Column Chooser button, and Export button
- [ ] I can expand/collapse by clicking on the accordion header

**Related Scenarios:** 10.1, 10.2

---

### US-14: Persist BOM Panel State

**Jira Ref:** `Exists: FAB-170 (Backlog)`  
**Jira Status:** `Draft`

**As a** Project Manager  
**I want to** have my BOM panel settings persist across browser sessions and windows  
**So that** I don't have to reconfigure filters, grouping, and column settings each time

**Acceptance Criteria:**

- [ ] Applied filters (from Filter Panel) are restored when I reopen the panel after page refresh
- [ ] Search term is restored
- [ ] Grouping configuration is restored
- [ ] Column visibility and order are restored
- [ ] Panel width is restored
- [ ] State is synchronized across multiple BOM panel windows (main viewer + detached windows) via BroadcastChannel
- [ ] State persists via BomStateService using localStorage

**Related Scenarios:** 11.1, 11.2

---

### US-15: Handle BOM Loading States

**Jira Ref:** `Exists: FAB-171 (Done)`  
**Jira Status:** `Draft`

**As a** Project Manager  
**I want to** see clear feedback during BOM data loading, errors, and refresh  
**So that** I understand the current state of the data and can take action if something goes wrong

**Acceptance Criteria:**

- [ ] Loading indicator with "Loading BOM data..." message is displayed while data is being fetched
- [ ] Error state with error icon and message is displayed if data fails to load
- [ ] "Retry" button is available in error state to attempt reloading
- [ ] "Refresh" button in panel header allows manual data reload
- [ ] After successful refresh, grid updates with latest BOM data

**Related Scenarios:** 1.3, 1.4, 1.5, 1.6

---

## Summary

| #         | User Story                     | Persona         | Priority | Scenarios | Jira Ref          | Jira Status |
| --------- | ------------------------------ | --------------- | -------- | --------- | ----------------- | ----------- |
| US-1      | View BOM Panel                 | Project Manager | High     | 1         | FAB-158 (Done)    | Draft       |
| US-2      | View BOM Item Details          | Project Manager | High     | 1         | FAB-159 (Done)    | Draft       |
| US-3      | View Column Summary Statistics | Project Manager | High     | 2         | New               | Draft       |
| US-4      | Search BOM Items               | Project Manager | High     | 2         | FAB-160 (Blocked) | Draft       |
| US-5      | Group BOM Items                | Project Manager | Medium   | 4         | FAB-161 (Done)    | Draft       |
| US-6      | Sort BOM Items                 | Project Manager | Medium   | 3         | FAB-162 (Done)    | Draft       |
| US-7      | Select BOM Items               | Project Manager | High     | 7         | FAB-163 (Done)    | Draft       |
| US-8      | Configure Columns              | Project Manager | Medium   | 6         | FAB-164 (Done)    | Draft       |
| US-9      | Sync with 3D Viewer            | VDC Designer    | High     | 4         | FAB-166 (Backlog) | Draft       |
| US-10     | Resize Panel                   | Project Manager | Medium   | 1         | FAB-167 (Done)    | Draft       |
| US-11     | Detach Panel                   | Project Manager | Low      | 5         | FAB-168 (Done)    | Draft       |
| US-12     | Export BOM Data                | Project Manager | High     | 1         | FAB-165 (Done)    | Draft       |
| US-13     | Toolbar Accordion              | Project Manager | Low      | 2         | FAB-169 (Done)    | Draft       |
| US-14     | Persist Panel State            | Project Manager | Medium   | 2         | FAB-170 (Backlog) | Draft       |
| US-15     | Handle Loading States          | Project Manager | High     | 4         | FAB-171 (Done)    | Draft       |
| **Total** |                                |                 |          | **45**    |                   |             |

---

## Personas

### Project Manager

- **Primary Goals:** Review BOM, organize materials, export data
- **Key Features:** Viewing, summary statistics, searching, grouping, selection, export

### VDC Designer

- **Primary Goals:** Verify BOM against 3D model, understand spatial relationships
- **Key Features:** 3D viewer synchronization, bidirectional selection

---

## Priority Guidelines

- **High:** Core functionality required for basic BOM management
- **Medium:** Enhances productivity and workflow efficiency
- **Low:** Nice-to-have features that improve user experience

---

**Generated:** January 2026  
**Source:** `apps/fabui-design/docs/workflow-extractions/BOM_WORKFLOW_EXTRACTION.md`  
**Total User Stories:** 15  
**Total Scenarios Covered:** 45  
**Next step:** Review each story and change `**Jira Status:** Draft` to `**Jira Status:** Accepted`, then use `/publish` to push accepted stories to Jira.
