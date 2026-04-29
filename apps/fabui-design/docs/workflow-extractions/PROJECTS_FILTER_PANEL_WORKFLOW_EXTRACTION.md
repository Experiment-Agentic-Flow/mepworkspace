# Projects Filter Panel Feature Workflow Extraction

**Purpose:** Source document for user story generation via Gemini gem  
**Detail Level:** Granular (step-by-step UI interactions)  
**Format:** Gherkin-style scenarios  
**Source:** Derived from current implementation in `libs/fabui-design/projects/feature/src/lib/components/projects/projects-filter-panel`

**Note:** This document describes how the Filter Panel component is used in the **Projects** context. The Projects Filter Panel uses the shared `FilterPanelComponent` from `@hcworkspace/fabui-design/shared/feature` with Projects-specific configuration. For general Filter Panel capabilities, see:

- `FILTER_PANEL_WORKFLOW_EXTRACTION.md` - General Filter Panel component workflows

---

## Table of Contents

1. [View Filter Panel](#1-view-filter-panel)
2. [Search Filters](#2-search-filters)
3. [Filter by Status](#3-filter-by-status)
4. [Filter by Priority](#4-filter-by-priority)
5. [Filter by Project Type](#5-filter-by-project-type)
6. [Filter by Building Type](#6-filter-by-building-type)
7. [Filter by Due Date Range](#7-filter-by-due-date-range)
8. [Filter by Assigned Shop](#8-filter-by-assigned-shop)
9. [Filter by Company](#9-filter-by-company)
10. [Filter by General Contractor](#10-filter-by-general-contractor)
11. [Filter by Project Manager](#11-filter-by-project-manager)
12. [Filter by Shop Foreman](#12-filter-by-shop-foreman)
13. [Filter by Site Superintendent](#13-filter-by-site-superintendent)
14. [Cascading Filter Behavior](#14-cascading-filter-behavior)
15. [Active Filters Bar](#15-active-filters-bar)
16. [Select All / Deselect All](#16-select-all--deselect-all)
17. [Clear All Filters](#17-clear-all-filters)
18. [Panel Operations](#18-panel-operations)

---

## 1. VIEW FILTER PANEL

### 1.1 Open Filter Panel

```gherkin
GIVEN I am viewing the Projects page
WHEN I click the filter button or toggle to open the filter panel
THEN the Filter Panel opens on the left side of the screen
AND the panel displays with the title "Filters" in the header
AND the panel shows an Active Filters Bar at the top (if filters are active)
AND the panel shows a main search input field
AND the panel displays multiple collapsible filter sections
AND the panel has a close button (X) in the header
```

### 1.2 View Filter Sections

```gherkin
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
```

### 1.3 View Filter Options with Counts

```gherkin
GIVEN the Filter Panel is open
WHEN I view a filter section (e.g., Status)
THEN I can see checkbox options with labels
AND each option displays a count showing how many projects match that option
AND counts are formatted as numbers (e.g., "Planning (5)")
AND options with zero counts are hidden
AND all checkboxes are unchecked by default (unless filters are already applied)
```

### 1.4 View Collapsible Sections

```gherkin
GIVEN the Filter Panel is open
WHEN I view a filter section
THEN the section is collapsible with a header
AND the section header shows the section title
AND if filters are active in that section, a dot indicator (●) appears next to the title
AND I can click the header to expand or collapse the section
AND sections default to collapsed state
```

---

## 2. SEARCH FILTERS

### 2.1 Search Filter Sections

```gherkin
GIVEN the Filter Panel is open
WHEN I type text into the main search input field at the top
THEN filter sections are filtered to show only those matching the search term
AND sections match if their title contains the search term
OR sections match if any of their options contain the search term
AND sections that don't match are hidden
AND the search is case-insensitive
```

### 2.2 Search Filter Options Within Section

```gherkin
GIVEN the Filter Panel is open
AND a filter section has more than 8 options
WHEN I view that section
THEN a search input field appears within that section
WHEN I type text into the section search field
THEN the options in that section are filtered to show only matching options
AND options match if their label or value contains the search term
AND the search is case-insensitive
AND the filtered options update in real-time as I type
```

### 2.3 Clear Section Search

```gherkin
GIVEN the Filter Panel is open
AND I have typed text into a section search field
WHEN I clear the search field (delete all text)
THEN all options in that section are displayed again
AND the section search field is empty
```

---

## 3. FILTER BY STATUS

### 3.1 Select Single Status Filter

```gherkin
GIVEN the Filter Panel is open
AND no status filters are selected
WHEN I click the checkbox for "Active" in the Status section
THEN the "Active" checkbox becomes checked
AND a filter change event is emitted with selectedStatus containing "Active"
AND the Status section header shows a dot indicator (●)
AND the Active Filters Bar displays a chip for "Status: Active"
```

### 3.2 Select Multiple Status Filters

```gherkin
GIVEN the Filter Panel is open
AND the "Active" status filter is already selected
WHEN I click the checkbox for "Planning" in the Status section
THEN the "Planning" checkbox becomes checked
AND the "Active" checkbox remains checked
AND a filter change event is emitted with selectedStatus containing both "Active" and "Planning"
AND the Active Filters Bar displays chips for both statuses
```

### 3.3 Deselect Status Filter

```gherkin
GIVEN the Filter Panel is open
AND the "Active" and "Planning" status filters are selected
WHEN I click the checkbox for "Active" in the Status section
THEN the "Active" checkbox becomes unchecked
AND the "Planning" checkbox remains checked
AND a filter change event is emitted with selectedStatus containing only "Planning"
AND the "Status: Active" chip is removed from the Active Filters Bar
AND the "Status: Planning" chip remains
```

### 3.4 View Status Filter Counts

```gherkin
GIVEN the Filter Panel is open
AND projects are loaded
WHEN I view the Status section
THEN each status option displays a count showing how many projects match that status
AND counts reflect only projects that match all OTHER active filters (cascading behavior)
AND options with zero counts are hidden
AND counts update automatically when other filters change
```

---

## 4. FILTER BY PRIORITY

### 4.1 Select Single Priority Filter

```gherkin
GIVEN the Filter Panel is open
AND no priority filters are selected
WHEN I click the checkbox for "High" in the Priority section
THEN the "High" checkbox becomes checked
AND a filter change event is emitted with selectedPriority containing "High"
AND the Priority section header shows a dot indicator (●)
AND the Active Filters Bar displays a chip for "Priority: High"
```

### 4.2 Select Multiple Priority Filters

```gherkin
GIVEN the Filter Panel is open
AND the "High" priority filter is already selected
WHEN I click the checkbox for "Critical" in the Priority section
THEN the "Critical" checkbox becomes checked
AND the "High" checkbox remains checked
AND a filter change event is emitted with selectedPriority containing both "High" and "Critical"
AND the Active Filters Bar displays chips for both priorities
```

### 4.3 Deselect Priority Filter

```gherkin
GIVEN the Filter Panel is open
AND the "High" and "Critical" priority filters are selected
WHEN I click the checkbox for "High" in the Priority section
THEN the "High" checkbox becomes unchecked
AND the "Critical" checkbox remains checked
AND a filter change event is emitted with selectedPriority containing only "Critical"
AND the "Priority: High" chip is removed from the Active Filters Bar
```

---

## 5. FILTER BY PROJECT TYPE

### 5.1 Select Single Project Type Filter

```gherkin
GIVEN the Filter Panel is open
AND no project type filters are selected
WHEN I click the checkbox for "Pipe" in the Project Type section
THEN the "Pipe" checkbox becomes checked
AND a filter change event is emitted with selectedProjectType containing "Pipe"
AND the Project Type section header shows a dot indicator (●)
AND the Active Filters Bar displays a chip for "Project Type: Pipe"
```

### 5.2 Select Multiple Project Type Filters

```gherkin
GIVEN the Filter Panel is open
AND the "Pipe" project type filter is already selected
WHEN I click the checkbox for "Mechanical" in the Project Type section
THEN the "Mechanical" checkbox becomes checked
AND the "Pipe" checkbox remains checked
AND a filter change event is emitted with selectedProjectType containing both "Pipe" and "Mechanical"
AND the Active Filters Bar displays chips for both project types
```

### 5.3 Deselect Project Type Filter

```gherkin
GIVEN the Filter Panel is open
AND the "Pipe" and "Mechanical" project type filters are selected
WHEN I click the checkbox for "Pipe" in the Project Type section
THEN the "Pipe" checkbox becomes unchecked
AND the "Mechanical" checkbox remains checked
AND a filter change event is emitted with selectedProjectType containing only "Mechanical"
AND the "Project Type: Pipe" chip is removed from the Active Filters Bar
```

---

## 6. FILTER BY BUILDING TYPE

### 6.1 Select Single Building Type Filter

```gherkin
GIVEN the Filter Panel is open
AND no building type filters are selected
WHEN I click the checkbox for "Commercial" in the Building Type section
THEN the "Commercial" checkbox becomes checked
AND a filter change event is emitted with selectedBuildingType containing "Commercial"
AND the Building Type section header shows a dot indicator (●)
AND the Active Filters Bar displays a chip for "Building Type: Commercial"
```

### 6.2 Select Multiple Building Type Filters

```gherkin
GIVEN the Filter Panel is open
AND the "Commercial" building type filter is already selected
WHEN I click the checkbox for "Industrial" in the Building Type section
THEN the "Industrial" checkbox becomes checked
AND the "Commercial" checkbox remains checked
AND a filter change event is emitted with selectedBuildingType containing both "Commercial" and "Industrial"
AND the Active Filters Bar displays chips for both building types
```

### 6.3 Deselect Building Type Filter

```gherkin
GIVEN the Filter Panel is open
AND the "Commercial" and "Industrial" building type filters are selected
WHEN I click the checkbox for "Commercial" in the Building Type section
THEN the "Commercial" checkbox becomes unchecked
AND the "Industrial" checkbox remains checked
AND a filter change event is emitted with selectedBuildingType containing only "Industrial"
AND the "Building Type: Commercial" chip is removed from the Active Filters Bar
```

---

## 7. FILTER BY DUE DATE RANGE

### 7.1 Select Due Date From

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
```

### 7.2 Select Due Date To

```gherkin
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
```

### 7.3 Select Only To Date

```gherkin
GIVEN the Filter Panel is open
AND the Due Date section is expanded
AND no dates are selected
WHEN I click the "To" date input field
THEN a date picker calendar opens
WHEN I select a date
THEN the "To" date input displays the selected date
AND a filter change event is emitted with selectedDueDate containing the "To" date
AND the Active Filters Bar displays a chip showing "To: [formatted date]"
```

### 7.4 Clear Due Date Range

```gherkin
GIVEN the Filter Panel is open
AND the Due Date section is expanded
AND both "From" and "To" dates are selected
WHEN I click the "Clear" button in the Due Date section
THEN both date inputs are cleared
AND a filter change event is emitted with selectedDueDate set to "all"
AND the Due Date section header no longer shows a dot indicator
AND all date range chips are removed from the Active Filters Bar
```

### 7.5 Clear Individual Date Chip

```gherkin
GIVEN the Filter Panel is open
AND the Due Date section has both "From" and "To" dates selected
WHEN I click the close button (X) on the "From: [date]" chip in the Active Filters Bar
THEN the "From" date input is cleared
AND the "To" date remains selected
AND a filter change event is emitted with selectedDueDate containing only the "To" date
AND the "From" chip is removed from the Active Filters Bar
AND the "To" chip remains
```

### 7.6 Invalid Date Handling

```gherkin
GIVEN the Filter Panel is open
AND the Due Date section is expanded
WHEN I enter an invalid date value
THEN the date input is cleared (set to null)
AND no filter change event is emitted for invalid dates
AND no chip is added to the Active Filters Bar
```

---

## 8. FILTER BY ASSIGNED SHOP

### 8.1 Select Single Assigned Shop Filter

```gherkin
GIVEN the Filter Panel is open
AND projects data includes assigned shops
AND no assigned shop filters are selected
WHEN I click the checkbox for a specific shop (e.g., "Shop A") in the Assigned Shop section
THEN that shop's checkbox becomes checked
AND a filter change event is emitted with selectedAssignedShop containing that shop name
AND the Assigned Shop section header shows a dot indicator (●)
AND the Active Filters Bar displays a chip for "Assigned Shop: [shop name]"
```

### 8.2 Select Multiple Assigned Shop Filters

```gherkin
GIVEN the Filter Panel is open
AND projects data includes multiple assigned shops
AND one assigned shop filter is already selected
WHEN I click the checkbox for another shop in the Assigned Shop section
THEN both shop checkboxes become checked
AND a filter change event is emitted with selectedAssignedShop containing both shop names
AND the Active Filters Bar displays chips for both shops
```

### 8.3 Deselect Assigned Shop Filter

```gherkin
GIVEN the Filter Panel is open
AND multiple assigned shop filters are selected
WHEN I click the checkbox for one of the selected shops
THEN that shop's checkbox becomes unchecked
AND the other shop checkboxes remain checked
AND a filter change event is emitted with selectedAssignedShop containing only the remaining shops
AND that shop's chip is removed from the Active Filters Bar
```

---

## 9. FILTER BY COMPANY

### 9.1 Select Single Company Filter

```gherkin
GIVEN the Filter Panel is open
AND projects data includes companies
AND no company filters are selected
WHEN I click the checkbox for a specific company (e.g., "ABC Corp") in the Company section
THEN that company's checkbox becomes checked
AND a filter change event is emitted with selectedCompany containing that company name
AND the Company section header shows a dot indicator (●)
AND the Active Filters Bar displays a chip for "Company: [company name]"
```

### 9.2 Select Multiple Company Filters

```gherkin
GIVEN the Filter Panel is open
AND projects data includes multiple companies
AND one company filter is already selected
WHEN I click the checkbox for another company in the Company section
THEN both company checkboxes become checked
AND a filter change event is emitted with selectedCompany containing both company names
AND the Active Filters Bar displays chips for both companies
```

### 9.3 Deselect Company Filter

```gherkin
GIVEN the Filter Panel is open
AND multiple company filters are selected
WHEN I click the checkbox for one of the selected companies
THEN that company's checkbox becomes unchecked
AND the other company checkboxes remain checked
AND a filter change event is emitted with selectedCompany containing only the remaining companies
AND that company's chip is removed from the Active Filters Bar
```

---

## 10. FILTER BY GENERAL CONTRACTOR

### 10.1 Select Single General Contractor Filter

```gherkin
GIVEN the Filter Panel is open
AND projects data includes general contractors
AND no general contractor filters are selected
WHEN I click the checkbox for a specific contractor (e.g., "XYZ Construction") in the General Contractor section
THEN that contractor's checkbox becomes checked
AND a filter change event is emitted with selectedGeneralContractor containing that contractor name
AND the General Contractor section header shows a dot indicator (●)
AND the Active Filters Bar displays a chip for "General Contractor: [contractor name]"
```

### 10.2 Select Multiple General Contractor Filters

```gherkin
GIVEN the Filter Panel is open
AND projects data includes multiple general contractors
AND one general contractor filter is already selected
WHEN I click the checkbox for another contractor in the General Contractor section
THEN both contractor checkboxes become checked
AND a filter change event is emitted with selectedGeneralContractor containing both contractor names
AND the Active Filters Bar displays chips for both contractors
```

### 10.3 Deselect General Contractor Filter

```gherkin
GIVEN the Filter Panel is open
AND multiple general contractor filters are selected
WHEN I click the checkbox for one of the selected contractors
THEN that contractor's checkbox becomes unchecked
AND the other contractor checkboxes remain checked
AND a filter change event is emitted with selectedGeneralContractor containing only the remaining contractors
AND that contractor's chip is removed from the Active Filters Bar
```

---

## 11. FILTER BY PROJECT MANAGER

### 11.1 Select Single Project Manager Filter

```gherkin
GIVEN the Filter Panel is open
AND projects data includes project managers
AND no project manager filters are selected
WHEN I click the checkbox for a specific manager (e.g., "John Smith") in the Project Manager section
THEN that manager's checkbox becomes checked
AND a filter change event is emitted with selectedProjectManager containing that manager name
AND the Project Manager section header shows a dot indicator (●)
AND the Active Filters Bar displays a chip for "Project Manager: [manager name]"
```

### 11.2 Select Multiple Project Manager Filters

```gherkin
GIVEN the Filter Panel is open
AND projects data includes multiple project managers
AND one project manager filter is already selected
WHEN I click the checkbox for another manager in the Project Manager section
THEN both manager checkboxes become checked
AND a filter change event is emitted with selectedProjectManager containing both manager names
AND the Active Filters Bar displays chips for both managers
```

### 11.3 Deselect Project Manager Filter

```gherkin
GIVEN the Filter Panel is open
AND multiple project manager filters are selected
WHEN I click the checkbox for one of the selected managers
THEN that manager's checkbox becomes unchecked
AND the other manager checkboxes remain checked
AND a filter change event is emitted with selectedProjectManager containing only the remaining managers
AND that manager's chip is removed from the Active Filters Bar
```

---

## 12. FILTER BY SHOP FOREMAN

### 12.1 Select Single Shop Foreman Filter

```gherkin
GIVEN the Filter Panel is open
AND projects data includes shop foremen
AND no shop foreman filters are selected
WHEN I click the checkbox for a specific foreman (e.g., "Mike Johnson") in the Shop Foreman section
THEN that foreman's checkbox becomes checked
AND a filter change event is emitted with selectedShopForeman containing that foreman name
AND the Shop Foreman section header shows a dot indicator (●)
AND the Active Filters Bar displays a chip for "Shop Foreman: [foreman name]"
```

### 12.2 Select Multiple Shop Foreman Filters

```gherkin
GIVEN the Filter Panel is open
AND projects data includes multiple shop foremen
AND one shop foreman filter is already selected
WHEN I click the checkbox for another foreman in the Shop Foreman section
THEN both foreman checkboxes become checked
AND a filter change event is emitted with selectedShopForeman containing both foreman names
AND the Active Filters Bar displays chips for both foremen
```

### 12.3 Deselect Shop Foreman Filter

```gherkin
GIVEN the Filter Panel is open
AND multiple shop foreman filters are selected
WHEN I click the checkbox for one of the selected foremen
THEN that foreman's checkbox becomes unchecked
AND the other foreman checkboxes remain checked
AND a filter change event is emitted with selectedShopForeman containing only the remaining foremen
AND that foreman's chip is removed from the Active Filters Bar
```

---

## 13. FILTER BY SITE SUPERINTENDENT

### 13.1 Select Single Site Superintendent Filter

```gherkin
GIVEN the Filter Panel is open
AND projects data includes site superintendents
AND no site superintendent filters are selected
WHEN I click the checkbox for a specific superintendent (e.g., "Sarah Williams") in the Site Superintendent section
THEN that superintendent's checkbox becomes checked
AND a filter change event is emitted with selectedSiteSuperintendent containing that superintendent name
AND the Site Superintendent section header shows a dot indicator (●)
AND the Active Filters Bar displays a chip for "Site Superintendent: [superintendent name]"
```

### 13.2 Select Multiple Site Superintendent Filters

```gherkin
GIVEN the Filter Panel is open
AND projects data includes multiple site superintendents
AND one site superintendent filter is already selected
WHEN I click the checkbox for another superintendent in the Site Superintendent section
THEN both superintendent checkboxes become checked
AND a filter change event is emitted with selectedSiteSuperintendent containing both superintendent names
AND the Active Filters Bar displays chips for both superintendents
```

### 13.3 Deselect Site Superintendent Filter

```gherkin
GIVEN the Filter Panel is open
AND multiple site superintendent filters are selected
WHEN I click the checkbox for one of the selected superintendents
THEN that superintendent's checkbox becomes unchecked
AND the other superintendent checkboxes remain checked
AND a filter change event is emitted with selectedSiteSuperintendent containing only the remaining superintendents
AND that superintendent's chip is removed from the Active Filters Bar
```

---

## 14. CASCADING FILTER BEHAVIOR

### 14.1 Filter Counts Update Based on Other Filters

```gherkin
GIVEN the Filter Panel is open
AND I have selected "Active" in the Status filter
WHEN I view the Priority section
THEN the count for each priority option reflects only Active projects
AND if a priority has zero Active projects, that option is hidden
AND counts update automatically when I change the Status filter
```

### 14.2 Cascading Filter with Multiple Selections

```gherkin
GIVEN the Filter Panel is open
AND I have selected "Active" and "Planning" in the Status filter
AND I have selected "High" in the Priority filter
WHEN I view the Project Type section
THEN the count for each project type reflects only projects that are:
  - Status: Active OR Planning
  - Priority: High
AND options with zero matching projects are hidden
AND counts update when I change Status or Priority filters
```

### 14.3 Filter Options Change When Other Filters Applied

```gherkin
GIVEN the Filter Panel is open
AND I have selected "Active" in the Status filter
WHEN I view the General Contractor section
THEN only contractors that have Active projects are shown
AND contractors with no Active projects are hidden
AND the contractor list updates when I change the Status filter
```

### 14.4 Cascading Filter with Date Range

```gherkin
GIVEN the Filter Panel is open
AND I have selected a Due Date range (From: Jan 1, To: Mar 31)
WHEN I view the Status section
THEN the count for each status reflects only projects within the date range
AND statuses with zero projects in the date range are hidden
AND counts update when I change the date range
```

---

## 15. ACTIVE FILTERS BAR

### 15.1 View Active Filters Bar

```gherkin
GIVEN the Filter Panel is open
AND at least one filter is selected
WHEN I view the top of the panel
THEN an Active Filters Bar is displayed
AND the bar shows chips for each active filter
AND each chip displays the filter category and value (e.g., "Status: Active")
AND chips are color-coded by category
AND each chip has a close button (X) to remove that filter
```

### 15.2 Remove Filter via Chip

```gherkin
GIVEN the Filter Panel is open
AND multiple filters are active
AND the Active Filters Bar displays chips for all active filters
WHEN I click the close button (X) on a specific chip (e.g., "Status: Active")
THEN that filter is removed
AND the corresponding checkbox becomes unchecked
AND the chip is removed from the Active Filters Bar
AND a filter change event is emitted with the updated filter state
AND other active filters remain unchanged
```

### 15.3 Clear All Filters via Active Filters Bar

```gherkin
GIVEN the Filter Panel is open
AND multiple filters are active
AND the Active Filters Bar displays chips for all active filters
WHEN I click the "Clear All" button in the Active Filters Bar
THEN all filters are cleared
AND all checkboxes become unchecked
AND all date inputs are cleared
AND all chips are removed from the Active Filters Bar
AND a filter change event is emitted with all filters reset
```

### 15.4 Active Filters Bar Hidden When No Filters

```gherkin
GIVEN the Filter Panel is open
AND no filters are selected
WHEN I view the top of the panel
THEN the Active Filters Bar is not displayed
OR the Active Filters Bar is displayed but empty
```

### 15.5 Date Range Chips in Active Filters Bar

```gherkin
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

---

## 16. SELECT ALL / DESELECT ALL

### 16.1 Select All in Section

```gherkin
GIVEN the Filter Panel is open
AND a filter section (e.g., Status) is expanded
AND no filters are selected in that section
WHEN I click the "Select All" button in that section
THEN all visible options in that section become checked
AND a filter change event is emitted with all option values selected
AND the section header shows a dot indicator (●)
AND chips for all selected options appear in the Active Filters Bar
```

### 16.2 Deselect All in Section

```gherkin
GIVEN the Filter Panel is open
AND a filter section (e.g., Status) is expanded
AND multiple filters are selected in that section
WHEN I click the "Deselect All" button in that section
THEN all checkboxes in that section become unchecked
AND a filter change event is emitted with no values selected for that section
AND the section header no longer shows a dot indicator
AND all chips for that section are removed from the Active Filters Bar
```

### 16.3 Select All with Search Active

```gherkin
GIVEN the Filter Panel is open
AND a filter section has a search field with text entered
AND the search has filtered the visible options
WHEN I click the "Select All" button in that section
THEN only the visible (filtered) options become checked
AND options that are hidden by the search are not selected
AND a filter change event is emitted with only the visible options selected
```

### 16.4 Select All Button State

```gherkin
GIVEN the Filter Panel is open
AND a filter section is expanded
WHEN all visible options in that section are already selected
THEN the "Select All" button is disabled or shows "Deselect All"
WHEN no options are selected
THEN the "Select All" button is enabled
WHEN some (but not all) options are selected
THEN the "Select All" button is enabled
```

---

## 17. CLEAR ALL FILTERS

### 17.1 Clear All Filters When None Selected

```gherkin
GIVEN the Filter Panel is open
AND no filters are currently selected
WHEN I click the "Clear All" button in the Active Filters Bar
THEN all filter checkboxes remain unchecked
AND all date inputs remain cleared
AND a filter change event is emitted with all filter arrays empty or set to "all"
```

### 17.2 Clear All Filters When Multiple Selected

```gherkin
GIVEN the Filter Panel is open
AND multiple filters are selected across different sections:
  - Status: "Active" and "Planning"
  - Priority: "High"
  - Project Type: "Pipe"
  - Due Date: From Jan 1, To Mar 31
  - General Contractor: "ABC Construction"
WHEN I click the "Clear All" button in the Active Filters Bar
THEN all checkboxes become unchecked across all sections
AND all date inputs are cleared
AND a filter change event is emitted with all filters reset:
  - selectedStatus: "all"
  - selectedPriority: "all"
  - selectedProjectType: "all"
  - selectedDueDate: "all"
  - selectedGeneralContractor: "all"
  - (and all other filters set to "all" or empty)
AND all chips are removed from the Active Filters Bar
AND all section headers no longer show dot indicators
```

### 17.3 Clear Filters After Multiple Selections

```gherkin
GIVEN the Filter Panel is open
AND I have selected filters in multiple sections
WHEN I click the "Clear All" button
THEN all selected checkboxes become unchecked
AND all date inputs are cleared
AND the filter state is reset to default values
AND a filter change event is emitted with the cleared state
AND the Active Filters Bar is hidden or empty
```

---

## 18. PANEL OPERATIONS

### 18.1 Close Panel via Header Button

```gherkin
GIVEN the Filter Panel is open
WHEN I click the close button (X) in the panel header
THEN the panel closes and disappears
AND a closed event is emitted
AND the panel can be reopened via the filter toggle button
```

### 18.2 Close Panel via External Request

```gherkin
GIVEN the Filter Panel is open
WHEN the content component requests to close (via closeRequested event)
THEN the panel closes and disappears
AND a closed event is emitted
```

### 18.3 Resize Panel

```gherkin
GIVEN the Filter Panel is open
AND the panel has a default width of 320 pixels
WHEN I drag the resize handle to change the panel width
THEN the panel width updates dynamically
AND the panel maintains a minimum width of 280 pixels
AND the panel maintains a maximum width of 600 pixels
AND a resizeChanged event is emitted with the new width
```

### 18.4 Panel Initialization with Existing Filters

```gherkin
GIVEN the Filter Panel is opened
AND there are existing filters applied from a previous session
WHEN the panel opens
THEN the panel initializes with the current filter state
AND checkboxes reflect the selected filters
AND date inputs reflect the selected date range (if any)
AND the Active Filters Bar displays chips for all active filters
AND section headers show dot indicators where filters are active
```

---

## Summary

| #         | Workflow                      | Scenarios        |
| --------- | ----------------------------- | ---------------- |
| 1         | View Filter Panel             | 4                |
| 2         | Search Filters                | 3                |
| 3         | Filter by Status              | 4                |
| 4         | Filter by Priority            | 3                |
| 5         | Filter by Project Type        | 3                |
| 6         | Filter by Building Type       | 3                |
| 7         | Filter by Due Date Range      | 6                |
| 8         | Filter by Assigned Shop       | 3                |
| 9         | Filter by Company             | 3                |
| 10        | Filter by General Contractor  | 3                |
| 11        | Filter by Project Manager     | 3                |
| 12        | Filter by Shop Foreman        | 3                |
| 13        | Filter by Site Superintendent | 3                |
| 14        | Cascading Filter Behavior     | 4                |
| 15        | Active Filters Bar            | 5                |
| 16        | Select All / Deselect All     | 4                |
| 17        | Clear All Filters             | 3                |
| 18        | Panel Operations              | 4                |
| **Total** |                               | **60 scenarios** |

---

## Data Model Reference

### ProjectsFilterState Interface

| Field                        | Type                 | Description                                                          |
| ---------------------------- | -------------------- | -------------------------------------------------------------------- |
| `searchTerm`                 | `string`             | Text search term for filtering projects by name/number               |
| `selectedStatus`             | `string \| string[]` | Selected project status values (supports single or multi-select)     |
| `selectedPriority`           | `string \| string[]` | Selected project priority values (supports single or multi-select)   |
| `selectedProjectType`        | `string \| string[]` | Selected project type values (supports single or multi-select)       |
| `selectedBuildingType`       | `string \| string[]` | Selected building type values (supports single or multi-select)      |
| `selectedDueDate`            | `string \| string[]` | Selected due date range (array with [from, to] dates or "all")       |
| `selectedAssignedShop`       | `string \| string[]` | Selected assigned shop values (supports single or multi-select)      |
| `selectedCompany`            | `string \| string[]` | Selected company values (supports single or multi-select)            |
| `selectedGeneralContractor`  | `string \| string[]` | Selected general contractor names (supports single or multi-select)  |
| `selectedProjectManager`     | `string \| string[]` | Selected project manager names (supports single or multi-select)     |
| `selectedShopForeman`        | `string \| string[]` | Selected shop foreman names (supports single or multi-select)        |
| `selectedSiteSuperintendent` | `string \| string[]` | Selected site superintendent names (supports single or multi-select) |
| `selectedTags`               | `string[]`           | Selected project tags (array of tag values)                          |
| `hideCompleted`              | `boolean`            | Whether to hide completed projects                                   |
| `sortBy`                     | `string`             | Sort field name (e.g., "number", "name", "dueDate", "projectType")   |

### ProjectStatus Enum Values

- `Planning` (`'pending'`) - Project is in planning phase
- `Active` (`'in-progress'`) - Project is currently active
- `OnHold` (`'on-hold'`) - Project is temporarily on hold
- `Completed` (`'completed'`) - Project has been completed

### ProjectPriority Enum Values

- `Low` (`'low'`) - Low priority project
- `Medium` (`'medium'`) - Medium priority project
- `High` (`'high'`) - High priority project
- `Critical` (`'critical'`) - Critical priority project

### ProjectType Options

Static options available in the Project Type filter:

- `pipe` - Pipe projects
- `mechanical` - Mechanical projects
- `fire-protection` - Fire Protection projects
- `hvac` - HVAC projects
- `plumbing` - Plumbing projects
- `electrical` - Electrical projects
- `structural` - Structural projects
- `sheet-metal` - Sheet Metal projects
- `ductwork` - Ductwork projects
- `sprinkler` - Sprinkler projects
- `commercial` - Commercial projects
- `industrial` - Industrial projects
- `residential` - Residential projects
- `infrastructure` - Infrastructure projects

### BuildingType Options

Static options available in the Building Type filter:

- `Commercial` - Commercial buildings
- `Industrial` - Industrial buildings
- `Residential` - Residential buildings
- `Infrastructure` - Infrastructure projects

### Dynamic Filter Options

The following filter sections are populated dynamically from project data:

- **Assigned Shop** - Extracted from `project.assignedShop` field, sorted alphabetically
- **Company** - Extracted from `project.company` field, sorted alphabetically
- **General Contractor** - Extracted from `project.generalContractor` field, sorted alphabetically
- **Project Manager** - Extracted from `project.projectManager` field, sorted alphabetically
- **Shop Foreman** - Extracted from `project.foreman` field, sorted alphabetically
- **Site Superintendent** - Extracted from `project.superintendent` field, sorted alphabetically

### ActiveFilterChip Interface

| Field          | Type     | Description                                                 |
| -------------- | -------- | ----------------------------------------------------------- |
| `id`           | `string` | Unique identifier for the chip (e.g., "status-Active")      |
| `sectionId`    | `string` | ID of the filter section (e.g., "status", "priority")       |
| `value`        | `string` | The filter value (e.g., "Active", "High")                   |
| `displayLabel` | `string` | Human-readable label for display (e.g., "Status: Active")   |
| `color`        | `string` | Chip color theme (e.g., "primary", "secondary", "tertiary") |

### FilterOption Interface

| Field   | Type     | Description                                               |
| ------- | -------- | --------------------------------------------------------- |
| `value` | `string` | The filter option value                                   |
| `label` | `string` | Human-readable label                                      |
| `count` | `number` | Number of projects matching this option (cascading count) |

---

## Notes

### Architecture Decisions

1. **Cascading Filter Logic**: Each filter section shows only options available based on all OTHER active filters. This prevents users from selecting filter combinations that yield zero results.

2. **Multi-Select Support**: All filters support multi-select via arrays, allowing users to filter by multiple values within each category simultaneously.

3. **Dynamic Section Visibility**: Filter sections are conditionally displayed based on whether project data contains values for those fields. Sections with no data are hidden.

4. **Real-Time Filter Updates**: Each filter selection/deselection immediately emits a filter change event, allowing parent components to react in real-time and update project lists.

5. **Active Filters Bar**: Provides visual feedback of all active filters and allows quick removal of individual filters via chip close buttons.

6. **Date Range Filtering**: Due Date uses a date range picker (From/To) instead of predefined ranges, providing more flexibility for users.

7. **Search Functionality**: Main search filters sections, and section-level search filters options within sections (when > 8 options).

8. **Select All/Deselect All**: Quick actions for each section to select or clear all options at once, especially useful for sections with many options.

9. **Count Display**: Each filter option shows a count of matching projects, updated dynamically based on cascading filter logic.

10. **State Persistence**: Filter state can be initialized from external state, allowing filters to persist across panel open/close cycles.

### Integration Points

- The Filter Panel is opened/closed via external controls (filter toggle button)
- Filter changes are emitted to parent components via the `filterChange` output
- The panel accepts `projects` input to populate dynamic filter sections and calculate counts
- The panel accepts `currentFilterState` input to initialize with existing filter state
- Filter state is emitted as `ProjectsFilterState` interface matching the projects filter component

### Cascading Filter Algorithm

The cascading filter behavior works as follows:

1. For each filter section, calculate available options by:
   - Getting all projects
   - Applying all OTHER active filters (excluding the current section)
   - Counting projects by the current section's field
   - Only showing options with count > 0
2. This ensures users can only select filter combinations that yield results
3. Counts update in real-time as other filters change

---

## Next Step: Generate User Stories

After completing this workflow extraction, generate user stories using the companion template.

### Output Location

**IMPORTANT:** This file and the user stories file are saved in the `workflow-extractions` folder:

```
apps/fabui-design/docs/
└── workflow-extractions/
    ├── PROJECTS_FILTER_PANEL_WORKFLOW_EXTRACTION.md  ← This file
    └── PROJECTS_FILTER_PANEL_USER_STORIES.md         ← User stories file
```

### Process

1. Group related scenarios into user stories (1-7 scenarios per story)
2. Identify personas (Project Manager, VDC Designer, etc.)
3. Write stories in "As a / I want to / So that" format
4. Extract acceptance criteria from GIVEN/WHEN/THEN (convert to Gherkin format)
5. Assign priority (High/Medium/Low)
6. Estimate effort using Fibonacci Story Points (1, 2, 3, 5, 8, 13)
7. Document constraints, dependencies, Definition of Ready, Definition of Done, and Out of Scope
8. Create summary table

### Required User Story Sections

Each user story must include:

1. **User Goal:** As a [Persona], I want [Action], so that [Benefit]
2. **Functional Summary:** A concise paragraph describing the behavior, rules, and outcomes
3. **Acceptance Criteria:** Gherkin Syntax (Given/When/Then) covering happy paths, edge cases, and error states
4. **Priority:** High / Medium / Low
5. **Estimated Effort:** Fibonacci Story Points (1, 2, 3, 5, 8, 13)
6. **Constraints:** Business rules, compliance requirements, or performance limits
7. **Dependencies:** Blockers, API availability, or cross-team requirements
8. **Definition of Ready:** Story-specific prerequisites (global standards are ignored)
9. **Definition of Done:** Story-specific completion criteria (global standards like code review, CI/CD are ignored)
10. **Out of Scope:** Explicit exclusions to prevent scope creep

**See:** `docs/guides/WORKFLOW_EXTRACTION_PROCESS.md` for detailed instructions
