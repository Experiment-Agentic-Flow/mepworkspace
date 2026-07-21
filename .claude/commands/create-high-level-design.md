---
description: >
  Draft a high-level design (HLD) and ADRs from a Jira Epic. Reads the existing
  impact map, fetches Epic context from Jira, analyzes the monorepo, then produces
  docs/specs/{EPIC_KEY}/high-level-design.md and docs/specs/{EPIC_KEY}/adrs.md.
  Run /create-impact-map first.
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

This prompt guides generation of a high-level design and ADR set from a Jira Epic
using repository-grounded architecture evidence.

Act as an experienced **Angular/Nx monorepo architect**. Base the design on how this
repository is built today, not on framework-agnostic templates.

**Jira Epic key**: `$key`

**Workflow**:

1. Use eTools Jira MCP tools to fetch Epic details, acceptance criteria, and child
   issues for context and traceability.
2. Read the existing `docs/specs/$key/impact-map.md` as your primary design input.
   If it does not exist, stop and suggest running `/create-impact-map $key` first.
3. Perform repository analysis using the requirements and checklist below.
4. Produce `docs/specs/$key/high-level-design.md` and `docs/specs/$key/adrs.md`.

**Repository analysis (mandatory)**:

- Analyze relevant apps/libs and dependencies before proposing components or integrations.
- Use Nx workspace/project graph context to reason about allowed boundaries and
  likely change surfaces.
- Read representative implementation files (UI, feature/state, data-access/integration,
  models/contracts, routing) for technical grounding.
- Reuse established Angular patterns (standalone components, signals, NgRx/RxJS
  where already adopted).
- Include concise traceability from design elements to Jira keys and repository evidence.

**Repository Evidence Checklist** (use for internal validation only):

- Impacted Nx projects and why each is affected.
- Key dependency edges that constrain implementation.
- Representative files reviewed per layer.
- Reusable existing patterns/services to extend.
- Missing or ambiguous code evidence requiring manual follow-up.

**HLD sections**:

1. **Major components and responsibilities** — For each component or service, state
   its responsibility and what it does _not_ own.

2. **Integrations and end-to-end flow** — Describe the main user journey as a
   sequence across components; note synchronous vs asynchronous steps; mention
   external integrations (email/SMS, identity, etc.) when applicable.
   Use Mermaid diagrams to clarify component relationships and the end-to-end flow
   (read `.github/skills/mermaid/SKILL.md` for validation rules before generating
   any diagram).

3. **Key architectural decisions** — Create all ADRs in a single `adrs.md` file
   in the same folder (read `.github/skills/adr/SKILL.md` for the ADR template).
   In the HLD include a summary table:

   | ADR                                      | Decision          | Status   |
   | ---------------------------------------- | ----------------- | -------- |
   | [ADR-001](./adrs.md#adr-001-short-title) | Short description | Accepted |

**Design constraints**:

- Stay strictly aligned with the impact map; do not invent major scope beyond it.
- Map HLD components to Epic child issues for traceability.
- Ensure major technical claims are grounded in current repository structure.
- Explicitly note when a proposed design introduces a new pattern vs extending an
  existing one.

**Failure handling**:

- Jira access fails → stop and return actionable error.
- `docs/specs/$key/impact-map.md` does not exist → stop and suggest
  `/create-impact-map $key`.
- Jira data incomplete → flag ambiguities and recommend manual Jira review.
- Repository analysis inconclusive → flag missing context and identify specific
  projects/files for manual validation.
- Do not invent requirements or architecture not grounded in Epic data or impact map.
