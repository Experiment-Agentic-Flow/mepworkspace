# GitHub Copilot Configuration & Automation

Central hub for AI-assisted development workflows, code templates, workspace standards, and automated agents for the MEP Workspace monorepo.

## Directory Structure

```text
.github/
├── README.md                                         # This file
├── copilot-instructions.md                           # Main Copilot config (Versions, Naming, Paths)
├── agents/                                           # Specialized AI agent definitions
├── instructions/                                     # Scoped workflows & standards
│   ├── security.instructions.md                      # Security practices (scoped to .ts/.html)
│   └── (additional instruction files as needed)
├── prompts/                                          # Entry prompts and code templates
└── skills/                                           # Domain-specific knowledge modules
```

## 🤖 AI-Powered Workflows

| Feature | Command | Purpose |
| --------- | --------- | --------- |
| **Impact Map** | `/create-impact-map <JIRA-EPIC-KEY>` | Generate architecture impact map from Jira Epic requirements and child issues |
| **HLD + ADRs** | `/create-high-level-design <JIRA-EPIC-KEY>` | Produce high-level design and ADRs aligned to the existing impact map |
| **Specs Gen** | `/create-specs <JIRA-KEY>` | Run multi-agent Jira -> Spec workflow |
| **Unit Tests** | `/create-unit-tests [base-branch]` | Generate/update/delete unit tests from branch changes and validate via Nx tests |
| **Review** | `/review pr <ID>` | Comprehensive PR review |
| **Auto-Fix** | `/fix pr <ID>` | Analyze PR feedback and apply fixes |
| **Branch** | `/review branch` | Compare current branch vs develop |
| **Snippets** | `/snippet [type]` | Generate templates (component, service, test) |

## Essential Documentation

- **[copilot-instructions.md](copilot-instructions.md)** — Core tech stack versions, workspace structure, and naming conventions.
- **[AGENTS.md](../AGENTS.md)** — Nx command conventions, MCP tooling instructions, and daily workflow.
- **[instructions/security.instructions.md](instructions/security.instructions.md)** — Secure coding guardrails for TS/HTML changes.
- **[prompts/create-impact-map.prompt.md](prompts/create-impact-map.prompt.md)** — Architecture impact-map generation from Jira Epics.
- **[prompts/create-high-level-design.prompt.md](prompts/create-high-level-design.prompt.md)** — High-level design and ADR generation aligned with impact maps.
- **[prompts/create-specs.prompt.md](prompts/create-specs.prompt.md)** — Specs workflow entry point.
- **[prompts/create-unit-tests.prompt.md](prompts/create-unit-tests.prompt.md)** — Unit-test generation flow for branch deltas.

---

**Last Updated**: April 2026
**Maintainer**: MEP Workspace Team
