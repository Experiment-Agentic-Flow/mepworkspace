# Filter Panel Component Workflow Extraction

**Purpose:** Source document for user story generation via Gemini gem  
**Detail Level:** Granular (step-by-step UI interactions)  
**Format:** Gherkin-style scenarios  
**Source:** Derived from current implementation in `libs/fabui-design/shared/feature/src/lib/components/filter-panel`

**Note:** This document covers the generic, reusable Filter Panel component. For context-specific implementations, see:

- `PROJECTS_FILTER_PANEL_USER_STORIES.md` - How Filter Panel is used in Projects context
- `VIEWER_3D_FILTER_PANEL_USER_STORIES.md` - How Filter Panel is used in 3D Viewer context

---

## Table of Contents

1. [View Filter Panel](#1-view-filter-panel)
2. [Search Filters](#2-search-filters)
3. [Filter by Checkbox Section](#3-filter-by-checkbox-section)
4. [Filter by Range Section](#4-filter-by-range-section)
5. [Select All / Deselect All](#5-select-all--deselect-all)
6. [Active Filters Bar](#6-active-filters-bar)
7. [Quick Filters](#7-quick-filters)
8. [Filter Presets](#8-filter-presets)
9. [Batch Mode](#9-batch-mode)
10. [Clear All Filters](#10-clear-all-filters)
11. [Filter Summary](#11-filter-summary)

---

## 1. VIEW FILTER PANEL

### 1.1 View Filter Panel Structure

```gherkin
GIVEN the Filter Panel component is rendered
WHEN I view the panel
THEN I can see the following sections (if configured):
  - Quick Filters section (if quickFilters are configured)
  - Filter Summary header (if showFilterSummary is true and filters are active)
  - Active Filters Bar (if showActiveFiltersBar is true)
  - Main Search input (if showMainSearch is true)
  - Filter Sections (collapsible sections with checkboxes or range inputs)
AND the panel displays an empty state message if no filter data is available
```

### 1.2 View Filter Sections

```gherkin
GIVEN the Filter Panel is rendered with filter sections configured
WHEN I view the panel
THEN I can see collapsible filter sections
AND each section displays:
  - A section title
  - A dot indicator (●) if filters are active in that section
  - Filter options (checkboxes or range inputs)
  - Select All / Deselect All buttons (for checkbox sections)
AND sections can be expanded or collapsed by clicking the header
AND sections default to expanded state (unless configured otherwise)
```

### 1.3 View Empty State

```gherkin
GIVEN the Filter Panel is rendered
AND no filter sections have data (all sections have empty options arrays)
WHEN I view the panel
THEN an empty state message is displayed
AND the message shows the configured emptyStateMessage or default "No filter data available"
AND if emptyStateHint is configured, hint text is displayed below the message
```

---

## 2. SEARCH FILTERS

### 2.1 Search Filter Sections (Main Search)

```gherkin
GIVEN the Filter Panel is rendered
AND showMainSearch is true
WHEN I type text into the main search input field
THEN filter sections are filtered to show only matching sections
AND sections match if their title contains the search term (case-insensitive)
OR sections match if any of their options contain the search term (case-insensitive)
AND sections that don't match are hidden
AND the search updates in real-time as I type
```

### 2.2 Search Options Within Section

```gherkin
GIVEN the Filter Panel is rendered
AND a filter section has more than 8 options
OR a filter section has showSearch set to true
WHEN I view that section
THEN a search input field appears within that section
WHEN I type text into the section search field
THEN the options in that section are filtered to show only matching options
AND options match if their label or value contains the search term (case-insensitive)
AND the filtered options update in real-time as I type
AND the search only affects options within that section
```

### 2.3 Clear Section Search

```gherkin
GIVEN the Filter Panel is rendered
AND I have typed text into a section search field
WHEN I clear the search field (delete all text)
THEN all options in that section are displayed again
AND the section search field is empty
```

---

## 3. FILTER BY CHECKBOX SECTION

### 3.1 Select Single Filter Option

```gherkin
GIVEN the Filter Panel is rendered with checkbox sections
AND no filters are selected in a section
WHEN I click a checkbox for an option (e.g., "Active" in Status section)
THEN that checkbox becomes checked
AND a filterChanged event is emitted with:
  - sectionId: the section ID
  - value: the option value
  - selected: true
AND the section header shows a dot indicator (●)
AND a chip appears in the Active Filters Bar (if enabled)
```

### 3.2 Select Multiple Filter Options

```gherkin
GIVEN the Filter Panel is rendered with checkbox sections
AND one filter option is already selected in a section
WHEN I click another checkbox in the same section
THEN both checkboxes become checked
AND a filterChanged event is emitted for the new selection
AND both chips appear in the Active Filters Bar
AND the section header shows a dot indicator (●)
```

### 3.3 Deselect Filter Option

```gherkin
GIVEN the Filter Panel is rendered with checkbox sections
AND multiple filter options are selected in a section
WHEN I click a checked checkbox to uncheck it
THEN that checkbox becomes unchecked
AND a filterChanged event is emitted with selected: false
AND the corresponding chip is removed from the Active Filters Bar
AND if other options remain selected, the section header still shows a dot indicator
```

### 3.4 View Filter Option Counts

```gherkin
GIVEN the Filter Panel is rendered with checkbox sections
AND filter options have count values configured
WHEN I view a filter section
THEN each option displays its count (e.g., "Active (5)")
AND counts are displayed next to the option label
AND options with count: 0 may be displayed or hidden (depending on implementation)
```

### 3.5 Disabled Filter Options

```gherkin
GIVEN the Filter Panel is rendered with checkbox sections
AND a filter option has disabled: true
WHEN I view that option
THEN the checkbox appears disabled (grayed out, not clickable)
WHEN I attempt to click the disabled checkbox
THEN nothing happens
AND no filterChanged event is emitted
```

---

## 4. FILTER BY RANGE SECTION

### 4.1 Set Range Filter (Simple Mode)

```gherkin
GIVEN the Filter Panel is rendered with a range section
AND the range section uses mode: 'simple'
WHEN I adjust the minimum range slider or input
THEN the minimum value updates
AND a rangeChanged event is emitted with the new minValue
AND a chip appears in the Active Filters Bar showing the range (e.g., "Length: 5 - 10 ft")
WHEN I adjust the maximum range slider or input
THEN the maximum value updates
AND a rangeChanged event is emitted with the new maxValue
AND the chip in the Active Filters Bar updates to show the new range
```

### 4.2 Set Range Filter (Feet-Inches Mode)

```gherkin
GIVEN the Filter Panel is rendered with a range section
AND the range section uses mode: 'feet-inches'
WHEN I view the range section
THEN I see four input fields:
  - Minimum feet
  - Minimum inches
  - Maximum feet
  - Maximum inches
WHEN I enter values in the minimum fields
THEN the minimum value is calculated and stored
AND a rangeChanged event is emitted
AND a chip appears in the Active Filters Bar with formatted feet-inches display (e.g., "Length: 5' 6\" - 10' 0\"")
```

### 4.3 Clear Range Filter

```gherkin
GIVEN the Filter Panel is rendered with a range section
AND a range filter is active (min and/or max values are set)
WHEN I click the "Clear" button in the range section
THEN both min and max values are cleared (set to null)
AND a rangeChanged event is emitted with minValue: null, maxValue: null
AND the range chip is removed from the Active Filters Bar
AND the section header no longer shows a dot indicator
```

### 4.4 Range Filter Boundaries

```gherkin
GIVEN the Filter Panel is rendered with a range section
AND the section has rangeMin: 0 and rangeMax: 100 configured
WHEN I adjust the range values
THEN I cannot set values below rangeMin (0)
AND I cannot set values above rangeMax (100)
AND the range inputs respect the configured boundaries
```

---

## 5. SELECT ALL / DESELECT ALL

### 5.1 Select All in Section

```gherkin
GIVEN the Filter Panel is rendered with checkbox sections
AND a filter section is expanded
AND no filters are selected in that section
WHEN I click the "Select All" button in that section
THEN all visible options in that section become checked
AND a selectAllChanged event is emitted with:
  - sectionId: the section ID
  - selectAll: true
AND the section header shows a dot indicator (●)
AND chips for all selected options appear in the Active Filters Bar
```

### 5.2 Select All with Search Active

```gherkin
GIVEN the Filter Panel is rendered with checkbox sections
AND a filter section has a search field with text entered
AND the search has filtered the visible options
WHEN I click the "Select All" button in that section
THEN only the visible (filtered) options become checked
AND options that are hidden by the search are not selected
AND a selectAllChanged event is emitted
AND chips appear only for the visible selected options
```

### 5.3 Deselect All in Section

```gherkin
GIVEN the Filter Panel is rendered with checkbox sections
AND a filter section has multiple filters selected
WHEN I click the "Deselect All" button in that section
THEN all checkboxes in that section become unchecked
AND a selectAllChanged event is emitted with selectAll: false
AND the section header no longer shows a dot indicator
AND all chips for that section are removed from the Active Filters Bar
```

### 5.4 Select All Button State

```gherkin
GIVEN the Filter Panel is rendered with checkbox sections
AND a filter section is expanded
WHEN all visible options in that section are already selected
THEN the "Select All" button is disabled or shows "Deselect All"
WHEN no options are selected
THEN the "Select All" button is enabled
WHEN some (but not all) options are selected
THEN the "Select All" button is enabled
```

---

## 6. ACTIVE FILTERS BAR

### 6.1 View Active Filters Bar

```gherkin
GIVEN the Filter Panel is rendered
AND showActiveFiltersBar is true
AND at least one filter is selected
WHEN I view the top of the panel
THEN an Active Filters Bar is displayed
AND the bar shows chips for each active filter
AND each chip displays the filter category and value (e.g., "Status: Active")
AND chips are color-coded by category (if chipColors are configured)
AND each chip has a close button (X) to remove that filter
```

### 6.2 Remove Filter via Chip

```gherkin
GIVEN the Filter Panel is rendered
AND multiple filters are active
AND the Active Filters Bar displays chips for all active filters
WHEN I click the close button (X) on a specific chip
THEN that filter is removed
AND the corresponding checkbox becomes unchecked (for checkbox sections)
OR the range is cleared (for range sections)
AND the chip is removed from the Active Filters Bar
AND a chipRemoved event is emitted (in live mode)
OR a filterChanged/rangeChanged event is emitted (in batch mode)
AND other active filters remain unchanged
```

### 6.3 Clear All Filters via Active Filters Bar

```gherkin
GIVEN the Filter Panel is rendered
AND multiple filters are active
AND the Active Filters Bar displays chips for all active filters
WHEN I click the "Clear All" button in the Active Filters Bar
THEN all filters are cleared
AND all checkboxes become unchecked
AND all range inputs are cleared
AND all chips are removed from the Active Filters Bar
AND a clearAll event is emitted
```

### 6.4 Active Filters Bar Hidden When No Filters

```gherkin
GIVEN the Filter Panel is rendered
AND showActiveFiltersBar is true
AND no filters are selected
WHEN I view the top of the panel
THEN the Active Filters Bar is not displayed
OR the Active Filters Bar is displayed but empty
```

### 6.5 Custom Chip Colors

```gherkin
GIVEN the Filter Panel is rendered
AND chipColors are configured (e.g., { 'status': 'primary', 'category': 'secondary' })
AND filters are selected in multiple sections
WHEN I view the Active Filters Bar
THEN chips for the 'status' section use the 'primary' color
AND chips for the 'category' section use the 'secondary' color
AND chips for sections without custom colors use the default 'tertiary' color
```

### 6.6 Custom Label Formatters

```gherkin
GIVEN the Filter Panel is rendered
AND labelFormatters are configured (e.g., { 'status': (v) => v.toUpperCase() })
AND a filter is selected in the 'status' section with value 'active'
WHEN I view the Active Filters Bar
THEN the chip displays the formatted label (e.g., "Status: ACTIVE")
AND the formatting is applied using the configured formatter function
```

---

## 7. QUICK FILTERS

### 7.1 View Quick Filters

```gherkin
GIVEN the Filter Panel is rendered
AND showQuickFilters is true
AND quickFilters are configured (e.g., [{ id: 'recent', label: 'Recent Items', icon: 'clock' }])
WHEN I view the top of the panel
THEN a Quick Filters section is displayed
AND each quick filter shows as a button with its label
AND if an icon is configured, the icon is displayed
```

### 7.2 Click Quick Filter

```gherkin
GIVEN the Filter Panel is rendered
AND quickFilters are configured
WHEN I click a quick filter button (e.g., "Recent Items")
THEN a quickFilterClicked event is emitted with the quick filter ID
AND the parent component can handle the quick filter action
AND the quick filter button may show visual feedback (e.g., active state)
```

---

## 8. FILTER PRESETS

### 8.1 View Filter Presets

```gherkin
GIVEN the Filter Panel is rendered
AND showFilterPresets is true
WHEN I view the panel
THEN a Filter Presets section is displayed
AND I can see saved filter presets (if any exist)
AND I can see options to save, load, or delete presets
```

### 8.2 Save Filter Preset

```gherkin
GIVEN the Filter Panel is rendered
AND showFilterPresets is true
AND I have selected multiple filters
WHEN I save the current filter state as a preset with a name (e.g., "My Filters")
THEN a presetSaved event is emitted with:
  - name: the preset name
  - filterState: the current filter state
AND the preset is stored (typically in localStorage)
AND the preset appears in the presets list
```

### 8.3 Load Filter Preset

```gherkin
GIVEN the Filter Panel is rendered
AND showFilterPresets is true
AND saved filter presets exist
WHEN I click to load a saved preset
THEN a presetLoaded event is emitted with the preset's filter state
AND the parent component applies the preset state to the filter panel
AND the filter panel updates to show the preset's selected filters
```

### 8.4 Delete Filter Preset

```gherkin
GIVEN the Filter Panel is rendered
AND showFilterPresets is true
AND saved filter presets exist
WHEN I delete a saved preset
THEN a presetDeleted event is emitted with the preset name
AND the preset is removed from storage
AND the preset no longer appears in the presets list
```

---

## 9. BATCH MODE

### 9.1 Enable Batch Mode

```gherkin
GIVEN the Filter Panel is rendered
AND batchMode is set to true in the configuration
WHEN I view the panel
THEN filter changes are collected but not immediately applied
AND a footer appears at the bottom with "Apply Filters" and "Cancel" buttons
AND the footer is only visible when there are pending changes
```

### 9.2 Make Changes in Batch Mode

```gherkin
GIVEN the Filter Panel is rendered
AND batchMode is true
WHEN I select or deselect filter options
THEN filterChanged events are still emitted (for reactive UI updates)
AND the changes are also stored as pending changes
AND the "Apply Filters" and "Cancel" buttons appear in the footer
AND the panel shows a preview of the pending changes
```

### 9.3 Apply Filters in Batch Mode

```gherkin
GIVEN the Filter Panel is rendered
AND batchMode is true
AND I have made multiple filter changes (pending)
WHEN I click the "Apply Filters" button
THEN a filtersApplied event is emitted with:
  - filterChanges: array of all pending filter changes
  - selectAllChanges: array of all pending select all changes
  - rangeChanges: array of all pending range changes
AND the pending changes are cleared
AND the footer buttons disappear
AND the applied filters become the active state
```

### 9.4 Cancel Changes in Batch Mode

```gherkin
GIVEN the Filter Panel is rendered
AND batchMode is true
AND I have made multiple filter changes (pending)
WHEN I click the "Cancel" button
THEN a filtersCancelled event is emitted
AND all pending changes are cleared
AND the panel reverts to the last applied filter state
AND the footer buttons disappear
```

### 9.5 Remove Chip in Batch Mode

```gherkin
GIVEN the Filter Panel is rendered
AND batchMode is true
AND I have pending filter changes
WHEN I click the close button (X) on a chip in the Active Filters Bar
THEN the chip removal is added to pending changes
AND a filterChanged or rangeChanged event is emitted (for reactive updates)
AND the pending change is stored
AND the footer buttons remain visible
```

---

## 10. CLEAR ALL FILTERS

### 10.1 Clear All Filters (Live Mode)

```gherkin
GIVEN the Filter Panel is rendered
AND batchMode is false (live mode)
AND multiple filters are selected
WHEN I click the "Clear All" button in the Active Filters Bar
THEN a clearAll event is emitted immediately
AND all checkboxes become unchecked
AND all range inputs are cleared
AND all chips are removed from the Active Filters Bar
AND the parent component handles clearing all filter state
```

### 10.2 Clear All Filters (Batch Mode)

```gherkin
GIVEN the Filter Panel is rendered
AND batchMode is true
AND multiple filters are selected
AND I have pending changes
WHEN I click the "Clear All" button
THEN all pending changes are cleared
AND a clearAll event is emitted to clear applied filters
AND the panel reverts to no filters selected
AND the footer buttons disappear
```

---

## 11. FILTER SUMMARY

### 11.1 View Filter Summary

```gherkin
GIVEN the Filter Panel is rendered
AND showFilterSummary is true
AND at least one filter is active
WHEN I view the top of the panel
THEN a Filter Summary header is displayed
AND the summary shows a count or summary of active filters
AND the summary provides an overview of what filters are applied
```

### 11.2 Filter Summary Hidden When No Filters

```gherkin
GIVEN the Filter Panel is rendered
AND showFilterSummary is true
AND no filters are selected
WHEN I view the top of the panel
THEN the Filter Summary header is not displayed
```

---

## Summary

| #         | Workflow                   | Scenarios        |
| --------- | -------------------------- | ---------------- |
| 1         | View Filter Panel          | 3                |
| 2         | Search Filters             | 3                |
| 3         | Filter by Checkbox Section | 5                |
| 4         | Filter by Range Section    | 4                |
| 5         | Select All / Deselect All  | 4                |
| 6         | Active Filters Bar         | 6                |
| 7         | Quick Filters              | 2                |
| 8         | Filter Presets             | 4                |
| 9         | Batch Mode                 | 5                |
| 10        | Clear All Filters          | 2                |
| 11        | Filter Summary             | 2                |
| **Total** |                            | **40 scenarios** |

---

## Data Model Reference

### FilterPanelConfig Interface

| Field                     | Type                                                 | Description                                                        |
| ------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------ |
| `sections`                | `FilterSectionConfig[]`                              | Array of filter sections to display                                |
| `showActiveFiltersBar`    | `boolean?`                                           | Whether to show active filters bar (default: true)                 |
| `showFilterSummary`       | `boolean?`                                           | Whether to show filter summary header (default: false)             |
| `showMainSearch`          | `boolean?`                                           | Whether to show main search input (default: true)                  |
| `mainSearchPlaceholder`   | `string?`                                            | Placeholder text for main search (default: "Search filters...")    |
| `emptyStateMessage`       | `string?`                                            | Message to show when no data (default: "No filter data available") |
| `emptyStateHint`          | `string?`                                            | Optional hint text below empty state message                       |
| `chipColors`              | `Record<string, string>?`                            | Custom chip colors by section ID                                   |
| `labelFormatters`         | `Record<string, (value: string) => string>?`         | Custom label formatters by section ID                              |
| `activeChips`             | `ActiveFilterChip[]?`                                | Optional active chips to display (overrides computed)              |
| `quickFilters`            | `Array<{id: string, label: string, icon?: string}>?` | Quick filter buttons                                               |
| `showQuickFilters`        | `boolean?`                                           | Whether to show quick filters (default: true)                      |
| `showFilterPresets`       | `boolean?`                                           | Whether to show filter presets (default: false)                    |
| `filterPresetsStorageKey` | `string?`                                            | Storage key for presets (default: "filter-presets")                |
| `batchMode`               | `boolean?`                                           | Whether to enable batch/deferred mode (default: false)             |
| `applyButtonLabel`        | `string?`                                            | Label for apply button (default: "Apply Filters")                  |
| `cancelButtonLabel`       | `string?`                                            | Label for cancel button (default: "Cancel")                        |

### FilterSectionConfig Interface

| Field               | Type                         | Description                                          |
| ------------------- | ---------------------------- | ---------------------------------------------------- |
| `id`                | `string`                     | Unique identifier for the section                    |
| `title`             | `string`                     | Display title for the section                        |
| `sectionType`       | `'checkbox' \| 'range'?`     | Section type (default: 'checkbox')                   |
| `options`           | `FilterOption[]`             | Available filter options (checkbox type only)        |
| `selectedValues`    | `string[]`                   | Currently selected values (checkbox type only)       |
| `showSearch`        | `boolean?`                   | Whether to show search (auto-enabled if > 8 options) |
| `expanded`          | `boolean?`                   | Whether section is expanded (default: true)          |
| `visible`           | `boolean?`                   | Whether section is visible (default: true)           |
| `unassignedValue`   | `string?`                    | Special unassigned value                             |
| `includeUnassigned` | `boolean?`                   | Whether unassigned is selected                       |
| `rangeMin`          | `number?`                    | Minimum boundary for range section                   |
| `rangeMax`          | `number?`                    | Maximum boundary for range section                   |
| `currentMin`        | `number \| null?`            | Current minimum value (null = no min filter)         |
| `currentMax`        | `number \| null?`            | Current maximum value (null = no max filter)         |
| `rangeUnit`         | `string?`                    | Unit label for range (e.g., "ft", "mm", "$")         |
| `rangeStep`         | `number?`                    | Step value for range inputs                          |
| `rangeMode`         | `'simple' \| 'feet-inches'?` | Input mode for range (default: 'simple')             |

### FilterOption Interface

| Field      | Type       | Description                          |
| ---------- | ---------- | ------------------------------------ |
| `value`    | `string`   | Filter option value                  |
| `label`    | `string`   | Display label                        |
| `count`    | `number?`  | Number of items matching this filter |
| `disabled` | `boolean?` | Whether option is disabled           |

### ActiveFilterChip Interface

| Field          | Type      | Description                                                 |
| -------------- | --------- | ----------------------------------------------------------- |
| `id`           | `string`  | Unique identifier (e.g., 'category-Pipe')                   |
| `sectionId`    | `string`  | Filter section ID (e.g., 'category')                        |
| `value`        | `string`  | Filter value (e.g., 'Pipe', 'pending')                      |
| `displayLabel` | `string`  | Display text (e.g., 'Category: Pipe')                       |
| `color`        | `string?` | Chip color theme (e.g., 'primary', 'secondary', 'tertiary') |

### Event Interfaces

**FilterChangeEvent:**

- `sectionId: string` - Section ID where change occurred
- `value: string` - Option value that changed
- `selected: boolean` - Whether option was selected (true) or deselected (false)

**FilterSelectAllEvent:**

- `sectionId: string` - Section ID where select all/deselect all occurred
- `selectAll: boolean` - true = select all, false = deselect all

**RangeFilterChangeEvent:**

- `sectionId: string` - Section ID where range changed
- `minValue: number | null` - New minimum value (null = no min)
- `maxValue: number | null` - New maximum value (null = no max)

**BatchFilterApplyEvent:**

- `filterChanges: FilterChangeEvent[]` - All pending filter changes
- `selectAllChanges: FilterSelectAllEvent[]` - All pending select all changes
- `rangeChanges?: RangeFilterChangeEvent[]` - All pending range changes

---

## Notes

### Architecture Decisions

1. **Configuration-Based**: The component is fully configuration-driven, allowing it to be used in any context without code changes.

2. **Reactive Updates**: Filter changes emit events immediately for reactive UI updates, even in batch mode. This enables cascading filter behavior where parent components can update filter options based on other active filters.

3. **Batch Mode**: Optional batch mode allows collecting changes and applying them all at once, useful for complex filtering scenarios or when filter changes are expensive.

4. **Flexible Section Types**: Supports both checkbox sections (multi-select) and range sections (min/max values), with different input modes for ranges.

5. **Customization**: Extensive customization options including chip colors, label formatters, and conditional visibility allow the component to adapt to different use cases.

6. **Search Functionality**: Main search filters sections, and section-level search filters options within sections (auto-enabled for sections with >8 options).

7. **Active Filters Management**: Active Filters Bar provides visual feedback and quick removal of individual filters via chips.

8. **Quick Filters & Presets**: Optional quick filter buttons and filter presets provide shortcuts for common filtering scenarios.

### Usage Contexts

This generic Filter Panel component is used in:

- **Projects Page**: Filtering projects by status, priority, type, team members, etc.
- **3D Viewer Filters Tab**: Filtering model elements by discipline, category, status, work package, etc.
- **BOM Panel**: Filtering bill of materials items
- **Other contexts**: Any feature requiring multi-select or range filtering

Each context configures the component with its specific filter sections and handles the emitted events to update the filtered data.

---

## Next Step: Generate User Stories

After completing this workflow extraction, generate user stories using the companion template.

### Output Location

**IMPORTANT:** This file and the user stories file are saved in the `workflow-extractions` folder:

```
apps/fabui-design/docs/
└── workflow-extractions/
    ├── FILTER_PANEL_WORKFLOW_EXTRACTION.md  ← This file
    ├── FILTER_PANEL_USER_STORIES.md         ← General user stories
    ├── PROJECTS_FILTER_PANEL_USER_STORIES.md  ← Context-specific (Projects)
    └── VIEWER_3D_FILTER_PANEL_USER_STORIES.md ← Context-specific (3D Viewer)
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
