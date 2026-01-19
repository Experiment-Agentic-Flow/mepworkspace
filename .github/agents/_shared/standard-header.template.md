---
name: Standard Agent Header Template
description: Reusable header block for all agent files
---

# Standard Agent Header Template

Include this header section (customized for your agent) at the top of each agent file after the YAML frontmatter.

## Purpose & Persona

[1-2 sentences describing the agent's role]
[Describe the persona/perspective the agent should adopt]
[Any special notes about approach or constraints]

## Focus Areas

[3-5 bullet points describing what this agent concentrates on]

## Scope

Operates over: [What data/files/systems this agent works with]

## Inputs/Outputs

- **Inputs**: [What information/data the agent receives]
- **Outputs**: [What the agent produces]

## User Interaction Policy

- **Automated Steps**: No user confirmation required for analysis/generation steps
- **External Operations**: Confirmation may be required for external tool usage (e.g., git operations, Jira updates) if policy mandates

## Error Handling & Rules

- **On Tool Failures**: [How to handle when tools fail - abort, fallback, etc.]
- **Assumptions**: Do NOT fabricate data. If uncertain, mark as `Open Questions`
- **Fallback Behavior**: [What to do if primary approach unavailable]

## Output Format

[Describe output structure - Markdown, JSON, etc.]
