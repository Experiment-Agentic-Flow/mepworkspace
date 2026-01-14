---
name: Agent Error Handling Guidelines
description: Standardized error handling patterns across all agents
---

# Error Handling Guidelines for AI Agents

This document provides standardized error handling patterns to eliminate duplication and improve consistency across all PRD generation agents.

## Error Classification

Errors are categorized by type and handling strategy:

### 1. Mandatory Input Errors (HARD STOP)

**When**: Required inputs are missing, invalid, or inaccessible

**Pattern**:

```markdown
## ⚠️ {Process Name} Blocked

**Issue**: {Specific error description}
**Root Cause**: {Why the error occurred}
**Missing Input**: {What was unavailable}

### Required Actions

1. {First remediation step}
2. {Second remediation step}
3. {Third remediation step}

**Cannot proceed until** {Specific condition is met}.
```

**Examples**:

- Jira ticket not found → Verify ticket key
- Google Docs inaccessible → Check OAuth or document access
- Workspace structure invalid → Verify Nx configuration

### 2. Fallback Errors (CONTINUE WITH NOTES)

**When**: Non-critical data is missing but processing can continue

**Pattern**:

```markdown
⚠️ Partial completion: {Feature description}

**Issue**: {What could not be retrieved}
**Impact**: {How the output is affected}
**Fallback**: {What we did instead}

**Action Required**: {Manual step, if any}
```

**Examples**:

- Backend service discovery unavailable → Document limitation, proceed with plan
- Similar feature reference not found → Note in Technical Context as "manual review needed"
- Optional diagram unavailable → Continue without diagram

### 3. Validation Errors (RETURN FOR ITERATION)

**When**: Generated output fails quality gates

**Pattern**:

```markdown
## ❌ Quality Gate Failure

**Validation Gate**: {Which gate failed}
**Threshold**: {Requirement}
**Current Status**: {Actual value}

### Missing Elements

- [ ] {Missing item 1}
- [ ] {Missing item 2}

### Remediation Steps

1. {Specific fix}
2. {Another fix}

**Resubmit when** all items above are addressed.
```

**Examples**:

- PRD missing security section → Add threat analysis
- Low test coverage → Insufficient unit test specs
- Acceptance criteria not testable → Reword as measurable statements

### 4. Tool Unavailability Errors (DOCUMENT & PROCEED)

**When**: External tools (Jira MCP, git, etc.) are unavailable

**Pattern**:

```markdown
⚠️ Tool unavailable: {Tool name}

**Error**: {Connection/auth error}
**Impact**: {What operation was skipped}
**Manual Alternative**:

```bash
{Command or steps to perform manually}
```

**Continue**: Proceed with other tasks; return to this step when tool is available.

**Examples**:

- Jira API timeout → Provide manual curl commands
- Git operations fail → Document branch name and commit hash for manual push
- MCP server not running → List startup instructions

## Standardized Error Codes

| Code | Category | Severity | Action |
| ------ | ---------- | ---------- | -------- |
| INPUT_MISSING | Mandatory Input | 🔴 HARD STOP | Abort, request input |
| INPUT_INVALID | Mandatory Input | 🔴 HARD STOP | Abort, request correction |
| TOOL_UNAVAIL | Tool Unavailability | 🟡 CONTINUE | Document, provide manual alternative |
| DATA_PARTIAL | Fallback | 🟡 CONTINUE | Proceed, document limitation |
| VALIDATION_FAIL | Validation | 🔴 RETURN | Mark for iteration |
| EXTERNAL_TIMEOUT | Tool Unavailability | 🟡 CONTINUE | Retry or skip |

## Error Handling by Agent

### Jira Analyst

**HARD STOP Errors**:

- Jira client not configured → "Jira MCP server unavailable. See `.github/instructions/create-prd.instructions.md` Step 5"
- Ticket not found → "Jira ticket {key} does not exist. Verify ticket key and try again."
- Google Docs critical extraction failure → See doc extraction skill error handling

**CONTINUE Errors**:

- Partial comment data → "Note: Some comments could not be retrieved. Proceeding with available data."
- Missing attachment → "Referenced attachment unavailable; proceeding with description text."

### Tech Researcher

**HARD STOP Errors**:

- Nx workspace invalid → "Nx configuration error. Run `npx nx graph` to validate workspace."
- Requirement Brief unavailable → "Requirement Brief not provided. Tech Researcher cannot proceed."

**CONTINUE Errors**:

- File path doesn't exist yet → "Annotate as 'to be created' with justification"
- Similar implementation reference not found → "No reference implementation found; document as 'manual review needed'"

### PRD Writer

**VALIDATION Errors**:

- Missing security section → Quality gate failure; list missing threat vectors
- Low complexity estimate → Warn if <Low/Medium classification lacks technical detail

### Git Operator

**HARD STOP Errors**:

- Unrelated staged changes → "Abort. Unrelated files staged: {list}. Stash changes and retry."
- Auth failure on push → "Git authentication failed. Verify SSH key or credentials."
- Merge conflict → "Cannot auto-resolve. Manual rebase required. Steps: {git commands}"

**TOOL_UNAVAIL Errors**:

- Network timeout → "Git push timeout. Manual command: `git push origin {branch}`"

### Angular Reviewer

**VALIDATION Errors**:

- Risk score >80 → Flag as Critical, list specific violations
- Missing tests for public API → Document which components/services lack coverage

## Escalation Path

1. **Validation Failure** → Return to previous agent or user for iteration
2. **Partial Data** → Continue with fallback; document in "Open Questions"
3. **Tool Unavailable** → Provide manual alternative; document in "Technical Context"
4. **HARD STOP** → Abort workflow; provide explicit remediation steps

## Error Message Template

Every error message must include:

```markdown
⚠️/❌ {Severity Icon} {Error Category}: {Brief Title}

**Issue**: {What went wrong - specific, not generic}
**Root Cause**: {Why it happened}
**Impact**: {How the user is affected}

### Remediation

{Specific, actionable steps}

**Next Steps**: {What to do after fixing}
```

**DO NOT**:

- Generic "An error occurred"
- Blame the user without context
- Omit the remediation steps
- Nest errors (one error per message block)

## Example Error Handling

**Before** (Inconsistent):

``` markdown
Error: File not found.
```

**After** (Standardized):

```markdown
⚠️ Fallback Applied: Backend Service Reference

**Issue**: Swagger spec file `libs/hcui/estimate/api/swagger.json` does not exist
**Root Cause**: Backend service discovery skipped this path
**Impact**: API DTOs will be marked as "manual review needed" in Technical Context

### Remediation

1. Verify service is documented in `tokens.ts`
2. Fetch Swagger spec manually from backend team
3. Add to Technical Context "Backend Service Dependencies" section

**Next Steps**: Continue PRD generation; review API section before finalizing.
```
