---
description: "Generate an impact map from a Jira Epic — architecture discovery for modules, risks, and scope boundaries"
agent: "agent"
argument-hint: "Jira Epic key (e.g. HON-1234)"
---

This prompt guides generation of an architecture impact map from a Jira Epic, grounded in current monorepo implementation.

You are helping with architecture discovery for a small product team.

Act as an experienced **Angular/Nx monorepo architect**. Ground technical statements in repository evidence, not generic assumptions.

**Jira Epic key:**
`${{ input }}`

**Instruction:** Use Jira Analyst to fetch Epic details, acceptance criteria, and child issues before generating the impact map.

**Repository discovery (required before writing):**
1. Inspect the monorepo for relevant apps/libs, feature boundaries, and integration points tied to the Epic.
2. Use Nx workspace/project graph context to identify impacted projects and dependency constraints.
3. Read representative files (components, services/facades, state, routing, API clients, models/contracts) to infer actual architecture.
4. Prefer existing conventions over proposing new patterns; if proposing change, explain why current patterns are insufficient.

**Repository Evidence Checklist (required):**
- List impacted Nx projects (apps/libs) and why each is affected.
- List key dependency edges that constrain implementation (allowed boundaries, upstream/downstream effects).
- Cite representative files reviewed for each impacted layer (UI, feature/state, data-access/integration, routing, models/contracts).
- Note reusable existing patterns/components/services to extend.
- Identify missing or ambiguous code evidence and required manual follow-up.
- Use this checklist for internal validation only; do not add it as a separate section in the final impact map.

Using Jira Epic data (Epic plus child issues) for requirements, and repository analysis for technical truth, produce an **impact map** in Markdown with these sections:

1. **Requirements and acceptance criteria** — List main functional requirements and acceptance criteria; map each to Epic or child Jira keys when available; flag gaps, ambiguities, or assumption dependencies.

2. **Affected modules, dependencies, and risks** — Identify actual application/domain modules (or bounded contexts), technical dependencies (databases, APIs, queues, email/SMS, auth, etc.), and delivery risks (performance, consistency, security, operational complexity) from repository evidence.

3. **Assumptions and scope boundaries** — Explicit assumptions; clear **in scope** vs **out of scope** for this design iteration.

**Output instructions:**
- Read the Jira Epic summary/title to identify the requirement name (e.g. "Reports Management System").
- Convert it to a kebab-case folder name (e.g. `reports-management-system/`): lowercase, spaces replaced by hyphens, strip special characters.
- Create that folder in the workspace root unless an output base path is explicitly provided in the prompt input.
- Save the result as **`impact-map.md`** inside that new folder.
- This folder is the **shared output directory** for all artifacts derived from this requirement (`impact-map.md`, `high-level-design.md`, `adrs.md`, diagrams, etc.).

**Failure handling:**
- If Jira access fails (authentication, connectivity, or issue not found), stop and return an actionable error.
- If child issue data is missing, continue and list the missing data as ambiguities in section 1.
- If repository evidence is insufficient or ambiguous, continue but call out unknowns and list files/projects for manual review.
- Do not invent requirements that are not present in Jira data.

**Quality bar:**
- Reflect Angular 21+ and Nx monorepo realities (standalone components, signals/NgRx usage where present, feature/data-access boundaries, project dependency constraints).
- Distinguish existing architecture from proposed changes.
- Avoid generic boilerplate; tie statements to this repository.

Write clearly, without extra commentary outside those three sections.
