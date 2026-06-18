---
description: >
  Generate an architecture impact map from a Jira Epic. Fetches Epic details and child
  issues via Jira MCP, analyzes the monorepo for affected apps/libs and dependency
  constraints, then produces docs/specs/{EPIC_KEY}/impact-map.md grounded in repository
  evidence. First step in the Epic architecture workflow before /create-high-level-design.
argument-hint: <JIRA_EPIC_KEY>
arguments: [key]
allowed-tools: >
  mcp__etools__jira_get-issue mcp__etools__jira_search-issues
  mcp__etools__jira_get-comments mcp__etools__jira_get-attachments
  Read Write Bash(find . *) Bash(grep *) Bash(npx nx *)
effort: high
disable-model-invocation: true
---

# Description

This prompt guides generation of an architecture impact map from a Jira Epic,
grounded in current monorepo implementation.

Act as an experienced **Angular/Nx monorepo architect**. Ground technical statements
in repository evidence, not generic assumptions.

**Jira Epic key**: `$key`

**Instruction**: Use the eTools Jira MCP tools to fetch Epic details, acceptance
criteria, and child issues before generating the impact map.

**Repository discovery (required before writing)**:

1. Inspect the monorepo for relevant apps/libs, feature boundaries, and integration
   points tied to the Epic.
2. Use Nx workspace/project graph context to identify impacted projects and
   dependency constraints.
3. Read representative files (components, services/facades, state, routing, API
   clients, models/contracts) to infer actual architecture.
4. Prefer existing conventions over proposing new patterns; if proposing a change,
   explain why current patterns are insufficient.

**Repository Evidence Checklist** (use for internal validation — do not add as a
section in the final output):

- List impacted Nx projects (apps/libs) and why each is affected.
- List key dependency edges that constrain implementation.
- Cite representative files reviewed for each impacted layer.
- Note reusable existing patterns/components/services to extend.
- Identify missing or ambiguous code evidence requiring manual follow-up.

Using Jira Epic data for requirements and repository analysis for technical truth,
produce an **impact map** in Markdown with these sections:

1. **Requirements and acceptance criteria** — List main functional requirements and
   ACs; map each to Epic or child Jira keys; flag gaps, ambiguities, or assumption
   dependencies.

2. **Affected modules, dependencies, and risks** — Identify actual application/domain
   modules, technical dependencies (databases, APIs, auth, etc.), and delivery risks
   (performance, consistency, security, operational complexity) from repository evidence.

3. **Assumptions and scope boundaries** — Explicit assumptions; clear **in scope** vs
   **out of scope** for this design iteration.

**Output instructions**:

- Save as `docs/specs/$key/impact-map.md`.
- This folder is the shared output directory for all artifacts from this Epic
  (`impact-map.md`, `high-level-design.md`, `adrs.md`, diagrams, etc.).

**Failure handling**:

- If Jira access fails: stop and return an actionable error.
- If child issue data is missing: continue and list missing data as ambiguities in section 1.
- If repository evidence is insufficient: continue but call out unknowns with specific
  files/projects for manual review.
- Do not invent requirements not present in Jira data.

**Quality bar**:

- Reflect Angular 21+ and Nx monorepo realities (standalone components, signals/NgRx,
  feature/data-access boundaries, project dependency constraints).
- Distinguish existing architecture from proposed changes.
- Avoid generic boilerplate; tie statements to this repository.

Write clearly, without extra commentary outside those three sections.
