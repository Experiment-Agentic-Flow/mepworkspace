---
applyTo: '.github/agents/**'
---

# Agent Development Guidelines

This file contains rules for creating and modifying agent files in `.github/agents/`.

## Core Principle: Template-Based Development

**REQUIRED**: All agent files MUST use centralized templates from `.github/agents/_shared/` instead of duplicating content inline.

### Why Templates Matter

- **Single source of truth**: Update once, apply everywhere
- **Consistency**: All agents follow same patterns and error handling
- **Maintainability**: Easier to refactor and improve over time
- **Production cleanliness**: No real example references in general documentation

## Available Templates

### 1. `validation-gate.template.md`

**Purpose**: Pre-output validation to ensure Technical Context accuracy before Specs generation

**When to use**:
- All Tech Researcher variants MUST include validation gates
- Any agent that produces Technical Context for Specs Writer
- Agents that analyze backend service dependencies

**How to use**:
```markdown
## N. Pre-Output Validation Gate

**Purpose**: [State specific purpose for this agent variant]

See `.github/agents/_shared/validation-gate.template.md` for detailed validation patterns and failure handling.

### Quick Validation Checklist

[Add variant-specific checklist items here]

### Validation Failures (ABORT if any occur)

[Add variant-specific failure conditions]

**On Validation Failure**: See `.github/agents/_shared/validation-gate.template.md` Section "On Validation Failure" for escalation procedures.

### Non-Negotiable Requirement

[Add variant-specific requirement statement]
```

**Example agents using this**:
- `tech-researcher.agent.md` (Section 8)
- `tech-researcher-epic.agent.md` (Section 8, Epic Variant)
- `tech-researcher-spike.agent.md` (Section 6, Spike Variant)

### 2. `subagent-invocation-guide.md`

**Purpose**: Standard patterns for calling other agents via `runSubagent()`

**When to use**:
- Any agent that needs to invoke Plan Agent
- Any agent that calls Backend Service Discovery
- Any complex workflow requiring sub-agent orchestration

**How to use**:
```markdown
See `.github/agents/_shared/subagent-invocation-guide.md` for invocation best practices including error handling and output integration.
```

### 3. `error-handling-guidelines.md`

**Purpose**: Consistent error handling and fallback patterns

**When to use**:
- All agents MUST follow error handling guidelines
- Reference when documenting agent error scenarios

**How to use**:
Include in agent's "Error Handling & Rules" section:
```markdown
See `.github/agents/_shared/error-handling-guidelines.md` for standard error handling patterns.
```

### 4. `agent-style-guide.md`

**Purpose**: Writing style, tone, and formatting conventions

**When to use**:
- Creating new agent files
- Updating existing agent documentation

**How to reference**:
Consult before writing agent persona/purpose sections

### 5. `standard-header.template.md`

**Purpose**: YAML frontmatter and metadata structure

**When to use**:
- All new agent files MUST start with proper frontmatter
- Updating agent metadata (tools, handoffs, description)

**Required fields**:
```yaml
---
name: [Agent Name]
description: [One-line description]
tools: ['tool/category', 'another/tool']
infer: true
---
```

### 6. `workflow-state.template.md`

**Purpose**: Generic patterns for passing state between agents in orchestrated workflows

**When to use**:
- Designing new multi-agent workflows
- Understanding state transition patterns
- Defining workflow-specific state schemas

**Note**: This is a **pattern guide**, not workflow-specific. For Specs workflow state schema, see `specs-workflow-orchestrator.agent.md`.

### 7. `agent-contracts.template.md`

**Purpose**: Generic patterns for defining input/output contracts between agents

**When to use**:
- Designing contracts for new workflows
- Understanding contract structure patterns
- Defining agent input/output schemas

**Note**: This is a **pattern guide**, not workflow-specific. For Specs workflow contracts, see `specs-workflow-orchestrator.agent.md`.

## Agent File Structure Requirements

### Required Sections (in order)

1. **YAML Frontmatter** (use `standard-header.template.md`)
2. **Purpose & Persona** - Brief, factual description
3. **Focus Areas** - Bullet list of key responsibilities
4. **Scope** - What this agent operates over
5. **Inputs/Outputs** - Clear contract definition
6. **Core Workflow** - Numbered steps, actionable
7. **Pre-Output Validation Gate** (if applicable - use `validation-gate.template.md`)
8. **User Interaction Policy** - Automation vs. confirmation rules
9. **Error Handling & Rules** - Reference `error-handling-guidelines.md`
10. **Output Format** - Examples of success/failure outputs
11. **Workspace Policy References** - Links to relevant instruction files

### Optional Sections

- **Handoffs** (in frontmatter) - For agent-to-agent workflows
- **Example Snippets** - Generic examples only (NO real ticket references)
- **Constraints** - Additional limitations or guardrails

## Forbidden Practices

### ❌ DO NOT: Include Real Ticket/Example References

**WRONG**:
```markdown
### Example: HON-35734

In ticket HON-35734, we discovered that...
```

**CORRECT**:
```markdown
### Example Pattern

When analyzing a feature request that mentions backend changes...
(Use generic, representative examples only)
```

**Rationale**: Real examples should be in training materials, not production agent files.

### ❌ DO NOT: Duplicate Template Content Inline

**WRONG**:
```markdown
## 8. Pre-Output Validation Gate

### 🚨 CRITICAL: Swagger/OpenAPI Validation is REQUIRED

**This gate MUST be passed before outputting Technical Context...**

[95 lines of inline validation logic]
```

**CORRECT**:
```markdown
## 8. Pre-Output Validation Gate

See `.github/agents/_shared/validation-gate.template.md` for detailed validation patterns.

### Quick Validation Checklist
[Only variant-specific items here]
```

**Rationale**: Updates to validation logic would require changing multiple files.

### ❌ DO NOT: Create Agent-Specific Error Handling

**WRONG**:
```markdown
## Error Handling

If tool X fails:
1. Try alternative Y
2. Fallback to Z
3. Return partial results
```

**CORRECT**:
```markdown
## Error Handling & Rules

See `.github/agents/_shared/error-handling-guidelines.md` for standard patterns.

**Agent-Specific Exceptions**:
- Tool X failure: [specific fallback for this agent only]
```

**Rationale**: Consistent error handling across all agents.

### ❌ DO NOT: Hardcode Subagent Invocations

**WRONG**:
```markdown
runSubagent({
  description: "Backend Service Discovery",
  prompt: "Analyze swagger for service X..."
})
```

**CORRECT**:
```markdown
See `.github/agents/_shared/subagent-invocation-guide.md` for proper invocation patterns.

**For this agent**: Call Backend Service Discovery when [specific condition].
```

**Rationale**: Invocation patterns may evolve; template provides canonical examples.

## Creating New Agents

### Checklist

- [ ] Copy `standard-header.template.md` for frontmatter structure
- [ ] Consult `agent-style-guide.md` for writing tone
- [ ] Use `validation-gate.template.md` if agent produces Technical Context
- [ ] Reference `error-handling-guidelines.md` in error section
- [ ] Reference `subagent-invocation-guide.md` if calling other agents
- [ ] Include only generic examples (NO real ticket references)
- [ ] Add to appropriate workflow (e.g., `create-specs.prompt.md`)
- [ ] Document in `AGENTS.md` if it's a user-facing agent

### Template Usage Decision Tree

```
Does agent produce Technical Context for Specs Writer?
├─ YES → Include validation-gate.template.md reference
└─ NO  → Skip validation gate

Does agent call other agents via runSubagent()?
├─ YES → Include subagent-invocation-guide.md reference
└─ NO  → Skip subagent guidance

Does agent have unique error handling?
├─ YES → Reference error-handling-guidelines.md + document exceptions
└─ NO  → Reference error-handling-guidelines.md only
```

## Modifying Existing Agents

### Before Making Changes

1. **Check for template availability**:
   ```bash
   ls .github/agents/_shared/
   ```

2. **Identify duplicated content**:
   - Is this logic already in a template?
   - Would this change affect multiple agents?

3. **Choose approach**:
   - **Option A**: Update template if change applies to all agents
   - **Option B**: Add variant-specific section if unique to this agent

### Refactoring Checklist

- [ ] Remove inline content that duplicates templates
- [ ] Replace with template reference + variant-specific notes
- [ ] Verify all template references are correct
- [ ] Test agent behavior hasn't changed
- [ ] Update any workflows that depend on this agent

### Example Refactoring

**Before** (Inline, 95 lines):
```markdown
## 8. Pre-Output Validation Gate

### 🚨 CRITICAL: Swagger/OpenAPI Validation is REQUIRED

[Full inline validation logic with examples]
```

**After** (Template reference, 35 lines):
```markdown
## 8. Pre-Output Validation Gate

See `.github/agents/_shared/validation-gate.template.md` for detailed validation patterns.

### Quick Validation Checklist
[Variant-specific items only]
```

## Validation Before Commit

Before committing agent changes:

```bash
# Check for real example references
grep -r "HON-\|PROJ-\|TICKET-" .github/agents/*.agent.md

# Verify template references exist
grep -r "validation-gate.template\|subagent-invocation-guide\|error-handling-guidelines" .github/agents/*.agent.md

# Check for duplicated validation logic (should be minimal)
grep -c "CRITICAL: Swagger" .github/agents/*.agent.md
```

**Expected results**:
- ✅ No real ticket references (HON-, PROJ-, etc.)
- ✅ Template references present in all relevant agents
- ✅ Minimal duplication of validation logic

## Template Maintenance

### When to Update Templates

- Multiple agents need the same new validation rule
- Error handling pattern discovered that should be universal
- Invocation pattern needs to change for all subagent calls

### Template Update Procedure

1. **Update template** in `.github/agents/_shared/`
2. **Verify all references** - agents automatically get new behavior
3. **Test workflows** - ensure no regressions
4. **Document change** in template file's changelog section (if present)

### Template Versioning

Templates do NOT use versions - they are living documents. All agents referencing a template automatically adopt changes.

**Implication**: Breaking changes to templates require careful testing across all agents.

## Common Patterns

### Pattern 1: Variant-Specific Validation

When creating a specialized agent variant (e.g., Epic, Spike):

```markdown
## N. Pre-Output Validation Gate ([Variant Name])

See `.github/agents/_shared/validation-gate.template.md` for base validation.

### [Variant]-Specific Additions
- Additional check 1
- Additional check 2

### Validation Failures
[Variant-specific failures that extend the base template]
```

### Pattern 2: Conditional Template Usage

```markdown
## Backend Service Discovery

**When backend services are involved**:
See `.github/agents/_shared/subagent-invocation-guide.md` for Backend Service Discovery invocation.

**When frontend-only**:
Skip backend discovery; document "No backend services involved" explicitly.
```

### Pattern 3: Template + Local Examples

```markdown
See `.github/agents/_shared/validation-gate.template.md` for validation patterns.

**For this agent specifically**:
- Example 1: [Generic scenario without real ticket numbers]
- Example 2: [Generic pattern demonstration]
```

## FAQ

### Q: Can I add examples to agent files?

**A**: Yes, but use **generic** examples only. Never reference real tickets (HON-35734, PROJ-123, etc.). Use placeholder names like "Feature X" or "Service Y".

### Q: What if a template doesn't fit my agent?

**A**: 
1. Check if template needs updating for general use
2. If agent truly unique, document why template doesn't apply
3. Reference template for relevant parts, add custom section for unique logic

### Q: How do I know if content should be in a template?

**A**: Ask these questions:
- Will 3+ agents need this logic?
- Is this a pattern that should be consistent?
- Would updating this logic require changing multiple files?

If YES to any → Consider creating/updating template.

### Q: Can templates reference other templates?

**A**: Yes. Example: `validation-gate.template.md` can reference `error-handling-guidelines.md`.

## Summary

| Rule | Why |
|------|-----|
| Use templates instead of inline content | Single source of truth, easier maintenance |
| No real ticket references in agents | Examples should be generic and reusable |
| Reference templates by path | Auto-update when template changes |
| Add only variant-specific content | Keep agents focused, templates handle common logic |
| Validate before commit | Ensure compliance with template standards |

**Remember**: Agent files should be **thin wrappers** around templates with **variant-specific customizations** only.
