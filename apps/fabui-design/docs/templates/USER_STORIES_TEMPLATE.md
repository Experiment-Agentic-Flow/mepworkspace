# [FEATURE NAME] User Stories

**Generated From:** `workflow-extractions/[FEATURE]_WORKFLOW_EXTRACTION.md`  
**Date:** [Date]  
**Total Scenarios:** [Count]  
**User Stories:** [Count]

> **Output Location:** Save this file to `apps/[app-name]/docs/workflow-extractions/[FEATURE]_USER_STORIES.md`

---

## Table of Contents

<!-- Update this list as you add categories -->

1. [Category 1](#category-1)
2. [Category 2](#category-2)
3. [Category 3](#category-3)
<!-- Add more categories as needed -->

---

## Category 1

### US-1: [Story Title]

**As a** [Persona]  
**I want to** [Action/Goal]  
**So that** [Benefit/Outcome]

**Acceptance Criteria:**

- [ ] [Criterion derived from scenario GIVEN/WHEN/THEN]
- [ ] [Another criterion]
- [ ] [Another criterion]

**Related Scenarios:** [X.Y, X.Z]

---

### US-2: [Story Title]

**As a** [Persona]  
**I want to** [Action/Goal]  
**So that** [Benefit/Outcome]

**Acceptance Criteria:**

- [ ] [Criterion]
- [ ] [Criterion]

**Related Scenarios:** [X.Y]

---

## Category 2

### US-3: [Story Title]

**As a** [Persona]  
**I want to** [Action/Goal]  
**So that** [Benefit/Outcome]

**Acceptance Criteria:**

- [ ] [Criterion]
- [ ] [Criterion]

**Related Scenarios:** [X.Y, X.Z]

---

## Category 3

### US-4: [Story Title]

**As a** [Persona]  
**I want to** [Action/Goal]  
**So that** [Benefit/Outcome]

**Acceptance Criteria:**

- [ ] [Criterion]
- [ ] [Criterion]

**Related Scenarios:** [X.Y]

---

## Summary

| #         | User Story | Persona   | Priority          | Scenarios   |
| --------- | ---------- | --------- | ----------------- | ----------- |
| US-1      | [Title]    | [Persona] | [High/Medium/Low] | [count]     |
| US-2      | [Title]    | [Persona] | [Priority]        | [count]     |
| US-3      | [Title]    | [Persona] | [Priority]        | [count]     |
| US-4      | [Title]    | [Persona] | [Priority]        | [count]     |
| **Total** |            |           |                   | **[total]** |

---

## Personas

### [Persona 1 Name]

- **Role:** [Job title or role description]
- **Primary Goals:** [What they're trying to accomplish]
- **Key Features:** [Which features they use most]

### [Persona 2 Name]

- **Role:** [Job title or role description]
- **Primary Goals:** [What they're trying to accomplish]
- **Key Features:** [Which features they use most]

---

## Priority Guidelines

- **High:** Core functionality required for basic operation of the feature
- **Medium:** Enhances productivity and workflow efficiency
- **Low:** Nice-to-have features that improve user experience

---

## Instructions for Using This Template

### 1. Replace Placeholders

- `[FEATURE NAME]` - Name of the feature (e.g., "BOM Feature")
- `[FEATURE]` - Short feature identifier for filenames (e.g., "BOM")
- `[Date]` - Generation date
- `[Count]` - Scenario and story counts
- `[Persona]` - User persona (Project Manager, VDC Designer, etc.)
- `[Category X]` - Functional category names

### 2. Group Scenarios into Stories

- Combine 1-7 related scenarios per user story
- Scenarios supporting the same user goal go together
- Sequential workflow steps can be one story
- Variations of the same action can be one story

**Example grouping:**

- Scenarios 3.1-3.6 (Filter BOM Items) could become:
  - US-5: Filter by Category (scenario 3.1)
  - US-6: Filter by Status (scenario 3.2)
  - US-7: Filter by Work Package/Assembly (scenarios 3.3, 3.4)
  - US-8: Apply Multiple Filters (scenario 3.5)
  - US-9: Clear All Filters (scenario 3.6)

### 3. Write Clear User Stories

**As a** - Identify the persona performing the action
**I want to** - Describe the specific action or capability
**So that** - Explain the business value or benefit

**Good Example:**

```
As a Project Manager
I want to filter BOM items by category
So that I can focus on specific material types when reviewing the project
```

**Bad Example:**

```
As a user
I want to filter stuff
So that it's filtered
```

### 4. Extract Acceptance Criteria

Convert Gherkin scenarios to testable criteria:

**From Scenario:**

```gherkin
GIVEN the BOM panel is open with items loaded
WHEN I click the "Category" dropdown
THEN a dropdown menu displays with options: All Categories, Pipe, Fitting...
WHEN I select "Pipe"
THEN the grid filters to show only items with category "Pipe"
```

**To Acceptance Criteria:**

- [ ] Category dropdown displays options: All Categories, Pipe, Fitting, Valve, etc.
- [ ] When I select a category, the grid filters to show only items of that category
- [ ] Summary statistics update to reflect filtered results

### 5. Assign Priorities

Consider:

- **High:** Without this, the feature doesn't work
- **Medium:** Significantly improves usability or efficiency
- **Low:** Nice enhancement but not critical

### 6. Create Summary Table

- List all stories with persona and priority
- Calculate total scenario count covered
- Ensure all scenarios from extraction are accounted for

### 7. Define Personas

Common personas for fabrication management:

- **Project Manager** - Oversees planning, reviews data, manages workflows
- **VDC Designer** - Works with 3D models, coordinates design
- **Shop Floor Worker** - Executes tasks, tracks progress
- **Field Installer** - Installs at job site, reports issues
- **QA Inspector** - Verifies quality, approves work

---

## Common Categories Reference

| Category                 | Description                                          |
| ------------------------ | ---------------------------------------------------- |
| Viewing & Display        | Opening panels, viewing data, displaying information |
| Search & Discovery       | Finding specific items by criteria                   |
| Filtering & Organization | Narrowing down data with filters                     |
| Data Organization        | Grouping, sorting, arranging data                    |
| Selection & Actions      | Selecting items for bulk operations                  |
| Customization            | Configuring UI, columns, preferences                 |
| Integration              | Cross-system synchronization                         |
| Data Export              | Exporting data to files                              |
| Workflow Actions         | Creating entities, triggering processes              |
| User Experience          | UI state, persistence, preferences                   |

---

**Template Version:** 1.0  
**Last Updated:** January 2026  
**Reference:** See `docs/guides/WORKFLOW_EXTRACTION_PROCESS.md` for detailed guidance
