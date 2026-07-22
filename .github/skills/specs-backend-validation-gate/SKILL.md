---
name: specs-backend-validation-gate
description: Backend-specific validation gate for Technical Context before Spec generation.
---

# Backend Validation Gate

This skill is backend-validation specific for the RESEARCH → GENERATE checkpoint.
For global validation gates and scoring, use `.github/skills/specs-validation/SKILL.md`.

## Purpose

Validate that Technical Context includes real backend dependency evidence when backend work is required.

## Validation Criteria

### If backend services are required

Technical Context must include **Backend Service Dependencies** with:

- Real service URLs (no placeholders)
- Real endpoint paths/methods from Swagger/OpenAPI
- Real schema fields and types
- Auth details aligned with API spec

If Swagger fetch failed, document blocker details and manual review path.

### If backend services are not required

Backend validation is skipped and workflow can proceed.

## Validation Failure Conditions

- Backend required but dependency section missing
- Placeholder/fabricated endpoint or schema data
- Swagger fetch failed without blocker + remediation details

## On Validation Failure

1. Stop progression to Specs Writer.
2. Return a validation report with exact missing/invalid items.
3. Provide remediation steps (re-run discovery, verify service access, attach API evidence).

## Canonical Four-Branch Gate

All three Specs Writers and the Specs Workflow Orchestrator run this logic at the RESEARCH → GENERATE checkpoint:

| Condition                                                                  | Action                                                                                                                                                                                                                                                                                          |
| -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Backend NOT required                                                       | Skip gate — proceed normally                                                                                                                                                                                                                                                                    |
| Backend required AND real Swagger/OpenAPI URLs present in CONTEXT          | Proceed normally — `backendValidationPassed: true`                                                                                                                                                                                                                                              |
| Backend required AND Swagger missing AND `backendValidationOverride: true` | Proceed with warning banner in SPEC: `> ⚠️ Backend validation was skipped — API contracts require manual review before implementation.` Set `backendValidationDecision: continue`                                                                                                               |
| Backend required AND Swagger missing AND no override                       | PAUSE workflow. Prompt user: "Backend validation failed. Continue with limitations? (continue/stop)". If continue → set `backendValidationOverride: true`, `backendValidationDecision: continue`, capture notes. If stop → `backendValidationDecision: stop`, terminate with remediation report |

**Unavailability policy** (service unreachable / fetch timed out — NOT fabricated data):
Document as a blocker note in CONTEXT and proceed. The gate does NOT hard-stop on transient unavailability; hard-stop is reserved for fabricated or undocumented endpoints. The orchestrator surfaces the limitation to the user.

## State Fields

These fields are written to workflow state by the orchestrator. Canonical names:

```yaml
backendServicesRequired: true | false | pending
backendValidationPassed: true | false | pending
backendValidationOverride: true | false # also written to SPEC frontmatter
backendValidationDecision: continue | stop | pending
backendValidationNotes: { string | null }
```

`backendValidationOverride` is the canonical field name. It is written to both workflow state AND the SPEC file's YAML frontmatter (see `specs-workflow-routing/SKILL.md` for the frontmatter schema).

## Optional User Override Path

If orchestrator interaction is enabled:

- Ask whether to continue without verified backend contracts.
- If continue, record override metadata and warnings.
- If stop, terminate with remediation report.
