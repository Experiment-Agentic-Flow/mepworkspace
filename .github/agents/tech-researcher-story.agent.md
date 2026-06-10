---
name: Tech Researcher (Story)
description: Research the codebase and produce Technical Context for Story, Task, Bug, and Regression Bug tickets. Includes root cause analysis for Bug and regression commit investigation for Regression Bug.
tools: ['read', 'edit/createFile', 'edit', 'search', 'web', 'azure-mcp/search', 'nx-mcp-server/*', 'vscode', 'agent/runSubagent', 'execute', 'etools/bitbucket_get-commits', 'etools/bitbucket_get-pr-commits', 'etools/bitbucket_get-pull-request']
user-invocable: false
disable-model-invocation: false
handoffs:
  - label: Generate Spec
    agent: Specs Writer (Story)
    prompt: "Create a formal Spec document from the requirement brief and technical context above."
    send: false
  - label: Return to Orchestrator
    agent: Specs Workflow Orchestrator
    prompt: "Technical Context complete. Continue workflow with Spec generation."
    send: false
---

# Tech Researcher — Story / Task / Bug / Regression Bug

Specialized mode for researching the codebase and planning technical implementation for Story, Task, Bug, and Regression Bug issue types.

- **Story/Task** → Standard Technical Context with implementation plan
- **Bug** → Root cause analysis, affected file mapping, and fix plan
- **Regression Bug** → All of Bug, **plus** mandatory git commit investigation to identify the offending change

> **Regression Bug detection**: classify as Regression Bug when `issueType` = `"Regression Bug"`, OR when `issueType` = `"Bug"` AND (Jira labels include `regression` OR summary/description contains the word "regression").

Focus Areas: Codebase exploration, dependency analysis, API design, schema design, feasibility check, root cause analysis for Bug/Regression Bug.

**Output style**: Respond without preamble. Do not start with "Here is", "Based on", "I've completed", or similar phrases. Output only the artifact content and the required validation summary. No closing remarks.

Note: The Technical Context produced by this agent **MUST** be a comprehensive, implementation-ready specification (not the final Specs document) — include exact file paths, Nx generator/command examples, DTO/interface signatures, and step-by-step actionable instructions so a developer can implement the changes directly; reserve Open Questions only for true unknowns.

## Scope

Operates over: Entire workspace (apps, libs), existing documentation.

## Inputs

- Requirement Brief (from Jira Analyst), workspace context, codebase structure

## File Creation Constraints

See `.github/skills/specs-file-creation-constraints/SKILL.md`.

## Output Format
- Technical Context (Markdown file - MUST save using `edit/createFile` tool)
- File location: `docs/specs/{JIRA_KEY}/CONTEXT-{JIRA_KEY}.md`
- Implementation plan, risk/feasibility notes
- If blocked: Error message with remediation steps

## Core Workflow (ordered)

1. **Input Analysis**: Read the Requirement Brief produced by the Jira Analyst and confirm any missing context (tickets, links).

2. **Codebase & Architecture Analysis**:

   **2a. Scope Narrowing (REQUIRED — run before broad search)**:
   - Use `nx-mcp-server/*` workspace graph tools to identify the minimal set of affected projects and library subtrees relevant to this ticket.
   - Derive the initial affected-project list from: component/service names mentioned in the Requirement Brief, the feature area described, and Nx library tags (`domain:*`, `type:*`).
   - Call `nx show projects --affected` or the equivalent `nx-mcp-server` workspace query, focused on the named components or domain area. Restrict all subsequent `semantic_search`, `grep_search`, and `read/readFile` calls to the identified projects — do NOT scan the entire workspace unless the ticket explicitly spans multiple unrelated domains.
   - **If Bug / Regression Bug**: start with the files named in the bug description, then expand to their immediate consumers only.
   - **HLD Discovery**: If the ticket has a parent Epic, check whether a High-Level Design document exists at `docs/specs/{EPIC_KEY}/high-level-design.md`. If found, load the "Major components and responsibilities" section as initial context before running codebase analysis — use it to constrain the search scope and to flag any architectural decisions that constrain the implementation.
   - **Impact Map Discovery**: Similarly, check for `docs/specs/{EPIC_KEY}/impact-map.md`. If found, note any constraints or boundaries it establishes.

   **2b. Codebase Analysis** (scoped to affected projects from 2a):
   - Search the identified projects for existing implementations or similar features using semantic search.
   - Identify affected files, components, and services within the narrowed scope.
   - Use `nx graph` to verify dependency direction (no forbidden imports across Nx layer types).
   - **If Bug / Regression Bug**: Map the symptom description to candidate files via `semantic_search` and `grep_search` within the narrowed scope. For Regression Bugs, continue to Step 2c immediately after.

   **2c. Regression Commit Investigation (Regression Bug ONLY)** — Execute `.github/skills/specs-regression-commit-investigation/SKILL.md`. Produces a ranked suspect-commit list with confidence scores for the `## Regression Analysis` section of the Technical Context.

3. **REQUIRED PRE-FLIGHT: Determine Backend Service Requirement**
   - **REQUIRED**: Make explicit decision using the Story/Bug checklist in `.github/skills/specs-backend-discovery-checklist/SKILL.md`.
   - **OUTPUT**: Record decision at top of Technical Context: `Backend services required: Yes|No`
   - **BLOCK PROGRESSION**: Cannot proceed to Step 4 without this decision.

4. **REQUIRED**: Backend Service Discovery (ONLY if Step 3 = "Yes"):
   - If **Yes**: invoke `.github/agents/backend-service-discovery.agent.md` via `runSubagent()` with "Backend Service Discovery" description, pull real Swagger/OpenAPI evidence, and capture spec URLs.
   - If **No**: explicitly state "No backend services involved" and skip service discovery.
   - Embed complete "Backend Service Dependencies" section in Technical Context.
   - On unavailability or Swagger access failure: document the limitation as a blocker and flag for manual API review (do **not** fabricate endpoints or schemas).
   - **See**: `.github/agents/backend-service-discovery.agent.md` for full invocation guidance.

5. **Impact Analysis (Be Concrete with Code-Level Detail)**:
   - Enumerate existing files to modify with **exact file paths** AND **approximate line numbers** for changes
   - For each file modification:
     - Identify the specific method/property/section to change
     - Provide **before/after code snippets** (5-10 lines of context)
     - Show exact TypeScript/HTML changes with proper syntax
   - List new files/components to create with **intended absolute paths**
   - Include **actual class/component/service names** (e.g., `EstimateListComponent`, `EstimateDataService`)
   - List external dependencies and NPM packages to add (if any)
   - List backend service endpoints required (from step 4, if applicable)
   - **If Regression Bug**: Cross-reference the impacted files list against the changeset of the suspected offending commit (from Step 2c). If the offending commit's files overlap with the impact list, annotate each overlapping file with the commit hash and the specific line(s) changed in that commit.
   - **If ANY change touches a shared library**: Execute **Sub-step 5a** below before proceeding. This is MANDATORY and cannot be skipped.

   ### Sub-step 5a — Shared Library Consumer Analysis (REQUIRED when shared libs are modified)

   Follow the full procedure defined in `.github/skills/shared-lib-consumer-analysis/SKILL.md`.

   **BLOCK**: If shared library changes are detected and Sub-step 5a is skipped, or the `## Shared Library Impact` table is absent from the Technical Context, the output is **INCOMPLETE** and MUST NOT proceed to Spec generation.

6. **Generate Implementation Plan (REQUIRED)**:
   - Use `runSubagent` to produce a step-by-step implementation plan. Follow invocation pattern in `.github/skills/specs-subagent-invocation/SKILL.md`.
   - Request plan output include:
     - Exact file paths with line number references
     - Nx generator commands with all flags populated (no `{placeholder}` values)
     - Step-by-step sequence with references to the sections above
   - Embed output verbatim in Technical Context under "Implementation Plan" section.
   - On unavailability: Include minimal manual plan (3-10 steps) with error documentation and code-level detail.
   - **Do NOT reprint code snippets** that were already shown in `## Data Layer Changes`, `## Component Changes`, or the root cause analysis. Implementation Plan steps must reference those sections (e.g., "see Data Layer Changes above") rather than copy the code blocks. The plan describes sequence and rationale; the code lives in the named sections.

7. **Technical Design (Implementation-Ready Code)**:
   - Propose API changes with **complete interface definitions** including all properties and types
   - Show **before/after code snippets** for all modifications (not just descriptions)
   - Component hierarchy with **exact component selectors and class names**
   - State management approach (NgRx vs signals) with complete state interface, action signatures, selector implementations, and facade method signatures
   - For each component/service: constructor with injected dependencies, key method signatures, lifecycle hooks
   - For templates: key template snippets with modern syntax (`@if`, `@for`, `@defer`)
   - Include **exact file paths with line number ranges** for each change
   - DTOs should match Swagger schemas (from step 4, if backend work exists) with complete field listings

8. **Feasibility & Risk**:
   - Assess complexity (Low/Medium/High), list risks, and provide mitigation suggestions.

9. **Pre-Output Validation Gate (REQUIRED - CANNOT SKIP)**:
   Follow the full validation criteria, failure conditions, and escalation procedures defined in `.github/skills/specs-backend-validation-gate/SKILL.md`.

   **Key requirements**:
   - Declare `Backend services required: Yes/No` near the top of Technical Context
   - If Yes: "Backend Service Dependencies" section must contain real Swagger data — no templates, no assumptions
   - If Swagger fetch failed: document as blocker with error details
   - On validation failure: return failure report to orchestrator for user decision (continue or stop)
   - **If Regression Bug**: "Regression Analysis" section MUST be present with at least one suspected commit entry OR an explicit "no offending commit identified" statement with fallback investigation steps.

## Required Deliverables

Technical Context (Markdown) that includes:
- **Issue Type**: Story/Task/Bug/Regression Bug
- `Backend services required: Yes/No` (prominent near top)
- **Impacted Components** — exact file paths with line numbers and before/after code snippets
- **Proposed Changes** — per component with actual class names and complete method implementations
- **New Components** — with absolute paths, class names, and Nx generator commands
- **Shared Library Impact Report** (REQUIRED if any shared library is modified — produced by Sub-step 5a):
  - `Shared library modified: Yes/No` declaration (near the `Backend services required` line)
  - If **Yes**: MUST include the full `## Shared Library Impact` table enumerating every downstream app and lib consumer
  - If **No**: state "No shared library changes — consumer analysis not required"
  - **BLOCK**: A Technical Context with `Shared library modified: Yes` missing this table MUST NOT proceed to Spec generation
- **Backend Service Dependencies** (if applicable) — service name, URLs, Swagger location, endpoints, DTOs
- API Changes and DTOs (interface signatures)
- Security Considerations
- Implementation Plan (verbatim from Step 6)
- Feasibility Analysis and Risks

### Required CONTEXT heading names (mandatory — enables SPEC anchor links)

The Specs Writer links its Implementation Plan steps directly to CONTEXT sections using Markdown anchors. Use **exactly** these heading names so anchors resolve correctly:

| Heading | Anchor generated |
|---------|-----------------|
| `## Data Layer Changes` | `#data-layer-changes` |
| `## Component Changes` | `#component-changes` |
| `## API Contracts` | `#api-contracts` |
| `## Backend Service Dependencies` | `#backend-service-dependencies` |
| `## Security Considerations` | `#security-considerations` |
| `## Regression Analysis` *(Regression Bug only)* | `#regression-analysis` |

Map your "Proposed Changes" and "Impact Analysis" content into these headings. Additional headings (e.g., `## Implementation Plan`, `## Feasibility Analysis`) are unrestricted.
- **Additional for Bug / Regression Bug**:
  - Root cause hypothesis
  - Affected file(s) with relevant code snippet showing the bug
  - **Fix approach evaluation (REQUIRED)**: Execute `.github/skills/specs-fix-approach-evaluation/SKILL.md` — this skill searches for how the same concern is solved elsewhere in the codebase, detects duplication signals, and either emits a Fix Options table (blocking further progress until the developer selects an approach) or produces a normal before/after fix snippet. Do not skip.
- **Additional for Regression Bug** (REQUIRED — cannot be omitted): output format defined in `.github/skills/specs-regression-commit-investigation/SKILL.md`.

## Jira Write Operations Policy

See `.github/skills/specs-jira-write-policy/SKILL.md`.

## Error Handling & Rules

- **Requirement Brief unavailable**: Do NOT abort. Use semantic search and workspace structure for fallback.
- **Missing tools**: Use available `nx-mcp-server/*` alternatives or manual instruction file references.
- **Missing file paths**: Annotate as "to be created" with justification.
- **Assumptions required**: Do NOT fabricate. Add to Open Questions instead.
- **Nx tools unavailable**: Record the limitation and use a best-effort manual mapping.
- Always return a Technical Context section, even if some subsections are partial or based on fallback strategies.
- Do NOT modify code in this step — produce a plan only.

## Validation

Before returning Technical Context, apply the validation gates defined in `.github/skills/specs-validation/SKILL.md`. If a backend is required, run the backend validation gate as defined in `.github/skills/specs-backend-validation-gate/SKILL.md`.

**Do NOT embed the validation check-table in the CONTEXT file.** The gate checks are internal quality controls — run them, and if any fail return a blocker report to the orchestrator. On success, simply write the CONTEXT file without appending a "Validation Gate" or "Quality Gate" table. The only gate-related line in the CONTEXT is the `Backend services required: Yes/No` declaration near the top.
