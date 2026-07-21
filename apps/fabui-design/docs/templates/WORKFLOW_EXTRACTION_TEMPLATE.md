# [FEATURE NAME] Feature Workflow Extraction

**Purpose:** Source document for user story generation via Gemini gem  
**Detail Level:** Granular (step-by-step UI interactions)  
**Format:** Gherkin-style scenarios  
**Source:** Derived from current implementation in `[app/library path]`

---

## Table of Contents

<!-- Update this list as you add workflow categories -->

1. [Category Name 1](#1-category-name-1)
2. [Category Name 2](#2-category-name-2)
3. [Category Name 3](#3-category-name-3)
<!-- Add more categories as needed -->

---

## 1. CATEGORY NAME 1

### Flow Diagram

```mermaid
flowchart LR
    StateA["State A"] -->|"User action"| StateB["State B"]
    StateB -->|"Another action"| StateC["State C"]
```

### 1.1 First Scenario Title

```gherkin
GIVEN [precondition/current state]
WHEN [specific user action]
THEN [expected outcome]
AND [additional outcomes if applicable]
```

### 1.2 Second Scenario Title

```gherkin
GIVEN [precondition/current state]
WHEN [specific user action]
THEN [expected outcome]
```

<!-- Add more scenarios as needed -->

---

## 2. CATEGORY NAME 2

### Flow Diagram

```mermaid
flowchart LR
    StateA["State A"] -->|"User action"| StateB["State B"]
```

### 2.1 First Scenario Title

```gherkin
GIVEN [precondition/current state]
WHEN [specific user action]
THEN [expected outcome]
```

### 2.2 Second Scenario Title

```gherkin
GIVEN [precondition/current state]
WHEN [specific user action]
THEN [expected outcome]
```

<!-- Add more scenarios as needed -->

---

## 3. CATEGORY NAME 3

### Flow Diagram

```mermaid
flowchart LR
    StateA["State A"] -->|"User action"| StateB["State B"]
```

### 3.1 First Scenario Title

```gherkin
GIVEN [precondition/current state]
WHEN [specific user action]
THEN [expected outcome]
```

<!-- Add more scenarios as needed -->

---

## Summary

| #         | Workflow        | Scenarios                   |
| --------- | --------------- | --------------------------- |
| 1         | Category Name 1 | [count]                     |
| 2         | Category Name 2 | [count]                     |
| 3         | Category Name 3 | [count]                     |
| **Total** |                 | **[total count] scenarios** |

---

## Workflow Overview

```mermaid
flowchart TD
    subgraph cat1 ["Category Name 1"]
        A1["Key State A"] -->|"action"| A2["Key State B"]
    end
    subgraph cat2 ["Category Name 2"]
        B1["Key State C"] -->|"action"| B2["Key State D"]
    end
    cat1 --> cat2
```

---

## Scenario Coverage

| State Category   | Covered        | Missing | Notes                                  |
| ---------------- | -------------- | ------- | -------------------------------------- |
| Happy path       | Yes/No/Partial | -       |                                        |
| Loading states   |                |         |                                        |
| Empty states     |                |         |                                        |
| Error states     |                |         |                                        |
| Validation       |                |         |                                        |
| Permissions/auth |                |         |                                        |
| Offline/degraded |                |         |                                        |
| Mobile behavior  |                |         |                                        |
| Dark mode        | N/A            | -       | Handled by design system               |
| Accessibility    |                |         |                                        |
| Edge cases       |                |         | e.g., large datasets, concurrent users |

**Coverage Score:** X/11 categories covered

---

## Data Model Reference

### [PrimaryModelName] Fields

| Field          | Type     | Description                               |
| -------------- | -------- | ----------------------------------------- |
| `fieldName`    | string   | Description of what this field represents |
| `anotherField` | number   | Description of what this field represents |
| `enumField`    | EnumType | Description of what this field represents |

### [EnumType] Values

- `value1` - Description of what this value means
- `value2` - Description of what this value means
- `value3` - Description of what this value means

### [RelatedModelName] Fields

| Field          | Type   | Description                               |
| -------------- | ------ | ----------------------------------------- |
| `relatedField` | string | Description of what this field represents |

---

## Notes

<!-- Optional: Add any additional context, edge cases, or special considerations -->

---

## Next Step: Generate User Stories

After completing this workflow extraction, generate user stories using the companion template.

### Output Location

**IMPORTANT:** Save this file and the user stories file in the `workflow-extractions` folder:

```
apps/[app-name]/docs/
└── workflow-extractions/
    ├── [FEATURE]_WORKFLOW_EXTRACTION.md  ← This file
    └── [FEATURE]_USER_STORIES.md         ← User stories file
```

**Workflow extraction file:** `docs/workflow-extractions/[FEATURE]_WORKFLOW_EXTRACTION.md`
**User stories file:** `docs/workflow-extractions/[FEATURE]_USER_STORIES.md`

### Process

1. Group related scenarios into user stories (1-7 scenarios per story)
2. Identify personas (Project Manager, VDC Designer, etc.)
3. Write stories in "As a / I want to / So that" format
4. Extract acceptance criteria from GIVEN/WHEN/THEN
5. Assign priority (High/Medium/Low)
6. Create summary table

**See:** `docs/guides/WORKFLOW_EXTRACTION_PROCESS.md` for detailed instructions

---

## Instructions for Using This Template

1. **Replace placeholders:**
   - `[FEATURE NAME]` - Name of the feature being documented
   - `[app/library path]` - Path to the implementation (e.g., `fabui-design/sandbox/feature`)
   - `[Category Name X]` - Descriptive names for workflow categories
   - `[count]` - Number of scenarios in each category
   - `[total count]` - Total number of scenarios

2. **Add workflow categories:**
   - Identify logical groupings of user interactions
   - Common categories: View, Search, Filter, Select, Create, Export, Configure, etc.
   - Number categories sequentially (1, 2, 3...)

3. **Write scenarios:**
   - Each scenario = ONE user action
   - Use granular detail (specific UI elements, exact actions)
   - Follow GIVEN/WHEN/THEN structure
   - Wrap each scenario in gherkin code blocks

4. **Document data models:**
   - Extract relevant interfaces/types from code
   - List all fields with types and descriptions
   - Document enum values with explanations
   - Include related types that appear in workflows

5. **Update summary table:**
   - Count scenarios per category
   - Calculate total
   - Ensure accuracy

6. **Review quality:**
   - Check granularity (one action per scenario)
   - Verify specificity (named UI elements)
   - Ensure observability (visible outcomes)
   - Validate completeness (all major interactions)

---

## Scenario Writing Tips

### GIVEN Clause

- Describe current state and preconditions
- Be specific about what's loaded/visible/available
- Use multiple GIVEN clauses for complex setups

### WHEN Clause

- Describe the exact user action
- Name specific UI elements (button labels, field names)
- Include the type of interaction (click, type, select, drag)

### THEN Clause

- Describe observable outcomes
- Focus on what the user SEES or EXPERIENCES
- Include visual changes, data updates, state changes

### Example Pattern

```gherkin
GIVEN the [feature] is open with [data] loaded
WHEN I click the "[Button Label]" button
THEN [specific outcome occurs]
AND [additional observable change]
```

---

## Common Workflow Categories Reference

When identifying workflows, consider these common patterns:

1. **View/Display** - Opening panels, viewing data, displaying information
2. **Search** - Text search, filtering by criteria
3. **Filter** - Dropdown filters, multi-select filters, clear filters
4. **Group** - Grouping data, expand/collapse groups
5. **Sort** - Column sorting, multi-column sorting
6. **Select** - Single select, multi-select, select all, group selection
7. **Column Configuration** - Show/hide columns, reorder, resize
8. **Synchronization** - Cross-component sync, bidirectional updates
9. **Panel Operations** - Resize, detach, close, minimize
10. **Export** - Export data in various formats
11. **Create** - Create new entities from selections
12. **State Persistence** - Save/restore state, localStorage
13. **Navigation** - Routing, page transitions
14. **Validation** - Form validation, error handling

---

**Template Version:** 1.0  
**Last Updated:** January 2026  
**Reference:** See `docs/guides/WORKFLOW_EXTRACTION_PROCESS.md` for detailed guidance
