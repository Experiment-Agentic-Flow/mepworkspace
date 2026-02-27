---
name: Validation Gate Template
description: Reusable validation pattern for technical context before Specs generation
---

# Validation Gate Template

> **📊 Workflow Context**  
> This validation gate is part of the RESEARCH → GENERATE transition checkpoint.  
> See [state-transition-diagram.md](./state-transition-diagram.md) for complete workflow visualization.

Use this template in Step 7 of tech-researcher agents to ensure no assumptions about backend services before Specs generation.
For all other validation gates and scoring, refer to `.github/skills/specs-validation/SKILL.md`.

## Purpose

Validate that Technical Context contains all required information and real (non-assumed) data before proceeding to the Specs Writer. This prevents fabricated API documentation and ensures developers have accurate implementation guidance.

## Validation Gate - [AGENT_NAME]

**Purpose**: Ensure backend service documentation is accurate and complete

**Execute this check**: Review the Technical Context document produced in steps 1-6

**Validation Criteria**:

✅ **If feature REQUIRES backend services** (reads/writes data, modifies DTOs, adds models, changes schemas):

- "Backend Service Dependencies" section MUST be present in Technical Context
  - Section MUST contain real Swagger data:
    - ✅ Service URLs are actual endpoints (not placeholders like `{baseUrl}`)
    - ✅ Schemas show actual field names and types from Swagger spec (not `{field}: {type}`)
    - ✅ Endpoints reference actual Swagger paths and methods
    - ✅ Authentication details match Swagger `securityDefinitions`
  - If Swagger fetch failed: MUST be documented as blocker with error details and manual review flag

✅ **If feature does NOT require backend services** (UI-only changes, routing, styling, component refactoring):

- No backend validation required
- Proceed directly to Specs Writer

**Validation Failures** (ABORT if any occur):

❌ Backend service required but "Backend Service Dependencies" section missing
❌ Section contains templated/assumed data instead of real Swagger output (e.g., `{endpoint}: {method}`)
❌ Endpoint paths or schemas appear fabricated (generic names, no Swagger reference, placeholder syntax)
❌ Swagger fetch failed but NOT documented as blocker with error recovery steps

**On Validation Failure**:

1. **STOP**: Do NOT proceed to the Specs Writer
2. **Report**: Output validation failure report (see template below)
3. **Escalate**: Indicate that backend API documentation must be obtained before the Specs can be generated
4. **Exit**: Return control to user with specific remediation steps

**Optional User Decision Path (When orchestrator supports interaction)**:

- **Pause** and ask the user whether to continue without verified backend contracts.
- If the user **continues**, mark validation as **skipped** with explicit warnings and capture:
  - attempted Swagger URLs
  - failure reason (e.g., auth, DNS, 404, SSL)
  - timestamp and owner
- If the user **stops**, end the workflow with the remediation steps above.

**On Validation Success**: Proceed to handoff to the Specs Writer

## Validation Failure Report Template

```markdown
## ⚠️ Technical Context Validation Failed

**Issue**: Backend services required but documentation is incomplete or unreliable

### Missing/Invalid Sections

- ❌ {Specific validation failure with line reference}
- ❌ {Another failure with example of problematic data}
- ❌ {Third failure with suggested fix}

### Examples of Invalid Data

**❌ INVALID (Templated)**:

```markdown
- **Request Schema**: `{field}: {type}`
- **Endpoint**: `{service_url}/api/{resource}`
```

**✅ VALID (Real Swagger Data)**:

```markdown
- **Request Schema**: `exportFormat: string (enum: 'PDF', 'XLSX', 'JSON')`
- **Endpoint**: `https://api.dev.trimble.com/v2/estimates/export`
```

### Required Actions

1. Re-run Backend Service Discovery Agent with proper service URLs
2. Verify dev environment services are accessible
3. Obtain manual API documentation if automated fetch fails
4. Include Swagger reference links in Technical Context

### Cannot Proceed

**Blocking Issue**: Backend APIs are not properly documented

**Next Steps**:

- [ ] Contact backend team for API documentation
- [ ] Verify Swagger/OpenAPI spec availability
- [ ] Update Technical Context with real API data
- [ ] Re-run validation gate

**Cannot proceed to Specs generation until backend APIs are properly documented.**
