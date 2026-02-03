---
agent: 'Specs Workflow Orchestrator'
tools: ['agent', 'read/readFile', 'edit/createFile', 'mcp-atlassian/jira_get_issue', 'mcp-atlassian/jira_add_comment', 'nx-mcp-server/*']
description: 'Generate implementation-ready Specs from Jira tickets using the multi-agent orchestrator'
---

# Create Specs

Generate a comprehensive Specification (Spec) document from a Jira ticket using the multi-agent Specs Workflow Orchestrator.

## Command Usage

```
/create-specs <JIRA_TICKET_KEY> [flags]
```

**Examples**:

```bash
# Standard usage - creates spec, prompts before push
/create-specs HON-123

# Auto-push without confirmation
/create-specs HON-123 --push

# Epic with suggested child tickets
/create-specs HON-456 --create-children

# Dry run - generate locally, no git/Jira operations
/create-specs HON-789 --dry-run
```

## Workflow Overview

The orchestrator coordinates a team of specialized agents to transform a Jira ticket into a committed Spec file:

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│    Jira     │───▶│   Route &   │───▶│    Tech     │───▶│   Specs     │───▶│   Angular   │───▶│     Git     │
│   Analyst   │    │   Validate  │    │  Researcher │    │   Writer    │    │  Reviewer   │    │  Operator   │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
       │                  │                  │                  │                  │                  │
       ▼                  ▼                  ▼                  ▼                  ▼                  ▼
  Requirement        Issue Type         Technical            Spec File         Quality           Branch +
    Brief              Routing           Context                               Score              Commit
```

See [specs-workflow-orchestrator.agent.md](../agents/specs-workflow-orchestrator.agent.md) for detailed workflow implementation.

## Flags & Options

| Flag | Description | Default |
|------|-------------|---------|
| `--push` | Skip push confirmation, auto-push to remote | `false` (confirm) |
| `--create-children` | (Epics only) Include machine-readable child ticket suggestions | `false` |
| `--dry-run` | Generate spec locally, skip git and Jira operations | `false` |

## Output Files

The workflow produces exactly **one Spec file** in the repository root:

| Issue Type | Spec Filename | Template |
|------------|---------------|----------|
| Epic | `SPEC-{KEY}-Epic.md` | Epic roadmap with milestones |
| Spike | `SPEC-{KEY}-Spike.md` | Research document with experiments |
| Story/Task/Bug | `SPEC-{KEY}-Plan.md` | Implementation specification |

## Routing

Issue type determines which agent variants are used:

| Issue Type | Tech Researcher | Specs Writer |
|------------|-----------------|--------------|
| `Epic` | `tech-researcher-epic` | `specs-writer-epic` |
| `Spike` | `tech-researcher-spike` | `specs-writer-spike` |
| `Story` | `tech-researcher` | `specs-writer` |
| `Task` | `tech-researcher` | `specs-writer` |
| `Bug` | `tech-researcher` | `specs-writer` |

## Quality Gates

### Validation Checkpoints

1. **Issue Type Validation** (Step 1.5): `issueType` must be extracted and valid
2. **Backend Service Validation** (Step 2): If backend services required, Swagger documentation must be present
3. **Spec Quality Validation** (Step 5): Quality score determines workflow outcome

**User Interaction**: If backend validation fails, the workflow pauses and asks whether to continue without verified backend contracts or stop and apply remediation.

### Quality Score Buckets

| Score | Bucket | Action |
|-------|--------|--------|
| ≥ 80 | ✅ Proceed | High quality, ready for review |
| 60-79 | ⚠️ Iterate | Apply improvements (max 2 cycles) |
| < 60 | ❌ Abort | Requires human review |

## Expected Output

On successful completion:

```markdown
✅ Specs Generation Complete

**Ticket**: HON-123
**Issue Type**: Story
**Branch**: feature/HON-123
**Spec File**: SPEC-HON-123-Plan.md
**Quality Score**: 85/100
**Complexity**: Medium
**Risk**: Low

**View Branch**: https://bitbucket.example.com/projects/MP/repos/mepworkspace/browse?at=refs/heads/feature/HON-123

### Next Steps
1. Review the Specs in the branch
2. Discuss in grooming/planning session
3. Begin implementation once approved
```

## Error Handling

The orchestrator handles errors at each step:

- **Jira errors**: Verify ticket key and MCP server configuration
- **Routing errors**: Ensure Jira ticket has valid issue type
- **Backend validation errors**: Verify dev environment services are accessible
- **Backend validation override**: If you choose to continue, the spec is generated with a clear “backend validation skipped” warning and manual API review required
- **File creation errors**: Check write permissions
- **Git errors**: Resolve conflicts or stash unrelated changes

See [error-handling-guidelines.md](../agents/_shared/error-handling-guidelines.md) for detailed error patterns.

## Workspace Policy References

- [nx.instructions.md](../instructions/nx.instructions.md) — Nx layering and naming conventions
- [security.instructions.md](../instructions/security.instructions.md) — Security checklist
- [specs-workflow-orchestrator.agent.md](../agents/specs-workflow-orchestrator.agent.md) — Orchestrator implementation, state schema, and agent contracts

## Agent References

| Agent | Purpose |
|-------|---------|
| [jira-analyst](../agents/jira-analyst.agent.md) | Extract requirements from Jira |
| [tech-researcher](../agents/tech-researcher.agent.md) | Technical planning (Story/Task/Bug) |
| [tech-researcher-epic](../agents/tech-researcher-epic.agent.md) | Epic-level planning |
| [tech-researcher-spike](../agents/tech-researcher-spike.agent.md) | Spike research planning |
| [specs-writer](../agents/specs-writer.agent.md) | Generate Spec (Story/Task/Bug) |
| [specs-writer-epic](../agents/specs-writer-epic.agent.md) | Generate Epic Spec |
| [specs-writer-spike](../agents/specs-writer-spike.agent.md) | Generate Spike Spec |
| [git-operator](../agents/git-operator.agent.md) | Branch and commit operations |
| [angular-reviewer](../agents/angular-reviewer.agent.md) | Quality validation |
