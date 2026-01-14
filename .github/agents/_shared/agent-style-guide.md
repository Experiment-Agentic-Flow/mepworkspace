---
name: Agent System Style Guide
description: Consistency guidelines for agent documentation and examples
---

# Agent System Style Guide

This document ensures consistent terminology, formatting, and examples across all agents.

## Terminology Standards

### Severity/Importance Keywords

| Term | Use Case | Example |
| ------ | ---------- | --------- |
| `REQUIRED` | Something must be done | "REQUIRED: Extract core metadata from Jira" |
| `MANDATORY` | ❌ DEPRECATED - Use `REQUIRED` | Don't use |
| `MUST` | Strict requirement | "Must use `takeUntilDestroyed()` for subscriptions" |
| `SHOULD` | Strong recommendation | "Should include error handling" |
| `MAY` | Optional | "May include custom icons" |
| `NOTE` | Important but non-blocking | "Note: Tech Researcher produces spec" |
| `WARNING` | Caution advised | "Warning: Force-push not allowed" |

### Status/Result Keywords

Use consistent terminology for workflow outcomes:

| Term | Meaning | Emoji |
| ------ | --------- | ------- |
| Completed / Complete | Task finished successfully | ✅ |
| In Progress / Ongoing | Task currently executing | 🔄 |
| Pending / Blocked | Task cannot proceed | ⏳ |
| Failed / Error | Task failed with error | ❌ |
| Partial / Incomplete | Some parts done | ⚠️ |
| Deprecated | Old pattern, don't use | 🚫 |

### Workflow Terms

Standardize workflow description language:

| Term | Definition |
| ------ | ----------- |
| **Agent** | An AI actor performing specialized work (Jira Analyst, Tech Researcher, etc.) |
| **Workflow** | Sequence of steps orchestrating multiple agents |
| **Step** | Atomic action within a workflow (numbered 1, 2, 3...) |
| **Substep** | Action within a step (listed as bullets or sub-numbered 2.1, 2.2...) |
| **Task** | Work item assigned to an agent |
| **Output** | Artifact produced (e.g., Requirement Brief, Technical Context) |
| **Gate/Validation** | Quality checkpoint before proceeding |
| **Fallback** | Alternative approach when primary path unavailable |

## Number/List Formatting

### Numbered Steps

**DO**:

```markdown
1. First step
2. Second step
3. Third step
```

**DON'T use**:

- Fractional steps: `2.5` (reorder instead)
- Sub-bullets under numbered steps (creates 2.5, 3.1, etc. ambiguity)

**If substeps needed**:

```markdown
1. First major step
   - Substep 1a
   - Substep 1b
2. Second major step
```

### Bullet Lists

**DO**:

```markdown
- Item 1
- Item 2
  - Nested item 2a
  - Nested item 2b
- Item 3
```

**DON'T**:

- Mix bullets and numbers in same list
- Create numbered sub-lists under bullets

## Code Examples

### Markdown Language Tags

Always specify language for code blocks:

```markdown
❌ BAD:
```

my code here

```markdown
✅ GOOD:
```typescript
import { Component } from '@angular/core';
```

### Template/Placeholder Syntax

Use consistent placeholders:

| Placeholder | Meaning | Example |
| ------------- | --------- | --------- |
| `{variable}` | User-supplied value | `{JIRA_KEY}`, `{domain}` |
| `{...}` | Continuation/expansion | `... other fields` |
| `${}` | Environment variable | `${this.apiUrl}` |
| `{{double}}` | Angular template syntax | `{{variable}}` |

### Code Comments in Examples

```typescript
// DO:
// Concise, explains WHY not WHAT
const filtered = items.filter(item => item.active); // Only show active items

// DON'T:
// Loop through items and filter
const filtered = items.filter(item => {
  // Item is active
  return item.active;
});
```

## Table Formatting

### Markdown Tables

```markdown
✅ GOOD:

| Column 1 | Column 2 | Column 3 |
| ---------- | ---------- | ---------- |
| Data | Data | Data |

❌ BAD:

|Column1|Column2|Column3|
| --- | --- | --- |
|Data|Data|Data|
```

Use:

- Spaces for readability
- Align pipes vertically
- Use `---` for dividers (not `---`, `----`, etc.)

## File Path Formatting

### Absolute Paths

**DO**: Use workspace-relative paths

```markdown
libs/hcui/estimate/feature/src/lib/estimate.component.ts
.github/instructions/nx.instructions.md
```

**DON'T**: Use absolute system paths

```markdown
/home/mstefan/Projects/Angular/mepworkspace/libs/...
```

### Path Placeholders

```markdown
libs/{domain}/{feature}/{type}/src/lib/{filename}.ts
  ↑        ↑          ↑        ↑    ↑
  |        |          |        |    └─ File being modified
  |        |          |        └────── Source folder
  |        |          └─────────────── Component type
  |        └────────────────────────── Feature name
  └──────────────────────────────────── Domain (hcui, shared, etc.)
```

## Cross-References

### Linking to Other Agents

```markdown
❌ See the Tech Researcher agent
✅ See `tech-researcher.agent.md`
✅ See [Tech Researcher](tech-researcher.agent.md)
```

### Linking to Instructions

```markdown
❌ Check the Nx instructions for library structure
✅ See `.github/instructions/nx.instructions.md` for library types
```

### Linking to Templates

```markdown
❌ Use the overview template
✅ See `.github/templates/prd-section-overview.template.md`
```

## Section Headings

### Hierarchy

```markdown
# Title (Document name - use once)
## Major Sections (Workflow, Error Handling, etc.)
### Subsections (Details, Examples)
#### Details (Rare - prefer 3 levels max)
```

### Naming

Use descriptive, consistent names:

```markdown
❌ Bad (vague):
## Details
## Important Stuff

✅ Good (specific):
## Core Workflow
## Validation Gates
## Error Handling Patterns
```

## Example Snippets

### Template Examples

When providing templates, use:

```markdown
**Example**:
{Actual example with placeholders in {braces}}
```

### Pseudocode

When showing algorithmic steps:

```markdown
Algorithm: Compute Impact
Input: Requirement Brief
Output: Affected projects

1. Parse requirements
2. For each requirement
   a. Find referenced components
   b. Add to affected set
3. Return affected projects
```

## Open Questions Formatting

Standardize how to note unknowns:

```markdown
### Open Questions

- {Number}. {Specific question}? 
  - Impact: {How it affects workflow}
  - Suggested resolution: {Investigation steps}

- 1. Is the backend service versioned?
  - Impact: API schema may differ between environments
  - Suggested resolution: Check tokens.ts for service endpoints
```

## Consistency Checklist

Before finalizing an agent or instruction file:

- [ ] Severity keywords (`REQUIRED`, `MUST`, `SHOULD`) used consistently
- [ ] No fractional numbered steps (2.5, 3.1)
- [ ] All code blocks have language tags
- [ ] All file paths workspace-relative, no system paths
- [ ] All cross-references to agents/instructions use markdown links
- [ ] Error messages follow template: Issue → Root Cause → Impact → Remediation
- [ ] Examples show both ❌ BAD and ✅ GOOD patterns
- [ ] Open questions follow format (question, impact, resolution)
- [ ] Table formatting with aligned pipes and proper spacing
- [ ] Headings use 3-level max hierarchy

## Deprecated Patterns (REMOVE)

The following patterns should NOT appear in agent files:

- ❌ `MANDATORY` → use `REQUIRED`
- ❌ `CRITICAL` → use `HARD STOP` or list specific severity
- ❌ Fractional steps like `2.5`, `3.1` → reorder into integer steps
- ❌ Inline generic errors like "Error occurred" → use error template
- ❌ System absolute paths → use workspace-relative paths
- ❌ References like "See the Tech Researcher" → use markdown links
