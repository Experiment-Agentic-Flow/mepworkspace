# [FEATURE NAME] User Stories

**Generated From:** `workflow-extractions/[FEATURE]_WORKFLOW_EXTRACTION.md`
**Date:** [Date]
**Total Scenarios:** [Count]
**User Stories:** [Count]

> **Output Location:** Save this file to `apps/[app-name]/docs/workflow-extractions/[FEATURE]_USER_STORIES.md`

---

<!-- FRD metadata section — include when an FRD is the source. Remove this block when no FRD is used. -->

## FRD Context

**Feature:** [Feature name from FRD section 1a]
**FRD:** `docs/frds/[FEATURE]_FRD.md`
**Problem:** [1-2 sentence summary from FRD section 1b]

**Goals:**

- [Goal 1 from section 1c]
- [Goal 2]
- [Goal 3]

**Success Metrics:**

- [Metric 1 from section 1d]
- [Metric 2]
- [Metric 3]

**Out of Scope:**

- [Item 1 from section 1e]
- [Item 2]

---

## Table of Contents

<!-- Epics ordered by implementation dependency (Foundation → Core → Enhanced → Display → Sync). -->
<!-- Use layer labels matching the actual feature's scope. Not every feature needs all five layers. -->

### Foundation — [Jira Epic Key]: [Epic Name]

1. [US-1: [Story Title]](#us-1-story-title)
2. [US-2: [Story Title]](#us-2-story-title)

### Core — [Epic Name]

3. [US-3: [Story Title]](#us-3-story-title)
4. [US-4: [Story Title]](#us-4-story-title)

### Enhanced — [Epic Name]

5. [US-5: [Story Title]](#us-5-story-title)

<!-- Add more layers as needed: Display, Sync, etc. -->

---

## Foundation — [Jira Epic Key]: [Epic Name]

> [Epic description — scoped to the Foundation layer: core entity creation flow]
> **Goals supported:** [From FRD section 3d]
> **Related use cases:** [From FRD section 3d]
> **Jira Epic:** [FAB-XXX | `New`]

### US-1: [Story Title]

**Epic:** [Epic Name]
**Priority:** [High/Medium/Low]
**Estimated Effort:** [S/M/L/XL]
**Requirements:** [REQ-XX, REQ-YY from FRD section 3a]
**Video Reference:** `[recording filename]` [start] - [end]
**Jira Ref:** [`New` | `Exists: FAB-XXX (status)` | `Partial: FAB-XXX (status)`]
**Jira Status:** `Draft`

**As a** [Persona]
**I want to** [Action/Goal]
**So that** [Benefit/Outcome]

**Functional Summary:**
[2-4 sentences describing the user-facing behavior]

**Acceptance Criteria:**

- [ ] [Criterion derived from scenario GIVEN/WHEN/THEN]
- [ ] [Another criterion]
- [ ] [Another criterion]

**Constraints:** [Any technical or design constraints]
**Dependencies:** [Other stories or systems this depends on]
**DoR:** [Definition of Ready checklist]
**DoD:** [Definition of Done checklist]
**Out of Scope:** [Explicitly excluded from this story]
**Related Scenarios:** [X.Y, X.Z from workflow extraction]

---

### US-2: [Story Title]

**Epic:** [Epic Name]
**Priority:** [High/Medium/Low]
**Estimated Effort:** [S/M/L/XL]
**Requirements:** [REQ-XX]
**Video Reference:** `[recording filename]` [start] - [end]
**Jira Ref:** [`New` | `Exists: FAB-XXX (status)` | `Partial: FAB-XXX (status)`]
**Jira Status:** `Draft`

**As a** [Persona]
**I want to** [Action/Goal]
**So that** [Benefit/Outcome]

**Functional Summary:**
[2-4 sentences]

**Acceptance Criteria:**

- [ ] [Criterion]
- [ ] [Criterion]

**Related Scenarios:** [X.Y]

---

## Core — [Epic Name]

> [Epic description — scoped to viewing, listing, searching, editing, deleting]
> **Goals supported:** [From FRD]
> **Related use cases:** [From FRD]
> **Jira Epic:** [FAB-XXX | `New`]

### US-3: [Story Title]

**Epic:** [Epic Name]
**Priority:** [High/Medium/Low]
**Estimated Effort:** [S/M/L/XL]
**Requirements:** [REQ-XX, REQ-YY]
**Video Reference:** `[recording filename]` [start] - [end]
**Jira Ref:** [`New` | `Exists: FAB-XXX (status)` | `Partial: FAB-XXX (status)`]
**Jira Status:** `Draft`

**As a** [Persona]
**I want to** [Action/Goal]
**So that** [Benefit/Outcome]

**Functional Summary:**
[2-4 sentences]

**Acceptance Criteria:**

- [ ] [Criterion]
- [ ] [Criterion]

**Related Scenarios:** [X.Y, X.Z]

---

## Enhanced — [Epic Name]

> [Epic description — scoped to advanced interaction mechanics]
> **Goals supported:** [From FRD]
> **Related use cases:** [From FRD]
> **Jira Epic:** [FAB-XXX | `New`]

### US-4: [Story Title]

**Epic:** [Epic Name]
**Priority:** [High/Medium/Low]
**Estimated Effort:** [S/M/L/XL]
**Requirements:** [REQ-XX]
**Video Reference:** `[recording filename]` [start] - [end]
**Jira Ref:** [`New` | `Exists: FAB-XXX (status)` | `Partial: FAB-XXX (status)`]
**Jira Status:** `Draft`

**As a** [Persona]
**I want to** [Action/Goal]
**So that** [Benefit/Outcome]

**Functional Summary:**
[2-4 sentences]

**Acceptance Criteria:**

- [ ] [Criterion]
- [ ] [Criterion]

**Related Scenarios:** [X.Y]

---

## [Layer] — [Epic Name]

> [Description — add more layers as needed: Display, Sync, etc.]
> **Goals supported:** [Which FRD goals this supports, if any]
> **Related use cases:** [From FRD or extraction]
> **Jira Epic:** [FAB-XXX | `New`]

### US-5: [Story Title]

**Epic:** [Epic Name] [Proposed]
**Priority:** [High/Medium/Low]
**Estimated Effort:** [S/M/L/XL]
**Requirements:** [REQ-XX if applicable, or "N/A — proposed epic"]
**Video Reference:** `[recording filename]` [start] - [end]
**Jira Ref:** `New`
**Jira Status:** `Draft`

**As a** [Persona]
**I want to** [Action/Goal]
**So that** [Benefit/Outcome]

**Functional Summary:**
[2-4 sentences]

**Acceptance Criteria:**

- [ ] [Criterion]
- [ ] [Criterion]

**Related Scenarios:** [X.Y]

---

## Summary

| #         | User Story | Epic                   | Persona   | Priority          | Requirements    | Scenarios   | Jira Ref      | Jira Status |
| --------- | ---------- | ---------------------- | --------- | ----------------- | --------------- | ----------- | ------------- | ----------- |
| US-1      | [Title]    | [Epic Name]            | [Persona] | [High/Medium/Low] | [REQ-XX]        | [count]     | [New/FAB-XXX] | Draft       |
| US-2      | [Title]    | [Epic Name]            | [Persona] | [Priority]        | [REQ-XX]        | [count]     | [New/FAB-XXX] | Draft       |
| US-3      | [Title]    | [Epic Name]            | [Persona] | [Priority]        | [REQ-XX]        | [count]     | [New/FAB-XXX] | Draft       |
| US-4      | [Title]    | [Epic Name]            | [Persona] | [Priority]        | [REQ-XX]        | [count]     | [New/FAB-XXX] | Draft       |
| US-5      | [Title]    | [Epic Name] [Proposed] | [Persona] | [Priority]        | [REQ-XX or N/A] | [count]     | New           | Draft       |
| **Total** |            |                        |           |                   |                 | **[total]** |               |             |

### Epic Coverage

| Epic          | Layer      | Source   | Jira Epic | Stories    | Total Scenarios | Priority Breakdown        |
| ------------- | ---------- | -------- | --------- | ---------- | --------------- | ------------------------- |
| [Epic 1 Name] | Foundation | FRD      | FAB-XXX   | US-1, US-2 | [count]         | [X High, Y Medium, Z Low] |
| [Epic 2 Name] | Core       | Proposed | New       | US-3, US-4 | [count]         | [X High, Y Medium, Z Low] |
| [Epic 3 Name] | Enhanced   | FRD      | FAB-XXX   | US-5       | [count]         | [X High, Y Medium, Z Low] |

> **Proposed epics** were created to separate implementation layers that the FRD grouped under a single capability area, or to capture stories that don't fit existing FRD epics. Review with the product owner to confirm the Jira epic split.

### Requirements Traceability

| Requirement | Description                  | Stories    |
| ----------- | ---------------------------- | ---------- |
| REQ-01      | [Short description from FRD] | US-1, US-2 |
| REQ-02      | [Short description]          | US-1       |
| REQ-03      | [Short description]          | US-3       |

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

**When an FRD is provided**, map priorities from FRD use cases:

| FRD Priority | Story Priority | Meaning                                         |
| ------------ | -------------- | ----------------------------------------------- |
| P0           | High           | Core functionality required for basic operation |
| P1           | Medium         | Enhances productivity and workflow efficiency   |
| P2           | Low            | Nice-to-have features that improve UX           |

**When no FRD is provided:**

- **High:** Core functionality required for basic operation of the feature
- **Medium:** Enhances productivity and workflow efficiency
- **Low:** Nice-to-have features that improve user experience

---

## Instructions for Using This Template

### 1. Replace Placeholders

- `[FEATURE NAME]` - Name of the feature (e.g., "Assembly Creation & Management")
- `[FEATURE]` - Short feature identifier for filenames (e.g., "ASSEMBLY_CREATION")
- `[Date]` - Generation date
- `[Count]` - Scenario and story counts
- `[Persona]` - User persona from domain glossary or FRD
- `[Epic Name]` - Epic names from FRD section 3d

### 2. Map Video Timestamps (when source recording exists)

If the workflow extraction has a **Source Reference Mapping** table, populate the `**Video Reference:**` field for each story:

1. Look at the story's `Related Scenarios` (e.g., 4.3, 4.4) — the first digit is the workflow category number
2. Find all timestamp rows in the Source Reference Mapping whose `Categories` column includes those category numbers
3. Consolidate into one range: earliest start time to latest end time
4. Format: `**Video Reference:** \`[recording filename]\` [start] - [end]`

If no source recording or Source Reference Mapping exists (e.g., code-based extractions), omit the `**Video Reference:**` field entirely.

### 3. Use FRD Epics for Grouping — Reordered by Implementation Dependency

When an FRD is provided, use epics from section 3d as **input** for identifying story groupings, but do **not** reproduce the FRD ordering verbatim. FRDs organize by capability area (appropriate for a product doc), but user stories must follow **implementation-dependency order** so a developer knows what to build first.

**Order epics into implementation-dependency layers:**

- **Foundation** — stories that create the core entity and its minimum viable creation flow (data model, state, creation UI). Must be built first.
- **Core** — stories that view, list, search, edit, and delete the entity. Depend on Foundation.
- **Enhanced** — stories that add advanced interaction mechanics on top of Foundation and Core.
- **Display/Visualization** — cross-cutting display settings and visual features.
- **Integration/Sync** — external system integration (import, export, sync).

Not every feature needs all five layers — use the layers that fit the feature's scope. The key principle is: **stories that other stories depend on come first.**

**When a workflow extraction is provided**, use its category ordering as the guide for the actual user journey and implementation dependencies.

**Label each layer** in the Table of Contents and section headers:

```markdown
### Foundation — FAB-112: Defining assemblies (spooling)

1. [US-1: Create Assembly with Prefix and Number](#us-1-...)
2. [US-2: Assembly Creation Mode Part Isolation](#us-2-...)

### Core — Assembly list and management UI

3. [US-3: View Assembly List and Cards](#us-3-...)
```

**Each layer should map to its own Jira epic** where possible (e.g., Work Packages: Foundation=FAB-116, Core=FAB-118). When an FRD groups multiple layers under one epic, propose splitting them.

**Propose new epics when:**

- Stories cover cross-cutting concerns, infrastructure, or areas the FRD didn't anticipate
- An FRD epic needs to be split into separate implementation layers
- Scenarios discovered during workflow extraction span multiple FRD epics
- UX polish or edge cases don't belong to any single functional area

Mark proposed epics so reviewers can distinguish them. Set `Source: Proposed` in the Epic Coverage table. These should be reviewed with the product owner before implementation.

**Reference implementations:**

- `WORK_PACKAGE_CREATION_USER_STORIES.md` — Foundation / Core / Productivity
- `ASSEMBLY_CREATION_AND_MANAGEMENT_USER_STORIES.md` — Foundation / Core / Enhanced / Display / Sync

When no FRD is provided:

- Group stories by functional category using the layering pattern above
- Ask the user for epic names or infer from the workflow extraction

### 4. Group Scenarios into Stories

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

### 5. Write Clear User Stories

**As a** - Identify the persona performing the action
**I want to** - Describe the specific action or capability
**So that** - Explain the business value or benefit

**Good Example:**

```
As a VDC Team Member
I want to select a run of pipes using first-click/last-click
So that I can rapidly define assembly boundaries without clicking every individual element
```

**Bad Example:**

```
As a user
I want to select stuff
So that it's selected
```

### 6. Map REQ-XX References

Each story should list the FRD functional requirements it satisfies:

```
**Requirements:** REQ-01, REQ-02, REQ-03
```

The Requirements Traceability table at the bottom ensures every REQ-XX is covered by at least one story.

### 7. Extract Acceptance Criteria

Convert Gherkin scenarios to testable criteria:

**From Scenario:**

```gherkin
GIVEN the 3D viewer is open with a model loaded
WHEN I click the first pipe in a run and then the last pipe
THEN all connected elements between the two clicks are highlighted
```

**To Acceptance Criteria:**

- [ ] Clicking the first and last pipe in a run highlights all connected elements between them
- [ ] The selection visually distinguishes selected elements from non-selected
- [ ] The Create Assembly button becomes enabled when elements are selected

#### AC Detail Checklist

When writing acceptance criteria, ensure each story captures these categories where applicable:

- **UI positioning and layout** — where elements appear (e.g. "Selection Dialog appears in the bottom left of the 3D Model Viewer")
- **Field defaults and formatting** — default values, auto-population, padding (e.g. "number padded with zeros to 3 digits: 001, 002")
- **Validation and constraints** — what is disabled and when, uniqueness rules, manual overrides
- **Feedback mechanisms** — toast messages (color, position, content), status indicators, error messages
- **State transitions** — what happens on enter/exit of a mode, what persists vs resets
- **Data displayed** — specific fields shown in lists, panels, cards (e.g. "Product Description, Length, Material")
- **Cross-reference to selection methods** — which selection methods are available and how they combine
- **Viewer interactions** — zoom-to-fit, colorization changes, ghosting behaviour on specific actions

#### Good vs Bad AC Examples

Bad (too abstract):

```
- [ ] The user can create an assembly
- [ ] A message is shown on success
```

Good (video-level detail):

```
- [ ] The number field is padded with zeros to create a 3 digit number, eg. 001, 002 etc.
- [ ] When successful, a temporary green toast appears on the Assemblies side panel to confirm the creation
- [ ] When unsuccessful, a temporary red toast appears to inform the user why (eg. duplicate prefix + number)
```

#### Video-First Extraction Rule

When a video reference exists for a story, the AC must capture every user-visible interaction shown in the video timestamp range. If the video shows a toast message, field padding, dialog positioning, or specific data fields — these must appear as ACs. Do not assume the prototype will infer these details; they must be explicit.

### 8. Populate Jira Fields

When the `mcp-atlassian` MCP server is available, populate Jira reference fields for each story and epic:

**Epic headers (`Jira Epic`):**

1. Check `docs/reference/JIRA_EPIC_MAP.md` for an existing mapping from the doc epic name to a Jira epic key
2. If no mapping exists, search Jira: `issuetype = Epic AND project = FAB AND summary ~ "{epic name keywords}"`
3. Set `**Jira Epic:** FAB-XXX` if a match is found, or `**Jira Epic:** \`New\`` if not
4. Update `reference/JIRA_EPIC_MAP.md` with any new mappings discovered

**Story fields (`Jira Ref`, `Jira Status`):**

1. For each Jira epic found above, query its children: `"Epic Link" = {epicKey}`
2. Also search by keyword: `project = FAB AND summary ~ "{story title keywords}"`
3. Compare each generated story against Jira results by title similarity and scope overlap
4. Set `**Jira Ref:**` to one of:
   - `New` — no matching Jira ticket found
   - `Exists: FAB-XXX (status)` — strong match (same feature, same scope)
   - `Partial: FAB-XXX (status)` — partial match (similar feature, different scope)
5. Set `**Jira Status:** Draft` for all stories (the user changes this to `Accepted` during review)

If the MCP server is not available, set all `Jira Ref` fields to `New` and `Jira Status` to `Draft`.

### 9. Create Summary Table

- List all stories with epic, persona, priority, and requirements
- Calculate total scenario count covered
- Ensure all scenarios from extraction are accounted for
- Include the Epic Coverage table showing story distribution across epics
- Include the Requirements Traceability table showing REQ-XX coverage

### 10. Define Personas

When an FRD is provided, use personas from section 2a mapped to `@domain-glossary` names. Always use the exact persona names from `docs/reference/DOMAIN_GLOSSARY.md`.

Common personas for fabrication management:

- **Site Superintendent (SS)** — Determines how assemblies are grouped and work packages are structured; plans fabrication delivery for optimal field installation. May also perform 3D model spooling directly.
- **VDC Coordinator (VDC)** — Translates 2D designs into 3D models, manages design changes. Executes assembly definition and spooling in the 3D viewer, often under Site Superintendent direction.
- **Workshop Superintendent (WS)** — Organizes fabrication schedule across projects and shops. Reviews assembly composition and material groups; consumes work packages on the shop floor.
- **Project Manager (PM)** — Oversees project timeline, budget, changes, and cross-system coordination.
- **Quality Control Inspector (QC)** — Verifies fabrication quality and compliance.

> **Multi-persona stories:** When a story's action can be performed by multiple personas (e.g. both Site Superintendent and VDC Coordinator define assemblies), use the persona who most commonly initiates the action. Note the alternative in a comment if needed.

---

**Template Version:** 3.1
**Last Updated:** April 2026
**Reference:** See `docs/guides/WORKFLOW_EXTRACTION_PROCESS.md` for detailed guidance
**Jira Integration:** See `docs/reference/JIRA_EPIC_MAP.md` for epic-to-Jira mappings. Use `/publish` to push accepted stories to Jira.
