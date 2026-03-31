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
| **Specs Gen** | `/create-specs <JIRA-KEY>` | Run multi-agent Jira -> Spec workflow |
| **Review** | `/review pr <ID>` | Comprehensive PR review |
| **Auto-Fix** | `/fix pr <ID>` | Analyze PR feedback and apply fixes |
| **Branch** | `/review branch` | Compare current branch vs develop |
| **Snippets** | `/snippet [type]` | Generate templates (component, service, test) |

## Essential Documentation

- **[copilot-instructions.md](copilot-instructions.md)** — Core tech stack versions, workspace structure, and naming conventions.
- **[AGENTS.md](../AGENTS.md)** — Nx command conventions, MCP tooling instructions, and daily workflow.
- **[instructions/security.instructions.md](instructions/security.instructions.md)** — Secure coding guardrails for TS/HTML changes.
- **[prompts/create-specs.prompt.md](prompts/create-specs.prompt.md)** — Specs workflow entry point.

---

**Last Updated**: March 2026
**Maintainer**: MEP Workspace Team
