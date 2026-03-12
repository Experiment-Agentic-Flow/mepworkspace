# Workflow Extraction Process Guide

**Purpose:** Standardized process for extracting implementation workflows into Gherkin scenarios for Gemini gem user story generation  
**Audience:** Product Managers, Developers, QA Engineers  
**Last Updated:** January 2026

---

## Table of Contents

1. [Overview](#overview)
2. [Process Flow](#process-flow)
3. [Pre-Extraction Checklist](#pre-extraction-checklist)
4. [Workflow Identification Techniques](#workflow-identification-techniques)
5. [Scenario Writing Guidelines](#scenario-writing-guidelines)
6. [Gemini Gem Handoff Format](#gemini-gem-handoff-format)
7. [Examples and Templates](#examples-and-templates)
8. [Quality Assurance](#quality-assurance)
9. [Troubleshooting](#troubleshooting)

**Related Guides:**

- [Gherkin Syntax Guide](./GHERKIN_SYNTAX_GUIDE.md) - Quick reference for Gherkin syntax and best practices

---

## Overview

The Workflow Extraction Process converts existing feature implementations into structured Gherkin-style scenarios that serve as input for the Gemini gem to generate user stories. This process bridges the gap between completed development work and product documentation.

### Key Concepts

- **Workflow Extraction:** Documenting what users can DO with a feature (not what it should do)
- **Gherkin Scenarios:** Structured format (GIVEN/WHEN/THEN) describing user interactions
- **Granular Detail:** Step-by-step UI interactions, not high-level flows
- **Gemini Gem Input:** These extractions feed into AI-powered user story generation

### When to Use This Process

- ✅ Feature implementation is complete and tested
- ✅ You need to document workflows for user story generation
- ✅ PM/Design wants to create PRD from prototype
- ✅ You're preparing documentation for a new feature release

---

## Process Flow

```mermaid
flowchart TD
    subgraph prep [Preparation Phase]
        A[Review Feature Implementation] --> B[Identify Components]
        B --> C[Map UI Elements]
        C --> D[Understand State Flow]
    end

    subgraph extract [Extraction Phase]
        D --> E[Group into Workflow Categories]
        E --> E1[Clean Up Code to Match UI]
        E1 --> E2[Verify Implementation Completeness]
        E2 --> F[Write Gherkin Scenarios]
        F --> G[Document Data Models]
        G --> H[Create Summary Table]
    end

    subgraph review [Review Phase]
        H --> I[Quality Checklist Review]
        I --> J{Meets Standards?}
        J -->|No| F
        J -->|Yes| K[Save to workflow-extractions folder]
    end

    subgraph stories [User Story Generation]
        K --> L[Group Related Scenarios]
        L --> M[Define Personas]
        M --> N[Write User Stories]
        N --> O[Add Acceptance Criteria]
        O --> P[Save User Stories Doc]
    end

    subgraph handoff [Handoff Phase]
        P --> Q[Deliver to Gemini Gem]
        Q --> R[PRD Generation]
    end
```

---

## Pre-Extraction Checklist

Before starting the extraction, ensure you have:

- [ ] **Running application (MANDATORY)**

  - Dev server running (`nx serve fabui-design`)
  - Feature accessible in browser
  - You have visually verified each UI element exists
  - **Do NOT rely solely on code - always verify in running app**

- [ ] **Access to the codebase**

  - Component files (`.component.ts`, `.component.html`)
  - Service files
  - Model/interface definitions
  - README or existing documentation

- [ ] **Understanding of the feature**

  - What problem does it solve?
  - Who are the primary users?
  - What are the main user goals?

- [ ] **Working implementation**

  - Feature is functional and tested
  - UI is stable (no major changes pending)
  - Edge cases are handled

- [ ] **Tool access**
  - Code editor/IDE
  - Browser DevTools (for UI inspection)
  - Template file: `docs/templates/WORKFLOW_EXTRACTION_TEMPLATE.md`

---

## Workflow Identification Techniques

### Technique 1: Component Analysis

**Start with the main component:**

1. **Read the component TypeScript file**

   - Look for `@Input()` and `@Output()` decorators
   - Identify event handlers (`onClick`, `onChange`, etc.)
   - Note state management (signals, observables)

2. **Read the component template**

   - Map UI elements to TypeScript methods
   - Identify user interaction points
   - Note conditional rendering (`@if`, `*ngIf`)

3. **Trace data flow**
   - Where does data come from? (services, inputs, state)
   - How does data change? (user actions, API calls)
   - Where does data go? (outputs, state updates, UI updates)

**Example:**

```typescript
// Component has these interactions:
@Input() items: BOMItem[] = [];
@Output() itemSelected = new EventEmitter<BOMItem>();
onItemClick(item: BOMItem) { ... }
onFilterChange(filter: string) { ... }

// Template shows:
<button (click)="onItemClick(item)">Select</button>
<input (input)="onFilterChange($event.target.value)">
```

**Workflows identified:**

- Select item (click button)
- Filter items (type in input)

### Technique 2: User Journey Mapping

**Think like a user:**

1. **Entry point:** How does the user access this feature?

   - Button click? Navigation? Page load?

2. **Primary actions:** What can the user do?

   - View data? Filter? Select? Export? Create?

3. **Secondary actions:** Supporting interactions?

   - Resize panels? Configure columns? Toggle settings?

4. **Exit points:** How does the user finish?
   - Close panel? Navigate away? Complete action?

**Example User Journey:**

```
1. User opens page → Feature loads
2. User clicks "BOM" button → Panel opens
3. User types in search → Grid filters
4. User selects items → Items highlighted
5. User clicks export → CSV downloads
6. User closes panel → Panel closes
```

**Workflows identified:**

- Open panel
- Search items
- Select items
- Export data
- Close panel

### Technique 3: UI Element Inventory

**Catalog all interactive elements:**

1. **Buttons**

   - What does each button do?
   - When is it enabled/disabled?
   - What happens after click?

2. **Inputs**

   - Text inputs, dropdowns, checkboxes
   - What triggers changes?
   - How does UI respond?

3. **Data displays**

   - Tables, grids, lists
   - What interactions are possible?
   - Sorting? Filtering? Selection?

4. **Modals/Dialogs**
   - When do they open?
   - What actions are available?
   - How do they close?

**Example Inventory:**

```
BOM Panel:
- Search input → Filters grid
- Category dropdown → Filters by category
- Status dropdown → Filters by status
- Group By dropdown → Groups items
- Columns button → Opens column chooser
- Export button → Downloads CSV
- Select All checkbox → Selects all items
- Row checkboxes → Select individual items
- Resize handle → Resizes panel width
```

### Technique 4: State Change Analysis

**Track how state affects UI:**

1. **Initial state:** What's shown on load?
2. **State changes:** What triggers updates?
3. **Visual feedback:** How does UI reflect changes?
4. **Persistence:** Is state saved/restored?

**Example State Flow:**

```
Initial: items = [], filters = {}, selection = []
User types search → filters.searchTerm = "HSS"
→ Grid filters items
→ Summary updates
User selects item → selection = [item1]
→ Row highlights
→ Viewer syncs (if enabled)
```

---

## Scenario Writing Guidelines

> **Quick Reference:** For detailed Gherkin syntax rules and examples, see the [Gherkin Syntax Guide](./GHERKIN_SYNTAX_GUIDE.md).

### Gherkin Structure

Every scenario follows this structure:

```gherkin
GIVEN [precondition/current state]
WHEN [specific user action]
THEN [expected outcome]
AND [additional outcomes]
```

### GIVEN Clause Rules

**Purpose:** Set up the context and preconditions

**Guidelines:**

- Describe the current state of the system
- Include necessary preconditions (data loaded, feature enabled, etc.)
- Be specific about what's visible/available
- Use multiple GIVEN clauses for complex preconditions

**Good Examples:**

```gherkin
GIVEN the BOM panel is open with items loaded
GIVEN I have selected 5 BOM items via checkboxes
GIVEN the BOM grid is grouped by Category
AND the "Pipe" group is expanded showing 10 items
```

**Bad Examples:**

```gherkin
GIVEN the system is ready  # Too vague
GIVEN I'm on the page  # Not specific enough
```

### WHEN Clause Rules

**Purpose:** Describe the specific user action

**Guidelines:**

- Be granular: specific UI element + specific action
- Use actual button labels, field names, dropdown options
- Include multiple WHEN clauses for multi-step actions
- Describe the exact interaction (click, type, select, drag)

**Good Examples:**

```gherkin
WHEN I click the "BOM" button in the toolbar
WHEN I type "HSS" into the search input field
WHEN I select "Pipe" from the Category dropdown
WHEN I drag the "Category" column header to the left of the "Part Number" column
```

**Bad Examples:**

```gherkin
WHEN I use the feature  # Too vague
WHEN I interact with the UI  # Not specific
WHEN the system filters  # This is an outcome, not an action
```

### THEN Clause Rules

**Purpose:** Describe the observable outcome

**Guidelines:**

- Focus on what the user SEES or EXPERIENCES
- Be specific about visual changes, data updates, state changes
- Use multiple THEN/AND clauses for multiple outcomes
- Describe immediate, observable results

**Good Examples:**

```gherkin
THEN the grid filters to show only items with category "Pipe"
AND the summary statistics update to reflect the filtered results
THEN the BOM panel opens on the right side of the screen
AND the panel displays a data grid with BOM items
```

**Bad Examples:**

```gherkin
THEN it works  # Not observable
THEN the system processes the request  # Too technical
THEN the user is happy  # Not measurable
```

### Granularity Standards

**Each scenario = ONE user action**

**Correct (Granular):**

```gherkin
# Scenario 3.1: Filter by Category
GIVEN the BOM panel is open with items loaded
WHEN I click the "Category" dropdown in the toolbar
THEN a dropdown menu displays with options: All Categories, Pipe, Fitting, Valve...

# Scenario 3.2: Apply Category Filter
GIVEN the Category dropdown is open
WHEN I select "Pipe"
THEN the grid filters to show only items with category "Pipe"
```

**Incorrect (Too High-Level):**

```gherkin
# Single scenario trying to cover multiple steps
GIVEN the BOM panel is open
WHEN I filter by category "Pipe"
THEN the grid shows filtered results
```

### Naming Conventions

**Format:** `X.Y Title`

- **X** = Workflow category number (1, 2, 3...)
- **Y** = Scenario sequence within category (1, 2, 3...)
- **Title** = Brief description of the action

**Examples:**

- `3.1 Filter by Category`
- `6.4 Select All Items`
- `7.2 Hide a Column`

---

## Gemini Gem Handoff Format

### Required Document Structure

The extraction document MUST include these sections:

#### 1. Header Metadata

```markdown
**Purpose:** Source document for user story generation via Gemini gem  
**Detail Level:** Granular (step-by-step UI interactions)  
**Format:** Gherkin-style scenarios  
**Source:** Derived from current implementation in [app/library path]
```

#### 2. Table of Contents

- Numbered list with anchor links
- Links to each workflow category section
- Format: `1. [Category Name](#anchor-link)`

#### 3. Workflow Categories

Each category:

- Numbered heading: `## X. CATEGORY NAME`
- Multiple scenarios: `### X.Y Scenario Title`
- Gherkin code blocks for each scenario

#### 4. Summary Table

```markdown
| #         | Workflow      | Scenarios       |
| --------- | ------------- | --------------- |
| 1         | Category Name | N               |
| ...       | ...           | ...             |
| **Total** |               | **X scenarios** |
```

#### 5. Data Model Reference

- Table of fields (Field | Type | Description)
- Enum value lists
- Related type definitions

### What NOT to Include

- ❌ User stories (those are generated by the gem)
- ❌ Personas (handled by the gem)
- ❌ Acceptance criteria (generated from scenarios)
- ❌ Implementation details (code snippets, technical notes)
- ❌ High-level flows (only granular scenarios)

### Output Folder Structure

**IMPORTANT:** All workflow extraction deliverables MUST be saved in the `workflow-extractions` folder:

```
apps/[app-name]/docs/
└── workflow-extractions/
    ├── README.md
    ├── [FEATURE]_WORKFLOW_EXTRACTION.md
    └── [FEATURE]_USER_STORIES.md
```

**Base Location:** `apps/[app-name]/docs/workflow-extractions/`

### File Naming

| Document Type       | Format                             | Example                      |
| ------------------- | ---------------------------------- | ---------------------------- |
| Workflow Extraction | `[FEATURE]_WORKFLOW_EXTRACTION.md` | `BOM_WORKFLOW_EXTRACTION.md` |
| User Stories        | `[FEATURE]_USER_STORIES.md`        | `BOM_USER_STORIES.md`        |

**Examples:**

- `workflow-extractions/BOM_WORKFLOW_EXTRACTION.md`
- `workflow-extractions/BOM_USER_STORIES.md`
- `workflow-extractions/ASSEMBLY_CREATION_WORKFLOW_EXTRACTION.md`
- `workflow-extractions/WORK_PACKAGE_MANAGEMENT_WORKFLOW_EXTRACTION.md`

---

## Examples and Templates

### Example: Simple Action Scenario

```gherkin
GIVEN the BOM panel is open with items loaded
WHEN I click the "Export" button in the toolbar
THEN a CSV file is generated containing the currently displayed BOM data
AND the file is downloaded to the user's device
AND the filename includes a date stamp (e.g., "bom-export-2026-01-19.csv")
```

### Example: Multi-Step Scenario

```gherkin
GIVEN the BOM panel is open with items loaded
WHEN I click the "Category" dropdown in the toolbar
THEN a dropdown menu displays with options: All Categories, Pipe, Fitting, Valve, Flange, Support
WHEN I select "Pipe"
THEN the grid filters to show only items with category "Pipe"
AND the summary statistics update to reflect the filtered results
```

### Example: Conditional Behavior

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

### Template Reference

Use the template file for consistent structure:

- `docs/templates/WORKFLOW_EXTRACTION_TEMPLATE.md`

---

## Step 5: Verify Implementation Completeness

**CRITICAL:** Before documenting a feature, you MUST verify it in the **RUNNING APPLICATION**, not just by reading code. Code can exist but not be visible in the actual UI.

### Step 5a: Run the Application (MANDATORY)

1. **Start the dev server**

   ```bash
   nx serve fabui-design
   ```

2. **Navigate to the feature being documented**

   - Open the feature in the browser
   - Visually confirm each UI element you plan to document actually appears

3. **Verify each UI element exists in the running app**
   - If a UI element exists in code but NOT in the running app, **do NOT document it**
   - Code may be hidden by CSS, conditional rendering, or feature flags
   - Only document what users can actually see and interact with

### Step 5b: Check Code Quality

1. **Look for placeholder implementations**

   - Check for `// TODO:` comments in event handlers
   - Check for `alert()` calls that are the only implementation
   - Verify handlers don't just log to console (`console.log()` only)
   - Ensure click handlers have actual business logic

2. **Verify feature completeness**
   - Click handlers should trigger real functionality (dialogs, API calls, state changes)
   - Not just show alerts or log messages
   - Features should be testable and observable

### What to Exclude

- ❌ **UI elements that exist in code but are NOT visible in the running app**
- ❌ UI elements with only `alert()` implementations
- ❌ Handlers with `// TODO: Implement` comments
- ❌ Placeholder features that don't actually work
- ❌ Buttons that exist in UI but have no real functionality
- ❌ Features hidden by CSS (`display: none`, `visibility: hidden`)

### What to Include

- ✅ **Only features visible and functional in the running application**
- ✅ UI elements that trigger real business logic
- ✅ Features that provide observable outcomes
- ✅ Complete workflows that users can actually use

### Examples

**Exclude (code exists but not visible in UI):**

```html
<!-- This may be in the template but hidden by CSS or conditional rendering -->
<div class="summary-bar">
  <span>{{ summary().totalItems }}</span>
</div>
```

**Exclude (placeholder implementation):**

```typescript
onCreateAssemblyRequested(items: BOMItem[]): void {
  console.log('Create assembly from items:', items);
  // TODO: Implement assembly creation dialog
  alert(`Create assembly from ${items.length} selected items`);
}
```

**Include (visible and functional):**

```typescript
exportToCSV(): void {
  const csv = this.generateCSV(this.filteredItems());
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `bom-export-${new Date().toISOString().split('T')[0]}.csv`;
  link.click();
}
```

---

## Quality Assurance

### Pre-Submission Checklist

Before handing off to the Gemini gem, verify:

#### Content Quality

- [ ] **Completeness:** All major user interactions are documented
- [ ] **Granularity:** Each scenario describes ONE specific action
- [ ] **Clarity:** GIVEN/WHEN/THEN clauses are unambiguous
- [ ] **Specificity:** UI elements are named specifically (button labels, field names)
- [ ] **Observability:** THEN clauses describe visible outcomes

#### Format Quality

- [ ] **Structure:** Document follows required structure (header, TOC, categories, summary, data models)
- [ ] **Code Blocks:** All scenarios wrapped in gherkin code blocks
- [ ] **Naming:** Scenario titles follow X.Y format
- [ ] **Links:** Table of contents links work correctly
- [ ] **Summary:** Table accurately reflects scenario counts

#### Data Model Quality

- [ ] **Completeness:** All relevant types/interfaces documented
- [ ] **Accuracy:** Field names match actual code
- [ ] **Enums:** All enum values listed with explanations
- [ ] **Relationships:** Related types are documented together

### Review Process

1. **Self-Review:** Complete the checklist above
2. **Peer Review:** Have a developer review for technical accuracy
3. **PM Review:** Have a PM review for completeness and clarity
4. **Final Check:** Verify all scenarios are testable and observable

---

## User Story Generation (Final Step - Step 8)

After completing and reviewing the workflow extraction, generate user stories.

### Step 1: Group Related Scenarios

Combine 1-7 related scenarios into a single user story:

- Scenarios that support the same user goal
- Scenarios that are sequential steps in a workflow
- Scenarios that cover variations of the same action

**Example:**

- Scenarios 6.1-6.7 (Select BOM Items) → US-12: Select BOM Items

### Step 2: Define Personas

Identify who performs each set of actions:

| Persona           | Description                | Typical Goals                                   |
| ----------------- | -------------------------- | ----------------------------------------------- |
| Project Manager   | Oversees project planning  | Review data, organize materials, export reports |
| VDC Designer      | Works with 3D models       | Verify BOM against models, spatial verification |
| Shop Floor Worker | Executes fabrication tasks | Track progress, view pick lists                 |
| Field Installer   | Installs at job site       | View installation data, report issues           |

### Step 3: Write User Stories

Use this format:

```markdown
### US-X: [Story Title]

**As a** [Persona]  
**I want to** [Action/Goal]  
**So that** [Benefit/Outcome]

**Acceptance Criteria:**

- [ ] [Criterion from GIVEN/WHEN/THEN]
- [ ] [Another criterion]

**Related Scenarios:** X.Y, X.Z
```

### Step 4: Extract Acceptance Criteria

Convert Gherkin scenarios to acceptance criteria:

**From Scenario:**

```gherkin
GIVEN the BOM panel is open with items loaded
WHEN I click the "Export" button
THEN a CSV file is downloaded
AND the filename includes a date stamp
```

**To Acceptance Criteria:**

- [ ] When I click the "Export" button, a CSV file is downloaded
- [ ] The filename includes a date stamp (e.g., "bom-export-2026-01-19.csv")

### Step 5: Categorize Stories

Group user stories by functional area:

1. **Viewing & Display** - Opening, viewing, displaying
2. **Search & Discovery** - Finding items
3. **Filtering & Organization** - Narrowing data
4. **Data Organization** - Grouping, sorting
5. **Selection & Actions** - Selecting for actions
6. **Customization** - Configuring UI
7. **Integration** - Cross-system sync
8. **Data Export** - Exporting data
9. **Workflow Actions** - Creating entities
10. **User Experience** - State, persistence

### Step 6: Assign Priority

- **High** - Core functionality for basic operation
- **Medium** - Enhances productivity
- **Low** - Nice-to-have improvements

### Step 7: Create Summary Table

```markdown
| #    | User Story     | Persona         | Priority | Scenarios |
| ---- | -------------- | --------------- | -------- | --------- |
| US-1 | View BOM Panel | Project Manager | High     | 1         |
| US-2 | Search Items   | Project Manager | High     | 2         |

...
| **Total** | | | | **47** |
```

### User Stories Document Structure

```markdown
# [Feature] User Stories

**Generated From:** `[FEATURE]_WORKFLOW_EXTRACTION.md`  
**Date:** [Date]  
**Total Scenarios:** [Count]  
**User Stories:** [Count]

---

## Table of Contents

[Categories with links]

---

## [Category 1]

### US-1: [Title]

[Story content]

---

## Summary

[Summary table]

---

## Personas

[Persona definitions]
```

### Output Location

Save user stories to: `apps/[app-name]/docs/workflow-extractions/[FEATURE]_USER_STORIES.md`

### Example

See: `apps/fabui-design/docs/workflow-extractions/BOM_USER_STORIES.md`

---

## Troubleshooting

### Problem: "I can't identify all the workflows"

**Solution:**

- Use browser DevTools to inspect UI elements
- Read component templates to see all interactive elements
- Check component TypeScript for all event handlers
- Review related services for data operations

### Problem: "Scenarios are too high-level"

**Solution:**

- Break down multi-step actions into separate scenarios
- Focus on ONE user action per scenario
- Add more GIVEN clauses to set up context
- Split complex workflows into smaller pieces

### Problem: "I don't know what to put in THEN clauses"

**Solution:**

- Think about what the user SEES change
- Consider visual feedback (highlighting, updates, animations)
- Note data changes (filtered results, updated counts)
- Include state changes (enabled/disabled buttons, open/closed panels)

### Problem: "Data models are unclear"

**Solution:**

- Read interface/type definitions in the codebase
- Check model files (`.models.ts`, `.interface.ts`)
- Review service methods to see what data structures are used
- Look at component inputs/outputs for type hints

### Problem: "I'm missing edge cases"

**Solution:**

- Test the feature manually and note all interactions
- Check for conditional rendering (`@if`, `*ngIf`)
- Look for error states, empty states, loading states
- Review disabled/enabled button logic

---

## Additional Resources

- **Gherkin Syntax Guide:** `apps/fabui-design/docs/guides/GHERKIN_SYNTAX_GUIDE.md` - Quick reference for Gherkin syntax
- **Cursor Rule:** `apps/fabui-design/.cursor/rules/workflow-extraction.mdc`
- **Cursor Instructions:** `apps/fabui-design/.cursor/rules/workflow-extraction-instructions.mdc`
- **Template:** `docs/templates/WORKFLOW_EXTRACTION_TEMPLATE.md`
- **Example:** `apps/fabui-design/docs/workflow-extractions/BOM_WORKFLOW_EXTRACTION.md`

---

## Process Integration

### With PRD Creation

This workflow extraction process feeds into the PRD creation workflow:

```
Prototype → Implementation → Workflow Extraction → Gemini Gem → User Stories → PRD
```

### With Development

Workflow extractions can also inform:

- Test case creation
- User documentation
- Training materials
- Feature demos

---

**Last Updated:** January 2026  
**Maintained By:** Development Team  
**Questions?** Contact the team lead or refer to the Cursor rule for AI assistance
