---
description: Standardized Backend Service Discovery Invocation Pattern
applyTo: tech-researcher, tech-researcher-epic, tech-researcher-spike
---

# Backend Service Discovery Invocation Pattern

## When to Invoke

This step is **REQUIRED** for features that involve:
- Data read/write operations to backend APIs
- DTO/schema modifications
- New data models or entity types
- Database migrations or schema updates
- Changes to API request/response structures

**Skip this step** for UI-only changes, styling, routing, or component refactoring without data layer changes.

## Invocation Template

```typescript
runSubagent({
  description: "Backend Service Discovery",
  prompt: `Discover backend services required for: {FEATURE_DESCRIPTION}.
           
Affected libraries: {LIST_OF_AFFECTED_LIBS}

Return a complete "Backend Service Dependencies" section with:
- Service names and versions
- Environment-specific URLs (dev/stg/prod)
- Relevant endpoints (path, method, request/response schemas)
- Authentication requirements (token type, scopes)
- Data models/DTOs from Swagger specs (exact field names and types)
- Sample request/response examples

{VARIANT_SPECIFIC_INSTRUCTIONS}`
})
```

## Variant-Specific Instructions

### Story / Task (Default)

No special instructions. Apply standard template above.

### Epic

Add to prompt:

```
Include services across ALL milestone phases:
- Identify which services are needed per milestone
- Flag any service dependency that blocks milestone progression
- Include any schema evolution needed across milestones
```

### Spike

Add to prompt:

```
Include sample request/response examples for validation:
- Provide curl commands or test payloads for each endpoint
- Include example data models with real field values (not placeholders)
- Specify authentication setup for experiments (dev environment credentials)
- Document any rate limits or quotas affecting spike experiments
```

## Integration Points

1. **Insert in Workflow**: Add as Step 2.5 in tech-researcher agents (after Nx workspace analysis, before impact analysis)
2. **Embed Output**: Include entire returned "Backend Service Dependencies" section verbatim in Technical Context
3. **On Success**: Proceed to next step; section becomes reference for developers
4. **On Unavailability**: Document the limitation with error details; flag as requiring manual API documentation review; proceed to PRD Writer with limitation note

## Error Handling

**If Backend Service Discovery Agent Cannot Run**:

```markdown
## ⚠️ Backend Service Discovery Limitation

**Status**: Automated discovery unavailable

**Reason**: {specific error - network, auth, service unavailable, etc.}

**Mitigation**:
1. Manual step required: Review API documentation at {service_url}
2. Extract following information and add to Backend Service Dependencies section:
   - Endpoint paths and HTTP methods
   - Request/response schema definitions
   - Authentication requirements
3. Continue to PRD Writer with manual documentation

**Flag**: Backend services not fully documented; developer must validate during implementation
```

## Output Validation

**Required fields in returned "Backend Service Dependencies" section**:

- ✅ Service name and version
- ✅ URLs for each environment (dev/stg/prod) - NOT placeholders
- ✅ Endpoint paths with HTTP method - NOT generic descriptions
- ✅ Request/response schemas from Swagger spec - NOT templated `{field}: {type}`
- ✅ Authentication type and scope - MUST reference Swagger `securityDefinitions`
- ✅ Data model field names and types - MUST match Swagger spec exactly

**If any field missing or templated**: Do NOT consider discovery complete. Flag as incomplete and continue with manual documentation requirement noted.

## Reference

- Backend Service Discovery Agent: `.github/agents/backend-service-discovery.agent.md`
- Skills: `.github/skills/backend-service-discovery/SKILL.md`
