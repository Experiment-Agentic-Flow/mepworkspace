# Projects Filter Panel Feature User Stories

**Generated From:** `workflow-extractions/PROJECTS_FILTER_PANEL_WORKFLOW_EXTRACTION.md`  
**Date:** January 2026  
**Total Scenarios:** 60  
**User Stories:** 12

**Note:** This document describes how the Filter Panel component is used in the **Projects** context. The Projects Filter Panel uses the shared `FilterPanelComponent` from `@hcworkspace/fabui-design/shared/feature` with Projects-specific configuration including cascading filter logic. For the general Filter Panel component capabilities, see:

- `FILTER_PANEL_WORKFLOW_EXTRACTION.md` - General Filter Panel component workflows
- `FILTER_PANEL_USER_STORIES.md` - General Filter Panel component user stories

---

## Table of Contents

1. [Viewing & Display](#viewing--display)
2. [Search & Discovery](#search--discovery)
3. [Filtering by Category](#filtering-by-category)
4. [Date Range Filtering](#date-range-filtering)
5. [Cascading Filters](#cascading-filters)
6. [Active Filters Management](#active-filters-management)
7. [Bulk Actions](#bulk-actions)
8. [Panel Management](#panel-management)

---

## Viewing & Display

### US-1: View Filter Panel

**As a** Project Manager  
**I want to** view the Filter Panel with its sections, options, and counts  
**So that** I can understand what filtering capabilities are available and make informed filtering decisions

**Functional Summary:** The Projects Filter Panel displays as a side panel on the left side of the screen with the title "Filters" in the header. The panel shows an Active Filters Bar at the top when filters are active, a main search input field, and multiple collapsible filter sections. Sections without data are automatically hidden, and each filter option displays a count showing how many projects match that option (e.g., "Planning (5)"). Options with zero counts are hidden to prevent selecting filters that yield no results. All checkboxes are unchecked by default unless filters are already applied. Each section is collapsible with a header showing the section title, and a dot indicator (●) appears next to the title when filters are active in that section. Sections default to collapsed state, and expanded sections show all available filter options. This structure enables project managers to quickly understand available filters and make informed decisions about which filters to apply.

**Acceptance Criteria:**

```gherkin
GIVEN I am viewing the Projects page
WHEN I click the filter button or toggle to open the filter panel
THEN the Filter Panel opens on the left side of the screen
AND the panel displays with the title "Filters" in the header
AND the panel shows an Active Filters Bar at the top (if filters are active)
AND the panel shows a main search input field
AND the panel displays multiple collapsible filter sections
AND the panel has a close button (X) in the header

GIVEN the Filter Panel is open
WHEN I view the panel content
THEN I can see the following filter sections (when data exists):
  - Status section (collapsible)
  - Priority section (collapsible)
  - Due Date section (collapsible, with date range inputs)
  - Project Type section (if projects have types)
  - Building Type section (if projects have building types)
  - Assigned Shop section (if projects have assigned shops)
  - Company section (if projects have companies)
  - General Contractor section (if projects have contractors)
  - Project Manager section (if projects have managers)
  - Shop Foreman section (if projects have foremen)
  - Site Superintendent section (if projects have superintendents)
AND sections without data are hidden
AND each section shows a count indicator (●) when filters are active

GIVEN the Filter Panel is open
WHEN I view a filter section (e.g., Status)
THEN I can see checkbox options with labels
AND each option displays a count showing how many projects match that option
AND counts are formatted as numbers (e.g., "Planning (5)")
AND options with zero counts are hidden
AND all checkboxes are unchecked by default (unless filters are already applied)

GIVEN the Filter Panel is open
WHEN I view a filter section
THEN the section is collapsible with a header
AND the section header shows the section title
AND if filters are active in that section, a dot indicator (●) appears next to the title
AND I can click the header to expand or collapse the section
AND sections default to collapsed state
```

**Related Scenarios:** 1.1, 1.2, 1.3, 1.4

**Priority:** High

**Estimated Effort:** 5 Story Points

**Constraints:**

- Panel must display on left side of screen
- Sections without data must be hidden
- Options with zero counts must be hidden (cascading filter behavior)
- Counts must update dynamically based on other active filters
- Sections default to collapsed state

**Dependencies:**

- ProjectsFilterPanelComponent from `@hcworkspace/fabui-design/projects/feature`
- Shared FilterPanelComponent from `@hcworkspace/fabui-design/shared/feature`
- Project data must be available to calculate counts
- Modus Web Components for UI elements

**Definition of Ready:**

- Project data model is finalized
- Count calculation algorithm is designed
- Panel layout design is approved
- Section visibility rules are defined

**Definition of Done:**

- All acceptance criteria scenarios pass automated tests
- Panel opens and displays correctly
- All sections display with correct counts
- Collapsible sections work correctly
- Zero-count options are hidden
- Code review completed and approved

**Out of Scope:**

- Filter logic implementation (handled by parent component)
- Project data fetching (handled by parent component)
- Custom section ordering
- Section search functionality (covered in US-2)

---

## Search & Discovery

### US-2: Search Filters

**As a** Project Manager  
**I want to** search for specific filter sections or options  
**So that** I can quickly find and access the filters I need

**Functional Summary:** The Projects Filter Panel provides two levels of search functionality. The main search input field at the top of the panel filters entire sections based on section titles or any option labels within those sections, hiding non-matching sections in real-time as the user types. Sections with more than 8 options automatically display a section-level search input field, which filters only the options within that specific section. Both search types are case-insensitive and match against option labels or values. When search fields are cleared, all sections or options are displayed again. This dual-level search enables project managers to quickly navigate through many filter options, especially useful when dealing with large lists of team members, organizations, or project types.

**Acceptance Criteria:**

```gherkin
GIVEN the Filter Panel is open
WHEN I type text into the main search input field at the top
THEN filter sections are filtered to show only those matching the search term
AND sections match if their title contains the search term
OR sections match if any of their options contain the search term
AND sections that don't match are hidden
AND the search is case-insensitive

GIVEN the Filter Panel is open
AND a filter section has more than 8 options
WHEN I view that section
THEN a search input field appears within that section
WHEN I type text into the section search field
THEN the options in that section are filtered to show only matching options
AND options match if their label or value contains the search term
AND the search is case-insensitive
AND the filtered options update in real-time as I type

GIVEN the Filter Panel is open
AND I have typed text into a section search field
WHEN I clear the search field (delete all text)
THEN all options in that section are displayed again
AND the section search field is empty
```

**Related Scenarios:** 2.1, 2.2, 2.3

**Priority:** Medium

**Estimated Effort:** 5 Story Points

**Constraints:**

- Main search filters entire sections
- Section search only filters options within that section
- Search is case-insensitive
- Real-time updates must be performant (debouncing may be required)
- Section search auto-appears when section has >8 options

**Dependencies:**

- Search input components from Modus Web Components
- FilterPanelConfig with search functionality enabled
- Performance optimization for real-time search

**Definition of Ready:**

- Search behavior requirements are defined
- Performance requirements for real-time search are specified
- Design for search input placement is approved

**Definition of Done:**

- All acceptance criteria scenarios pass automated tests
- Main search filters sections correctly
- Section search filters options correctly
- Search clears correctly
- Performance is acceptable (no lag with large datasets)
- Code review completed and approved

**Out of Scope:**

- Advanced search features (fuzzy matching, regex)
- Search history or suggestions
- Search result highlighting

---

## Filtering by Category

### US-3: Filter Projects by Status

**As a** Project Manager  
**I want to** filter projects by their status (Planning, Active, On Hold, Completed)  
**So that** I can focus on projects in specific phases of work

**Functional Summary:** The Status filter section allows project managers to select one or multiple project statuses using checkboxes. Each selection immediately emits a filter change event, enabling real-time filtering of the project list. Selected checkboxes remain checked independently, allowing multiple statuses to be active simultaneously (e.g., viewing both "Active" and "On Hold" projects). When status filters are applied, the Status section header displays a dot indicator (●) and the Active Filters Bar shows chips for each selected status. This enables project managers to quickly focus on projects in specific phases of work, such as viewing only active projects or identifying projects that are on hold.

**Acceptance Criteria:**

```gherkin
GIVEN the Filter Panel is open
AND no status filters are selected
WHEN I click the checkbox for "Active" in the Status section
THEN the "Active" checkbox becomes checked
AND a filter change event is emitted with selectedStatus containing "Active"
AND the Status section header shows a dot indicator (●)
AND the Active Filters Bar displays a chip for "Status: Active"

GIVEN the Filter Panel is open
AND the "Active" status filter is already selected
WHEN I click the checkbox for "Planning" in the Status section
THEN the "Planning" checkbox becomes checked
AND the "Active" checkbox remains checked
AND a filter change event is emitted with selectedStatus containing both "Active" and "Planning"
AND the Active Filters Bar displays chips for both statuses

GIVEN the Filter Panel is open
AND the "Active" and "Planning" status filters are selected
WHEN I click the checkbox for "Active" in the Status section
THEN the "Active" checkbox becomes unchecked
AND the "Planning" checkbox remains checked
AND a filter change event is emitted with selectedStatus containing only "Planning"
AND the "Status: Active" chip is removed from the Active Filters Bar
AND the "Status: Planning" chip remains

GIVEN the Filter Panel is open
AND projects are loaded
WHEN I view the Status section
THEN each status option displays a count showing how many projects match that status
AND counts reflect only projects that match all OTHER active filters (cascading behavior)
AND options with zero counts are hidden
AND counts update automatically when other filters change
```

**Related Scenarios:** 3.1, 3.2, 3.3, 3.4

**Priority:** High

**Estimated Effort:** 3 Story Points

**Constraints:**

- Multiple status selections allowed
- Events must emit immediately for real-time filtering
- Counts must reflect cascading filter behavior
- Options with zero counts must be hidden

**Dependencies:**

- ProjectStatus enum values (Planning, Active, On Hold, Completed)
- FilterPanelConfig with status section configuration
- Event emission system for filter change events
- Cascading filter count calculation logic

**Definition of Ready:**

- ProjectStatus enum is finalized
- Filter change event interface is defined
- Cascading count calculation algorithm is designed

**Definition of Done:**

- All acceptance criteria scenarios pass automated tests
- Status selection/deselection works correctly
- Events emit correctly with proper data
- Counts update correctly with cascading behavior
- Code review completed and approved

**Out of Scope:**

- Custom status values (uses enum)
- Status filtering logic (handled by parent component)
- Status count calculation (handled by parent component)

---

### US-4: Filter Projects by Priority

**As a** Project Manager  
**I want to** filter projects by their priority level (Low, Medium, High, Critical)  
**So that** I can focus on high-priority projects that need immediate attention

**Functional Summary:** The Priority filter section enables project managers to select one or multiple priority levels using checkboxes. Each selection or deselection immediately emits a filter change event, filtering the project list in real-time. Multiple priorities can be selected simultaneously, allowing managers to view projects across priority ranges (e.g., both "High" and "Critical" priorities). When priority filters are active, the Priority section header shows a dot indicator (●) and the Active Filters Bar displays chips for each selected priority. This functionality enables project managers to quickly identify and focus on high-priority projects that require immediate attention, helping with resource allocation and task prioritization.

**Acceptance Criteria:**

```gherkin
GIVEN the Filter Panel is open
AND no priority filters are selected
WHEN I click the checkbox for "High" in the Priority section
THEN the "High" checkbox becomes checked
AND a filter change event is emitted with selectedPriority containing "High"
AND the Priority section header shows a dot indicator (●)
AND the Active Filters Bar displays a chip for "Priority: High"

GIVEN the Filter Panel is open
AND the "High" priority filter is already selected
WHEN I click the checkbox for "Critical" in the Priority section
THEN the "Critical" checkbox becomes checked
AND the "High" checkbox remains checked
AND a filter change event is emitted with selectedPriority containing both "High" and "Critical"
AND the Active Filters Bar displays chips for both priorities

GIVEN the Filter Panel is open
AND the "High" and "Critical" priority filters are selected
WHEN I click the checkbox for "High" in the Priority section
THEN the "High" checkbox becomes unchecked
AND the "Critical" checkbox remains checked
AND a filter change event is emitted with selectedPriority containing only "Critical"
AND the "Priority: High" chip is removed from the Active Filters Bar
```

**Related Scenarios:** 4.1, 4.2, 4.3

**Priority:** High

**Estimated Effort:** 3 Story Points

**Constraints:**

- Multiple priority selections allowed
- Events must emit immediately for real-time filtering
- Counts must reflect cascading filter behavior
- Options with zero counts must be hidden

**Dependencies:**

- ProjectPriority enum values (Low, Medium, High, Critical)
- FilterPanelConfig with priority section configuration
- Event emission system for filter change events
- Cascading filter count calculation logic

**Definition of Ready:**

- ProjectPriority enum is finalized
- Filter change event interface is defined
- Cascading count calculation algorithm is designed

**Definition of Done:**

- All acceptance criteria scenarios pass automated tests
- Priority selection/deselection works correctly
- Events emit correctly with proper data
- Counts update correctly with cascading behavior
- Code review completed and approved

**Out of Scope:**

- Custom priority values (uses enum)
- Priority filtering logic (handled by parent component)
- Priority count calculation (handled by parent component)

---

### US-5: Filter Projects by Type and Team

**Functional Summary:** The Projects Filter Panel includes multiple filter sections for project type, building type, and various team member/organization roles (Assigned Shop, Company, General Contractor, Project Manager, Shop Foreman, Site Superintendent). These sections dynamically appear only when projects contain data for those fields, and each section displays unique values extracted from project data, sorted alphabetically. Users can select multiple checkboxes across these sections, with each selection immediately emitting a filter change event. Sections without data are hidden from view, and section headers show dot indicators (●) when filters are active. The Active Filters Bar displays chips for all selected values. This comprehensive filtering capability enables project managers to focus on specific types of fabrication work and identify projects assigned to particular people or organizations, supporting resource management and workload distribution.

**Acceptance Criteria:**

```gherkin
GIVEN the Filter Panel is open
AND no project type filters are selected
WHEN I click the checkbox for "Pipe" in the Project Type section
THEN the "Pipe" checkbox becomes checked
AND a filter change event is emitted with selectedProjectType containing "Pipe"
AND the Project Type section header shows a dot indicator (●)
AND the Active Filters Bar displays a chip for "Project Type: Pipe"

GIVEN the Filter Panel is open
AND projects data includes assigned shops
AND no assigned shop filters are selected
WHEN I click the checkbox for a specific shop (e.g., "Shop A") in the Assigned Shop section
THEN that shop's checkbox becomes checked
AND a filter change event is emitted with selectedAssignedShop containing that shop name
AND the Assigned Shop section header shows a dot indicator (●)
AND the Active Filters Bar displays a chip for "Assigned Shop: [shop name]"

GIVEN the Filter Panel is open
AND projects data includes companies
AND no company filters are selected
WHEN I click the checkbox for a specific company in the Company section
THEN that company's checkbox becomes checked
AND a filter change event is emitted with selectedCompany containing that company name
AND the Company section header shows a dot indicator (●)
AND the Active Filters Bar displays a chip for "Company: [company name]"

GIVEN the Filter Panel is open
AND projects data includes general contractors
AND no contractor filters are selected
WHEN I click the checkbox for a specific contractor in the General Contractor section
THEN that contractor's checkbox becomes checked
AND a filter change event is emitted with selectedGeneralContractor containing that contractor name
AND the General Contractor section header shows a dot indicator (●)
AND the Active Filters Bar displays a chip for "General Contractor: [contractor name]"

GIVEN the Filter Panel is open
AND projects data includes project managers
AND no manager filters are selected
WHEN I click the checkbox for a specific manager in the Project Manager section
THEN that manager's checkbox becomes checked
AND a filter change event is emitted with selectedProjectManager containing that manager name
AND the Project Manager section header shows a dot indicator (●)
AND the Active Filters Bar displays a chip for "Project Manager: [manager name]"

GIVEN the Filter Panel is open
AND projects data includes shop foremen
AND no foreman filters are selected
WHEN I click the checkbox for a specific foreman in the Shop Foreman section
THEN that foreman's checkbox becomes checked
AND a filter change event is emitted with selectedShopForeman containing that foreman name
AND the Shop Foreman section header shows a dot indicator (●)
AND the Active Filters Bar displays a chip for "Shop Foreman: [foreman name]"

GIVEN the Filter Panel is open
AND projects data includes site superintendents
AND no superintendent filters are selected
WHEN I click the checkbox for a specific superintendent in the Site Superintendent section
THEN that superintendent's checkbox becomes checked
AND a filter change event is emitted with selectedSiteSuperintendent containing that superintendent name
AND the Site Superintendent section header shows a dot indicator (●)
AND the Active Filters Bar displays a chip for "Site Superintendent: [superintendent name]"

GIVEN the Filter Panel is open
AND projects do not have data for a specific section (e.g., no assigned shops)
WHEN I view the panel
THEN that section is hidden from view
AND the section does not appear in the filter panel
```

**Related Scenarios:** 5.1, 5.2, 5.3, 6.1, 6.2, 6.3, 8.1, 8.2, 8.3, 9.1, 9.2, 9.3, 10.1, 10.2, 10.3, 11.1, 11.2, 11.3, 12.1, 12.2, 12.3, 13.1, 13.2, 13.3

**Priority:** Medium

**Estimated Effort:** 8 Story Points

**Constraints:**

- Sections only appear when project data contains values for those fields
- Values must be unique and sorted alphabetically
- Multiple selections allowed per section
- Events must emit immediately for real-time filtering
- Counts must reflect cascading filter behavior
- Options with zero counts must be hidden

**Dependencies:**

- Project data model with all team member/organization fields
- FilterPanelConfig with dynamic section configuration
- Event emission system for filter change events
- Cascading filter count calculation logic
- Data extraction logic to get unique values from projects

**Definition of Ready:**

- Project data model is finalized
- Filter change event interfaces are defined for all section types
- Cascading count calculation algorithm is designed
- Section visibility rules are defined

**Definition of Done:**

- All acceptance criteria scenarios pass automated tests
- All section types (Type, Building Type, Team Members) work correctly
- Sections appear/hide based on data availability
- Values are unique and sorted alphabetically
- Events emit correctly with proper data
- Counts update correctly with cascading behavior
- Code review completed and approved

**Out of Scope:**

- Custom section ordering
- Section grouping or categorization
- Team member search or autocomplete
- Team member details or profiles

---

## Date Range Filtering

### US-6: Filter Projects by Due Date Range

**Functional Summary:** The Due Date filter section provides "From" and "To" date input fields that open date picker calendars when clicked. Users can select only a "From" date, only a "To" date, or both dates to create a range. When a "From" date is selected, the "To" date picker's minimum date is automatically set to the "From" date, preventing invalid date ranges. Each date selection immediately emits a filter change event, enabling real-time filtering. When dates are selected, the Due Date section header shows a dot indicator (●) and the Active Filters Bar displays separate chips for "From" and "To" dates with formatted date values. Users can clear dates using a "Clear" button in the section, and invalid dates are automatically rejected and cleared. This functionality enables project managers to identify projects with deadlines within specific time periods, supporting deadline management and project planning.

**Acceptance Criteria:**

```gherkin
GIVEN the Filter Panel is open
AND the Due Date section is expanded
WHEN I click the "From" date input field
THEN a date picker calendar opens
WHEN I select a date (e.g., January 15, 2024)
THEN the "From" date input displays the selected date
AND a filter change event is emitted with selectedDueDate containing the date range
AND the Due Date section header shows a dot indicator (●)
AND the Active Filters Bar displays a chip showing "From: [formatted date]"

GIVEN the Filter Panel is open
AND the Due Date section is expanded
AND a "From" date has been selected
WHEN I click the "To" date input field
THEN a date picker calendar opens
AND the calendar's minimum date is set to the "From" date
WHEN I select a date (e.g., March 31, 2024)
THEN the "To" date input displays the selected date
AND a filter change event is emitted with selectedDueDate containing both dates
AND the Active Filters Bar displays chips for both "From" and "To" dates

GIVEN the Filter Panel is open
AND the Due Date section is expanded
AND no dates are selected
WHEN I click the "To" date input field
THEN a date picker calendar opens
WHEN I select a date
THEN the "To" date input displays the selected date
AND a filter change event is emitted with selectedDueDate containing the "To" date
AND the Active Filters Bar displays a chip showing "To: [formatted date]"

GIVEN the Filter Panel is open
AND the Due Date section is expanded
AND both "From" and "To" dates are selected
WHEN I click the "Clear" button in the Due Date section
THEN both date inputs are cleared
AND a filter change event is emitted with selectedDueDate set to "all"
AND the Due Date section header no longer shows a dot indicator
AND all date range chips are removed from the Active Filters Bar

GIVEN the Filter Panel is open
AND the Due Date section has both "From" and "To" dates selected
WHEN I click the close button (X) on the "From: [date]" chip in the Active Filters Bar
THEN the "From" date input is cleared
AND the "To" date remains selected
AND a filter change event is emitted with selectedDueDate containing only the "To" date
AND the "From" chip is removed from the Active Filters Bar
AND the "To" chip remains

GIVEN the Filter Panel is open
AND the Due Date section is expanded
WHEN I enter an invalid date value
THEN the date input is cleared (set to null)
AND no filter change event is emitted for invalid dates
AND no chip is added to the Active Filters Bar
```

**Related Scenarios:** 7.1, 7.2, 7.3, 7.4, 7.5, 7.6

**Priority:** High

**Estimated Effort:** 5 Story Points

**Constraints:**

- "To" date cannot be before "From" date
- Can select only "From", only "To", or both dates
- Invalid dates must be rejected
- Date formatting must be consistent
- Events must emit immediately for real-time filtering

**Dependencies:**

- Date picker component from Modus Web Components
- FilterPanelConfig with due date section configuration
- Event emission system for filter change events
- Date validation logic

**Definition of Ready:**

- Date picker component is available
- Date format requirements are defined
- Filter change event interface for date ranges is defined
- Date validation rules are specified

**Definition of Done:**

- All acceptance criteria scenarios pass automated tests
- Date selection works correctly (From, To, both)
- Date validation works correctly
- Date chips display with correct formatting
- Clear functionality works correctly
- Individual chip removal works correctly
- Code review completed and approved

**Out of Scope:**

- Date presets (e.g., "Last 30 days")
- Date range suggestions
- Custom date formats
- Time component in date selection

---

## Cascading Filters

### US-7: Cascading Filter Behavior

**Functional Summary:** Cascading filter behavior ensures that filter options and counts dynamically update based on other active filters, preventing users from selecting filter combinations that yield zero results. When a filter is selected (e.g., Status: Active), all other filter sections automatically update their counts to reflect only projects matching the active filter. Options with zero matching projects are hidden, and counts update automatically whenever any filter changes. When multiple filters are active, counts reflect projects matching ALL active filters (AND logic). Date range filters also cascade to other filter sections, and the cascading behavior works bidirectionally across all filter types. This intelligent filtering system guides project managers toward valid filter combinations and provides real-time feedback on available options, significantly improving the user experience by preventing frustrating zero-result scenarios.

**Acceptance Criteria:**

```gherkin
GIVEN the Filter Panel is open
AND no filters are selected
WHEN I select a filter (e.g., Status: Active)
THEN all other filter sections update their option counts
AND counts in other sections reflect only projects matching Status: Active
AND options with zero matching projects are hidden
AND counts update automatically

GIVEN the Filter Panel is open
AND Status: Active filter is selected
WHEN I select another filter (e.g., Priority: High)
THEN all filter sections update their option counts
AND counts reflect only projects matching BOTH Status: Active AND Priority: High
AND options with zero matching projects are hidden

GIVEN the Filter Panel is open
AND multiple filters are selected across different sections
WHEN I deselect one of the filters
THEN all filter sections update their option counts
AND counts reflect only projects matching the remaining active filters
AND previously hidden options may become visible if they now have counts > 0

GIVEN the Filter Panel is open
AND a date range filter is selected (From and/or To dates)
WHEN I view other filter sections
THEN option counts reflect only projects matching the date range
AND options with zero matching projects are hidden
AND the cascading behavior works the same as with checkbox filters
```

**Related Scenarios:** 14.1, 14.2, 14.3, 14.4

**Priority:** High

**Estimated Effort:** 13 Story Points

**Constraints:**

- Counts must update in real-time when any filter changes
- Options with zero counts must be hidden
- Cascading must work bidirectionally across all filter types
- Performance must be acceptable with large project datasets
- Count calculation must use AND logic (all active filters)

**Dependencies:**

- Project data must be available for count calculation
- Cascading filter count calculation algorithm
- Performance optimization for real-time count updates
- Filter state management system

**Definition of Ready:**

- Cascading filter algorithm is designed and approved
- Performance requirements are specified
- Count calculation logic is defined
- Test data sets are prepared

**Definition of Done:**

- All acceptance criteria scenarios pass automated tests
- Counts update correctly when filters change
- Zero-count options are hidden correctly
- Cascading works correctly with all filter types
- Performance is acceptable (no lag with large datasets)
- Code review completed and approved

**Out of Scope:**

- OR logic for filters (uses AND logic only)
- Custom count calculation rules
- Count caching or optimization beyond basic performance
- Count display customization

---

## Active Filters Management

### US-8: Manage Active Filters

**Functional Summary:** The Active Filters Bar appears at the top of the panel when filters are active, displaying color-coded chips for each active filter. Each chip shows the filter category and value (e.g., "Status: Active") and includes a close button (X) to remove that specific filter. Date range filters show separate chips for "From" and "To" dates with formatted dates, and users can remove these independently. When a chip's close button is clicked, the corresponding checkbox becomes unchecked or the date input is cleared, the chip is removed from the bar, and a filter change event is emitted with the updated filter state. Other active filters remain unchanged. A "Clear All" button is also available in the Active Filters Bar, which clears all filters across all sections, removes all chips, and resets section header indicators. The bar is hidden or empty when no filters are selected. This comprehensive filter management system enables project managers to quickly understand what filters are active and efficiently adjust their filter selection without navigating through individual sections.

**Acceptance Criteria:**

```gherkin
GIVEN the Filter Panel is open
AND at least one filter is selected
WHEN I view the top of the panel
THEN an Active Filters Bar is displayed
AND the bar shows chips for each active filter
AND each chip displays the filter category and value (e.g., "Status: Active")
AND chips are color-coded by category
AND each chip has a close button (X) to remove that filter

GIVEN the Filter Panel is open
AND multiple filters are active
AND the Active Filters Bar displays chips for all active filters
WHEN I click the close button (X) on a specific chip (e.g., "Status: Active")
THEN that filter is removed
AND the corresponding checkbox becomes unchecked
AND the chip is removed from the Active Filters Bar
AND a filter change event is emitted with the updated filter state
AND other active filters remain unchanged

GIVEN the Filter Panel is open
AND multiple filters are active
AND the Active Filters Bar displays chips for all active filters
WHEN I click the "Clear All" button in the Active Filters Bar
THEN all filters are cleared
AND all checkboxes become unchecked
AND all date inputs are cleared
AND all chips are removed from the Active Filters Bar
AND a filter change event is emitted with all filters reset

GIVEN the Filter Panel is open
AND no filters are selected
WHEN I view the top of the panel
THEN the Active Filters Bar is not displayed
OR the Active Filters Bar is displayed but empty

GIVEN the Filter Panel is open
AND I have selected a Due Date range (From: Jan 15, To: Mar 31)
WHEN I view the Active Filters Bar
THEN two chips are displayed:
  - "From: Jan 15, 2024" (formatted date)
  - "To: Mar 31, 2024" (formatted date)
AND I can remove the "From" date by clicking its chip's close button
AND I can remove the "To" date by clicking its chip's close button
AND removing one date chip does not affect the other
```

**Related Scenarios:** 15.1, 15.2, 15.3, 15.4, 15.5

**Priority:** High

**Estimated Effort:** 5 Story Points

**Constraints:**

- Active Filters Bar only visible when filters are active
- Chips must be color-coded by category
- Date range filters show separate chips for From and To
- Chip removal must work for all filter types
- Clear All must clear all filter types

**Dependencies:**

- Chip components from Modus Web Components
- Active filter chip computation logic
- Event emission system for filter change events
- Date formatting utilities

**Definition of Ready:**

- Active Filters Bar design is approved
- Chip color coding scheme is defined
- Date formatting requirements are specified
- Event interfaces are defined

**Definition of Done:**

- All acceptance criteria scenarios pass automated tests
- Active Filters Bar displays correctly
- Chips display with correct colors and labels
- Chip removal works correctly for all filter types
- Clear All works correctly
- Date range chips work correctly
- Bar hides correctly when no filters are active
- Code review completed and approved

**Out of Scope:**

- Chip drag-and-drop reordering
- Chip grouping or categorization
- Chip tooltips or additional metadata
- Custom chip styling beyond color themes

---

## Bulk Actions

### US-9: Bulk Filter Actions

**Functional Summary:** Bulk filter actions provide efficient ways to apply or clear multiple filters at once. Each filter section includes "Select All" and "Deselect All" buttons. When "Select All" is clicked, all currently visible options in that section become checked (only visible options when section search is active), and the button state changes to "Deselect All" when all options are selected. Each bulk action immediately emits a filter change event, and section headers and the Active Filters Bar update accordingly. The "Clear All" button in the Active Filters Bar clears all checkboxes across all sections, clears all date inputs, and emits a filter change event with all filters reset to default values. The button works safely even when no filters are selected or when multiple filters are active across different sections. After clearing, all section headers no longer show dot indicators and the Active Filters Bar is hidden or empty. These bulk operations significantly improve efficiency when working with sections containing many options or when resetting complex filter combinations.

**Acceptance Criteria:**

```gherkin
GIVEN the Filter Panel is open
AND a filter section (e.g., Status) is expanded
AND no filters are selected in that section
WHEN I click the "Select All" button in that section
THEN all visible options in that section become checked
AND a filter change event is emitted with all option values selected
AND the section header shows a dot indicator (●)
AND chips for all selected options appear in the Active Filters Bar

GIVEN the Filter Panel is open
AND a filter section (e.g., Status) is expanded
AND multiple filters are selected in that section
WHEN I click the "Deselect All" button in that section
THEN all checkboxes in that section become unchecked
AND a filter change event is emitted with no values selected for that section
AND the section header no longer shows a dot indicator
AND all chips for that section are removed from the Active Filters Bar

GIVEN the Filter Panel is open
AND a filter section has a search field with text entered
AND the search has filtered the visible options
WHEN I click the "Select All" button in that section
THEN only the visible (filtered) options become checked
AND options that are hidden by the search are not selected
AND a filter change event is emitted with only the visible options selected

GIVEN the Filter Panel is open
AND multiple filters are active across different sections
WHEN I click the "Clear All" button in the Active Filters Bar
THEN all checkboxes become unchecked across all sections
AND all date inputs are cleared
AND all chips are removed from the Active Filters Bar
AND a filter change event is emitted with all filters reset
AND all section headers no longer show dot indicators
```

**Related Scenarios:** 16.1, 16.2, 16.3, 16.4, 17.1, 17.2, 17.3

**Priority:** Medium

**Estimated Effort:** 3 Story Points

**Constraints:**

- "Select All" only affects visible options (respects section search)
- Button state must reflect current selection state
- Events must emit immediately for reactive UI updates
- Clear All must work safely even when no filters are active

**Dependencies:**

- FilterPanelConfig with checkbox section configuration
- Event emission system for filter change events
- Section search functionality (for visible options logic)
- Active Filters Bar component

**Definition of Ready:**

- Select All/Deselect All behavior requirements are defined
- Event interfaces are defined
- Button state logic is specified

**Definition of Done:**

- All acceptance criteria scenarios pass automated tests
- Select All works correctly (all visible options)
- Deselect All works correctly
- Select All works correctly with section search active
- Clear All works correctly across all sections
- Button states update correctly
- Events emit correctly
- Code review completed and approved

**Out of Scope:**

- Select All across multiple sections
- Custom button labels
- Keyboard shortcuts for select all/deselect all
- Undo functionality after clear all

---

## Panel Management

### US-10: Manage Filter Panel

**Functional Summary:** The Filter Panel can be closed by clicking the close button (X) in the header, which hides the panel and emits a closed event. Filter state is preserved when the panel is closed and reopened, allowing project managers to maintain their filter preferences. The panel can be resized by dragging a resize handle, maintaining a minimum width of 280 pixels, a maximum width of 600 pixels, and a default width of 320 pixels. When resized, a resizeChanged event is emitted with the new width, and panel content adjusts appropriately. When the panel opens, it initializes with the current filter state: checkboxes reflect selected filters, date inputs reflect selected date ranges, the Active Filters Bar displays chips for all active filters, and section headers show dot indicators where filters are active. Filter state persists across panel open/close cycles, enabling project managers to optimize their workspace while maintaining their filtering context.

**Acceptance Criteria:**

```gherkin
GIVEN the Filter Panel is open
WHEN I click the close button (X) in the header
THEN the panel closes and disappears
AND a closed event is emitted when the panel closes
AND the panel can be reopened via the filter toggle button
AND filter state is preserved when the panel is closed and reopened

GIVEN the Filter Panel is open
WHEN I drag the resize handle to change the panel width
THEN the panel width changes
AND the panel maintains a minimum width of 280 pixels
AND the panel maintains a maximum width of 600 pixels
AND a resizeChanged event is emitted with the new width when resizing
AND panel content adjusts appropriately to the new width

GIVEN the Filter Panel is closed
AND filters were previously applied
WHEN I open the panel again
THEN the panel initializes with the current filter state
AND checkboxes reflect the selected filters
AND date inputs reflect the selected date range (if any)
AND the Active Filters Bar displays chips for all active filters
AND section headers show dot indicators where filters are active
AND filter state persists across panel open/close cycles
```

**Related Scenarios:** 18.1, 18.2, 18.3, 18.4

**Priority:** High

**Estimated Effort:** 5 Story Points

**Constraints:**

- Panel width must be between 280px (min) and 600px (max)
- Default width is 320px
- Filter state must persist across open/close cycles
- Panel must initialize with current filter state when opened

**Dependencies:**

- Panel close/open mechanism
- Resize handle component
- Filter state persistence system
- Event emission system for closed and resizeChanged events

**Definition of Ready:**

- Panel width constraints are defined
- Filter state persistence mechanism is designed
- Resize behavior requirements are specified
- Event interfaces are defined

**Definition of Done:**

- All acceptance criteria scenarios pass automated tests
- Panel closes and opens correctly
- Filter state persists correctly
- Resize functionality works correctly
- Panel initializes with correct filter state
- Width constraints are enforced
- Code review completed and approved

**Out of Scope:**

- Panel position persistence (only width)
- Panel animation customization
- Panel state persistence across browser sessions
- Custom resize handle styling

---

## Summary

| #         | User Story                        | Persona         | Priority | Scenarios                                |
| --------- | --------------------------------- | --------------- | -------- | ---------------------------------------- |
| US-1      | View Filter Panel                 | Project Manager | High     | 1.1, 1.2, 1.3, 1.4                       |
| US-2      | Search Filters                    | Project Manager | Medium   | 2.1, 2.2, 2.3                            |
| US-3      | Filter Projects by Status         | Project Manager | High     | 3.1, 3.2, 3.3, 3.4                       |
| US-4      | Filter Projects by Priority       | Project Manager | High     | 4.1, 4.2, 4.3                            |
| US-5      | Filter Projects by Type and Team  | Project Manager | Medium   | 5.1-13.3 (24 scenarios)                  |
| US-6      | Filter Projects by Due Date Range | Project Manager | High     | 7.1, 7.2, 7.3, 7.4, 7.5, 7.6             |
| US-7      | Cascading Filter Behavior         | Project Manager | High     | 14.1, 14.2, 14.3, 14.4                   |
| US-8      | Manage Active Filters             | Project Manager | High     | 15.1, 15.2, 15.3, 15.4, 15.5             |
| US-9      | Bulk Filter Actions               | Project Manager | Medium   | 16.1, 16.2, 16.3, 16.4, 17.1, 17.2, 17.3 |
| US-10     | Manage Filter Panel               | Project Manager | High     | 18.1, 18.2, 18.3, 18.4                   |
| **Total** | **10 stories**                    |                 |          | **60 scenarios**                         |

---

## Personas

### Project Manager

**Description:** Oversees project planning, tracks project status, manages resources, and reviews project data to make informed decisions. Needs to filter and organize projects by various criteria to focus on specific subsets.

**Typical Goals:**

- Filter projects by status, priority, type, and team members
- Quickly identify projects that need attention (overdue, high priority)
- Review projects assigned to specific team members or organizations
- Use cascading filters to find projects matching multiple criteria
- Clear filters to reset view and see all projects
- Manage panel visibility and size to optimize workspace

**Context:** Uses the Filter Panel to narrow down the project list, allowing them to focus on specific subsets of projects for review, planning, or reporting purposes. The cascading filter behavior helps prevent selecting filter combinations that yield zero results.

---

## Priority Guidelines

- **High** - Core functionality required for basic filtering operations (viewing panel, filtering by status/priority/due date, cascading behavior, active filters management, closing panel)
- **Medium** - Enhances productivity and provides additional filtering capabilities (filtering by type/team members, search, select all/deselect all, clearing filters, panel initialization)
- **Low** - Nice-to-have improvements that enhance user experience (resizing panel)

---

## Notes

### Story Grouping Rationale

1. **Viewing & Display (US-1)**: Combined viewing scenarios including panel structure, filter options with counts, and collapsible sections. These are foundational for using the feature.

2. **Search & Discovery (US-2)**: Combined main search and section-level search functionality for finding sections and options quickly.

3. **Filtering by Category (US-3, US-4, US-5)**: Status and Priority remain separate (high priority, core filtering). Type and Team/Organizations are combined since they share similar interaction patterns and are medium priority.

4. **Date Range Filtering (US-6)**: Standalone story for the date range picker, which uses a different interaction pattern than checkbox filters.

5. **Cascading Filters (US-7)**: Critical feature that ensures users only see valid filter combinations. This is a key differentiator of this filter panel.

6. **Active Filters Management (US-8)**: Combined viewing, removing, and clearing filters via the Active Filters Bar into a single comprehensive story.

7. **Bulk Actions (US-9)**: Combined select all/deselect all and clear all functionality into a single story for bulk filter operations.

8. **Panel Management (US-10)**: Combined panel operations (close, resize, initialization) that affect how users interact with the panel itself.

### Acceptance Criteria Source

All acceptance criteria are derived directly from the GIVEN/WHEN/THEN clauses in the workflow extraction scenarios. Each checkbox represents a specific observable outcome described in the scenarios.

### Integration Considerations

- The Filter Panel integrates with the shared FilterPanelComponent from `@hcworkspace/fabui-design/shared/feature`
- Filter changes are emitted in real-time, allowing parent components to react immediately
- The panel accepts project data as input to populate dynamic filter sections and calculate cascading counts
- Panel state (open/closed, width) can be controlled externally
- Filter state can be initialized from external state, allowing persistence across sessions

### Cascading Filter Benefits

The cascading filter behavior is a key feature that:

- Prevents users from selecting filter combinations that yield zero results
- Provides real-time feedback on available options
- Updates counts dynamically as filters change
- Hides options that are no longer available
- Improves user experience by guiding users toward valid filter combinations

---

## Next Steps

1. Review user stories with stakeholders to validate priorities and acceptance criteria
2. Estimate story points for development planning
3. Create detailed design specifications for high-priority stories
4. Plan implementation sequence based on priority and dependencies
5. Consider integration with project list/grid components that will consume filter changes
6. Design cascading filter algorithm implementation details
7. Plan Active Filters Bar chip styling and color coding
