# Gherkin Syntax Guide

**Purpose:** Quick reference for writing Gherkin scenarios in workflow extraction documents  
**Audience:** Developers, QA Engineers, Product Managers  
**Last Updated:** January 2026

---

## What is Gherkin?

Gherkin is a business-readable domain-specific language (DSL) that uses a structured format to describe software behavior. In our workflow extraction process, we use Gherkin to document **what users can DO** with a feature, not what it should do.

**Key Principle:** Gherkin scenarios describe **observable, testable user interactions** with the UI.

---

## Basic Syntax

### Structure

Every scenario follows this structure:

```gherkin
GIVEN [precondition/current state]
WHEN [specific user action]
THEN [expected outcome]
AND [additional outcomes]
```

### Keywords

| Keyword | Purpose                        | Usage                                         |
| ------- | ------------------------------ | --------------------------------------------- |
| `GIVEN` | Sets up preconditions/context  | Describes the current state before the action |
| `WHEN`  | Describes the user action      | The specific interaction the user performs    |
| `THEN`  | Describes the expected outcome | What the user sees or experiences             |
| `AND`   | Adds additional clauses        | Can follow GIVEN, WHEN, or THEN               |

---

## GIVEN Clause

**Purpose:** Set up the context and preconditions

### Rules

- Describe the **current state** of the system
- Include necessary preconditions (data loaded, feature enabled, etc.)
- Be **specific** about what's visible/available
- Use multiple GIVEN clauses for complex preconditions
- Use `AND` to add additional preconditions

### Good Examples

```gherkin
GIVEN the BOM panel is open with items loaded
GIVEN I have selected 5 BOM items via checkboxes
GIVEN the BOM grid is grouped by Category
AND the "Pipe" group is expanded showing 10 items
```

### Bad Examples

```gherkin
GIVEN the system is ready  # Too vague
GIVEN I'm on the page  # Not specific enough
GIVEN the feature works  # Not a state, not observable
```

---

## WHEN Clause

**Purpose:** Describe the specific user action

### Rules

- Be **granular**: specific UI element + specific action
- Use **actual button labels**, field names, dropdown options
- Include multiple WHEN clauses for multi-step actions
- Describe the **exact interaction** (click, type, select, drag)
- Focus on **what the user does**, not what the system does

### Good Examples

```gherkin
WHEN I click the "BOM" button in the toolbar
WHEN I type "HSS" into the search input field
WHEN I select "Pipe" from the Category dropdown
WHEN I drag the "Category" column header to the left of the "Part Number" column
WHEN I click the close button (X) on the "Category: Pipe" filter chip
```

### Bad Examples

```gherkin
WHEN I use the feature  # Too vague
WHEN I interact with the UI  # Not specific
WHEN the system filters  # This is an outcome, not an action
WHEN I filter by category  # Missing specific UI element
```

---

## THEN Clause

**Purpose:** Describe the observable outcome

### Rules

- Focus on what the user **SEES** or **EXPERIENCES**
- Be specific about **visual changes**, data updates, state changes
- Use multiple THEN/AND clauses for multiple outcomes
- Describe **immediate, observable results**
- Avoid technical implementation details

### Good Examples

```gherkin
THEN the grid filters to show only items with category "Pipe"
AND the summary bar updates to reflect the filtered results
THEN the BOM panel opens on the right side of the screen
AND the panel displays a data grid with BOM items
THEN a filter chip appears in the active filters bar showing "Category: Pipe"
AND the chip has a close button (X icon)
```

### Bad Examples

```gherkin
THEN it works  # Not observable
THEN the system processes the request  # Too technical
THEN the user is happy  # Not measurable
THEN the filter is applied  # Not specific about what user sees
```

---

## Granularity Standards

### Rule: Each Scenario = ONE User Action

**Correct (Granular):**

```gherkin
# Scenario 3.1: Open Category Filter Dropdown
GIVEN the BOM panel is open with items loaded
WHEN I click the "Category" dropdown in the toolbar
THEN a dropdown menu displays with options: All Categories, Pipe, Fitting, Valve...

# Scenario 3.2: Apply Category Filter
GIVEN the Category dropdown is open
WHEN I select "Pipe"
THEN the grid filters to show only items with category "Pipe"
AND the summary bar updates to reflect the filtered results
```

**Incorrect (Too High-Level):**

```gherkin
# Single scenario trying to cover multiple steps
GIVEN the BOM panel is open
WHEN I filter by category "Pipe"
THEN the grid shows filtered results
```

---

## Naming Conventions

### Scenario Titles

**Format:** `X.Y Title`

- **X** = Workflow category number (1, 2, 3...)
- **Y** = Scenario sequence within category (1, 2, 3...)
- **Title** = Brief description of the action

**Examples:**

- `3.1 Filter by Category`
- `6.4 Select All Items`
- `7.2 Hide a Column`

### Code Block Format

Always wrap scenarios in gherkin code blocks:

````markdown
```gherkin
GIVEN [precondition]
WHEN [action]
THEN [outcome]
```
````

---

## Common Patterns

### Pattern 1: Simple Action

```gherkin
GIVEN the [feature] is open with [data] loaded
WHEN I click the "[Button Label]" button
THEN [specific outcome occurs]
AND [additional observable change]
```

### Pattern 2: Form Input

```gherkin
GIVEN the [feature] is open
WHEN I type "[value]" into the "[Field Name]" input field
THEN the grid filters to show only items matching "[value]"
AND the summary bar updates
AND a filter chip appears showing "Search: [value]"
```

### Pattern 3: Dropdown Selection

```gherkin
GIVEN the [feature] is open with items loaded
WHEN I click the "[Dropdown Name]" dropdown
THEN a dropdown menu displays with options: [list options]
WHEN I select "[Option Value]"
THEN the grid filters to show only items with [criteria]
AND a filter chip appears showing "[Dropdown Name]: [Option Value]"
```

### Pattern 4: Multi-Step Action

```gherkin
GIVEN [initial state]
WHEN I [action 1]
AND I [action 2]
AND I [action 3]
THEN [final outcome]
```

### Pattern 5: Conditional Behavior

```gherkin
GIVEN the [feature] is open
AND [condition A] is enabled
WHEN I [action]
THEN [outcome A]
AND [additional outcome]

GIVEN the [feature] is open
AND [condition A] is disabled
WHEN I [action]
THEN [outcome B] does NOT occur
```

### Pattern 6: Filter Chip Removal

```gherkin
GIVEN the BOM panel is open with items loaded
AND multiple filters are active (Category: Pipe, Status: Approved)
WHEN I click the close button (X) on the "Category: Pipe" filter chip
THEN the Category filter is removed
AND the grid updates to show items matching remaining filters (Status: Approved)
AND the "Category: Pipe" chip disappears from the active filters bar
```

---

## Best Practices

### ✅ DO

- **Be specific** about UI elements (use actual button labels, field names)
- **Focus on observable outcomes** (what the user sees)
- **One action per scenario** (granularity)
- **Use actual values** from the UI (e.g., "Pipe" not "a category")
- **Describe visual feedback** (chips, badges, highlights, updates)
- **Include state changes** (enabled/disabled, open/closed, selected/unselected)

### ❌ DON'T

- **Don't be vague** ("it works", "the system processes")
- **Don't describe implementation** (how the code works)
- **Don't combine multiple actions** into one scenario
- **Don't use placeholder values** ("some value", "a category")
- **Don't describe feelings** ("user is happy", "user is satisfied")
- **Don't skip observable outcomes** (what the user sees)

---

## Common Mistakes

### Mistake 1: Vague Actions

**Bad:**

```gherkin
WHEN I filter the items
```

**Good:**

```gherkin
WHEN I click the close button (X) on the "Category: Pipe" filter chip
```

### Mistake 2: Missing Observable Outcomes

**Bad:**

```gherkin
THEN the filter is applied
```

**Good:**

```gherkin
THEN the grid filters to show only items with category "Pipe"
AND a filter chip appears in the active filters bar showing "Category: Pipe"
AND the summary bar updates to reflect the filtered results
```

### Mistake 3: Too Many Actions in One Scenario

**Bad:**

```gherkin
GIVEN the BOM panel is open
WHEN I filter by category "Pipe" and status "Approved" and search for "HSS"
THEN the grid shows filtered results
```

**Good:**

```gherkin
# Scenario 3.1: Apply Category Filter
GIVEN the BOM panel is open with items loaded
WHEN I apply Category filter "Pipe" via the Filter Panel
THEN the grid filters to show only items with category "Pipe"
AND a filter chip appears showing "Category: Pipe"

# Scenario 3.2: Apply Status Filter
GIVEN the BOM panel is open
AND Category filter "Pipe" is already applied
WHEN I apply Status filter "Approved" via the Filter Panel
THEN the grid filters to show only items matching both criteria
AND a filter chip appears showing "Status: Approved"
```

---

## Examples from BOM Feature

### Example 1: Simple Action

```gherkin
GIVEN the BOM panel is open with items loaded
WHEN I click the "Export" button in the toolbar
THEN a CSV file is generated containing the currently displayed BOM data
AND the file is downloaded to the user's device
AND the filename includes a date stamp (e.g., "bom-export-2026-01-19.csv")
```

### Example 2: Filter Chip Interaction

```gherkin
GIVEN the BOM panel is open with items loaded
AND multiple filters are active (Category: Pipe, Status: Approved)
WHEN I click the close button (X) on the "Category: Pipe" filter chip
THEN the Category filter is removed
AND the grid updates to show items matching remaining filters (Status: Approved)
AND the summary bar updates to reflect the filtered results
AND the "Category: Pipe" chip disappears from the active filters bar
```

### Example 3: Conditional Behavior

```gherkin
GIVEN the BOM panel is open with items loaded
AND the "Link to 3D" toggle is enabled (ON)
AND items have associated Revit Element IDs
WHEN I select one or more items in the BOM grid
THEN the corresponding elements are highlighted in the 3D Viewer
AND the Viewer selection count badge updates

GIVEN the BOM panel is open
AND the "Link to 3D" toggle is disabled (OFF)
WHEN I select items in the BOM grid
THEN the corresponding elements are NOT highlighted in the 3D Viewer
```

---

## Quick Reference Checklist

Before finalizing a scenario, verify:

- [ ] **GIVEN** describes specific, observable state
- [ ] **WHEN** describes one specific user action with actual UI element names
- [ ] **THEN** describes observable outcomes (what user sees)
- [ ] Scenario covers **ONE action** only
- [ ] Uses **actual values** from the UI (not placeholders)
- [ ] Describes **visual feedback** (chips, badges, highlights)
- [ ] Wrapped in `gherkin` code block
- [ ] Follows `X.Y Title` naming convention

---

## Additional Resources

- **Process Guide:** `apps/fabui-design/docs/guides/WORKFLOW_EXTRACTION_PROCESS.md`
- **Example Extraction:** `apps/fabui-design/docs/workflow-extractions/BOM_WORKFLOW_EXTRACTION.md`
- **Template:** `apps/fabui-design/docs/templates/WORKFLOW_EXTRACTION_TEMPLATE.md`
- **Cursor Rule:** `apps/fabui-design/.cursor/rules/workflow-extraction.mdc`

---

**Last Updated:** January 2026  
**Maintained By:** Development Team
