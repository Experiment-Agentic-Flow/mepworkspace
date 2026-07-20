---
name: backend-service-discovery
description: Automatically discovers backend services from tokens.ts files, fetches real Swagger/OpenAPI specifications, and extracts API endpoints, schemas, and authentication for accurate Specs documentation. Use when documenting backend API dependencies, analyzing data model changes, or planning service integrations.
---

# Backend Service Discovery

**⚠️ IMPORTANT**: This skill provides domain knowledge for backend service discovery. The actual discovery workflow is implemented by the dedicated **Backend Service Discovery Agent** (`.github/agents/backend-service-discovery.agent.md`).

This documentation serves as a reference for understanding the service architecture, token patterns, and environment configurations used in the workspace.

## Agent Integration

The **Backend Service Discovery Agent** (`backend-service-discovery.agent.md`) automates the complete discovery workflow:

- Invoked by all Tech Researcher variants via `runSubagent`
- Handles token resolution, Swagger fetching, schema extraction
- Outputs formatted "Backend Service Dependencies" sections
- Validates real Swagger data vs. assumptions

**Tech researchers should invoke the agent, not duplicate logic from this skill.**

## ⚠️ REQUIRED: Always Use Real Swagger Data

**CRITICAL: NEVER MAKE ASSUMPTIONS about backend services.**

When working with components that require backend services:

- ❌ **DO NOT** assume endpoint paths, HTTP methods, or parameters
- ❌ **DO NOT** template or fabricate request/response schemas
- ❌ **DO NOT** guess authentication requirements
- ❌ **DO NOT** assume data model structures or field types
- ❌ **DO NOT** infer API contracts from frontend code alone

- ✅ **ALWAYS** fetch the real Swagger/OpenAPI specification from the running service
- ✅ **ALWAYS** validate the Swagger response is valid JSON
- ✅ **ALWAYS** extract exact schemas, not approximations
- ✅ **If Swagger fetch fails**: Document as a blocker and request manual API documentation rather than guessing

**Every API detail must come from the actual service specification.** Assumptions lead to incorrect Specs and failed implementations.

## When to Use This Skill

This skill provides domain knowledge for:

- Understanding token factory patterns in the workspace
- Resolving PLATFORM_SERVICES_URI by environment
- Mapping service paths to base URLs
- Identifying Swagger endpoint conventions
- Understanding HCUI platform service architecture

**For actual backend discovery**: Invoke the Backend Service Discovery Agent.

---

## Architecture Reference

The following sections provide domain knowledge about the workspace's backend service architecture. This information is used by the Backend Service Discovery Agent during automated discovery.

### Step 1: Identify Affected Apps

From the Requirement Brief, determine which apps are impacted by the feature (e.g., `hcui`, `livecount`).

### Step 2: Locate tokens.ts Files

Search for `tokens.ts` files in feature libraries. They may be at different nesting levels depending on the app structure:

```bash
# Search patterns to try
libs/{domain}/**/tokens.ts
libs/{domain}/*/*/tokens.ts
apps/{app}/**/tokens.ts
apps/{app}/src/**/tokens.ts

# Example locations (HCUI)
libs/hcui/closeout/tokens.ts
libs/hcui/takeoff/tokens.ts
libs/hcui/mcaa/tokens.ts
libs/shared/estimating/estimates/tokens.ts
libs/shared/platform/tokens.ts

# Note: Tokens may be at feature root or nested in data-access/feature folders
# Always search recursively to ensure no services are missed
```

### Step 3: Extract Service URLs via Token Factory Pattern

Tokens use dynamic factories that compose `PLATFORM_SERVICES_URI` (base) + service path. Look for this pattern:

```typescript
// Example from libs/hcui/closeout/tokens.ts
export const CLOSEOUT_CONFIG_BASE_URI = new InjectionToken<string>('CLOSEOUT_CONFIG_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const platformServicesURI = inject(PLATFORM_SERVICES_URI);
    const serviceHostOverrideURI = inject(CLOSEOUT_CONFIG_HOST_URI_OVERRIDE);
    return `${serviceHostOverrideURI || platformServicesURI + '/closeouts'}`;
  },
});
```

**Extract Key Components**:

- **Token name**: `CLOSEOUT_CONFIG_BASE_URI`
- **Service path**: `/closeouts` (from the string literal in factory)
- **Override support**: `CLOSEOUT_CONFIG_HOST_URI_OVERRIDE` (allows runtime URL override)
- **Base factory**: `PLATFORM_SERVICES_URI` (resolves per environment)

**Important**: The final URL is constructed at runtime using `PLATFORM_SERVICES_URI` factory, which resolves differently per environment (see Step 3.5 below).

### Step 3.5: Resolve PLATFORM_SERVICES_URI by Environment

The `PLATFORM_SERVICES_URI` token is itself a factory that resolves based on `ENVIRONMENT_TYPE` and `ENVIRONMENT_REGION`:

**From** `libs/shared/platform/tokens.ts`:

```typescript
export const PLATFORM_SERVICES_URI = new InjectionToken<string>('PLATFORM_SERVICES_URI', {
  factory: () => {
    const env = inject(ENVIRONMENT_TYPE); // 'dev' | 'stg' | 'prod'
    const region = inject(ENVIRONMENT_REGION); // 'NA' | 'EU'
    if (env === 'prod' && region === 'EU') {
      return 'https://euservices.trimbleplatform.com';
    } else {
      return platformServicesNaTokenFactory(); // see below
    }
  },
});
```

**Environment Mapping**:

| Environment | Region | Base URL                                     |
| ----------- | ------ | -------------------------------------------- |
| `dev`       | N/A    | `https://dev-services.trimbleplatform.ninja` |
| `stg`       | N/A    | `https://stg-services.trimbleplatform.ninja` |
| `prod`      | NA     | `https://services.trimbleplatform.com`       |
| `prod`      | EU     | `https://euservices.trimbleplatform.com`     |

**Resolved Service URLs Example**:

For `CLOSEOUT_CONFIG_BASE_URI` with path `/closeouts`:

- **Dev**: `https://dev-services.trimbleplatform.ninja/closeouts`
- **Stg**: `https://stg-services.trimbleplatform.ninja/closeouts`
- **Prod-NA**: `https://services.trimbleplatform.com/closeouts`
- **Prod-EU**: `https://euservices.trimbleplatform.com/closeouts`

### Step 4: Construct Swagger Endpoint

Once you have the resolved base URL, try these Swagger patterns in order:

1. `{baseUrl}/swagger/v1/swagger.json` (ASP.NET Core default - **MOST COMMON**)
2. `{baseUrl}/swagger/index.html`
3. `{baseUrl}/swagger.json`
4. `{baseUrl}/openapi.json`
5. `{baseUrl}/api-docs`

**HCUI Platform Services Consistency**: All HCUI platform services (Estimate Data, Closeout, MCAA, etc.) use `/swagger/v1/swagger.json` endpoint.

Example:

```text
Base URL: https://dev-services.trimbleplatform.ninja/estimatedata
Swagger URL: https://dev-services.trimbleplatform.ninja/estimatedata/swagger/v1/swagger.json
```

### Step 5: Fetch Swagger Specification (with Authentication)

Use HTTP GET to retrieve the Swagger spec:

```bash
curl -H "Authorization: Bearer {token}" \
  https://dev-services.trimbleplatform.ninja/estimatedata/swagger/v1/swagger.json
```

**Validation**:

- ✅ Response is valid JSON
- ✅ Contains `openapi` or `swagger` version field
- ✅ Contains `paths` object with endpoints
- ✅ Contains `components` or `definitions` with schemas

**If validation fails**:

- ❌ **DO NOT** fabricate a fake Swagger spec
- ❌ **DO NOT** assume endpoint structure from frontend code
- ❌ **DO NOT** continue with Specs generation without real data
- ✅ **Document the failure** and mark as blocker requiring manual API documentation

### Step 6: Extract Key Information

From the Swagger spec, extract:

**Service Metadata**:

- Title, version, description
- Base path

**Endpoints** (for each path):

- HTTP method (GET, POST, PUT, DELETE)
- Path (e.g., `/Estimate/list`)
- Operation ID and summary
- Parameters (path, query, header)
- Request body schema
- Response schemas by status code
- Authentication requirements

**Schemas/Models**:

- Data model names (e.g., `EstimateView`, `CopyEstimateRequest`)
- Property types and descriptions
- Required fields

### Step 7: Document in Technical Context

Include in the "Backend Service Dependencies" section of Technical Context:

```markdown
## Backend Service Dependencies

### {Service Name}

- **Apps Using**: `{app1}`, `{app2}`
- **Token**: `{TOKEN_NAME}` (`{propertyName}`)
- **Dev URL**: `{devUrl}`
- **Swagger**: `{swaggerPath}`
- **Version**: `{version}`
- **Authentication**: Bearer Token (required)

**Key Endpoints**:

1. **{METHOD} {path}** - {summary}
   - Request: `{RequestType}`
   - Response: `{ResponseType}`
   - Auth: Required

**Data Models** (from Swagger):

\`\`\`typescript
interface {ModelName} {
{property}: {type}; // {description}
// ... other properties
}
\`\`\`
```

## Expected Output

### Successful Discovery

```json
{
  "name": "Estimate Data Service",
  "app": "hcui",
  "propertyName": "estimateDataURI",
  "devUrl": "https://dev-services.trimbleplatform.ninja/estimatedata",
  "discoveredFrom": "tokens.ts",
  "filePath": "libs/shared/estimating/estimates/tokens.ts",
  "swagger": {
    "success": true,
    "swaggerUrl": "https://dev-services.trimbleplatform.ninja/estimatedata/swagger/v1/swagger.json",
    "version": "1.0",
    "endpoints": [
      {
        "path": "/Estimate",
        "method": "POST",
        "summary": "Create new estimate",
        "requestBody": { "$ref": "#/components/schemas/EstimateView" },
        "responses": {
          "200": { "$ref": "#/components/schemas/EstimateView" }
        }
      }
    ],
    "schemas": {
      "EstimateView": {
        "type": "object",
        "properties": {
          "id": { "type": "string" },
          "name": { "type": "string" }
        }
      }
    }
  }
}
```

### Swagger Fetch Failed

```json
{
  "name": "Unknown Service",
  "devUrl": "https://example.com/api",
  "swagger": {
    "success": false,
    "error": "404 Not Found",
    "triedPatterns": ["/swagger/v1/swagger.json", "/swagger.json", "/openapi.json"]
  },
  "manualReviewRequired": true
}
```

## Common Issues & Solutions

### Issue: No Services Found

**Solution**: Verify `tokens.ts` files exist in data-access libraries. Check naming patterns match `*_URI`, `*_BASE_URI`, `*ServiceUrl`.

### Issue: Swagger 404

**Solution**: Try accessing Swagger URL in browser. Check if service exposes Swagger at different path. Some services may require authentication.

### Issue: Swagger 401/403

**Solution**: Set `BACKEND_SERVICE_AUTH_TOKEN` environment variable with valid Bearer token.

### Issue: Model Changes Not Detected

**Solution**: Always run this skill when:

- Feature modifies existing DTOs/interfaces
- Feature adds new data models
- API request/response schemas change
- Database schema migrations occur

**CRITICAL**: Do NOT make assumptions about API contracts. If backend service discovery is triggered and you cannot fetch Swagger:

1. **Document the blocker**: State which service, attempted URLs, error messages
2. **Mark for manual review**: Flag in Technical Context as "Backend API Documentation Required"
3. **Do NOT proceed**: Do not template fake endpoints or schemas
4. **Escalate**: Request actual API documentation from backend team before continuing Specs

**Remember**: One wrong assumption about an API contract can invalidate the entire Specs.

## Token Factory Pattern (HCUI Pattern)

HCUI apps use a consistent token factory pattern for service discovery:

```typescript
// Pattern 1: Simple service with override
export const SERVICE_NAME_BASE_URI = new InjectionToken<string>('SERVICE_NAME_BASE_URI', {
  providedIn: 'root',
  factory: () => {
    const base = inject(PLATFORM_SERVICES_URI);
    const override = inject(SERVICE_NAME_HOST_URI_OVERRIDE);
    return `${override || base + '/service-path'}`;
  },
});

export const SERVICE_NAME_HOST_URI_OVERRIDE = new InjectionToken<string>('SERVICE_NAME_HOST_URI_OVERRIDE', {
  providedIn: 'root',
  factory: () => '', // Empty string allows fallback to base
});

// Pattern 2: Service with SignalR hub
export const SERVICE_SAGA_HUB_HOST_URI_BASE = new InjectionToken<{ hubName: string; url: string }>(
  'SERVICE_SAGA_HUB_HOST_URI_BASE',
  {
    providedIn: 'root',
    factory: () => {
      const base = inject(PLATFORM_SERVICES_URI);
      const override = inject(SERVICE_HUB_HOST_URI_OVERRIDE);
      return {
        hubName: 'MyHub',
        url: `${override || base + '/service-path'}/hub-path`,
      };
    },
  }
);
```

**Key Benefits**:

- ✅ Single source of truth: `PLATFORM_SERVICES_URI` factory
- ✅ Environment-aware: Automatically resolves per dev/stg/prod/region
- ✅ Override support: Each service allows `*_HOST_URI_OVERRIDE` for local testing
- ✅ Type-safe: Tokens are strongly typed InjectionTokens

## Integration with Tech Researcher

This skill is **REQUIRED** in Step 2.5 of the Tech Researcher workflow:

```markdown
2.5. Backend Service Discovery (REQUIRED):

- Inspect tokens.ts files recursively for service URLs
- Understand token factory pattern and PLATFORM_SERVICES_URI resolution
- Resolve service URLs for the target environment (dev/stg/prod)
- Fetch real Swagger specifications from resolved URLs
- Extract endpoints and schemas from Swagger
- Document all services in Technical Context
```

**Trigger conditions**:

- Any feature that reads/writes backend data
- Data model or DTO changes
- New API endpoint integration
- Service migration or versioning
- Understanding existing service dependencies

## Examples

See `examples/` directory for real Swagger outputs:

- [hcui-estimatedata.json](./examples/hcui-estimatedata.json) - Full Estimate Data Service spec with endpoints and schemas
- [livecount-estimatedata.json](./examples/livecount-estimatedata.json) - Service catalog summary

**Problem**: Getting 401/403 when fetching Swagger

**Solutions**:

- Set `BACKEND_SERVICE_AUTH_TOKEN` environment variable
- Verify token is valid and not expired
- Check token has correct format: `Bearer <token>`
- Some services may require specific scopes or permissions

### Timeout Errors

**Problem**: Request timeout when fetching Swagger

**Solutions**:

- Increase timeout: `SWAGGER_REQUEST_TIMEOUT=10000`
- Check network connectivity to service
- Verify service is running and accessible
- Try during off-peak hours (service may be slow)

## Limitations & Known Issues

1. **TypeScript Parsing**: Uses regex, not full TS parser - may miss complex expressions
2. **Dynamic URLs**: Cannot detect URLs constructed at runtime
3. **Shared Configs**: Currently scans app-level only, not shared lib configs
4. **Authentication**: Only supports Bearer tokens, not API keys or OAuth flows
5. **GraphQL**: Does not support GraphQL introspection (Swagger/OpenAPI only)
6. **Local Services**: Localhost URLs excluded by default (enable with `INCLUDE_LOCALHOST=true`)

## Performance Considerations

- **Discovery**: Fast (~100ms for 16 apps)
- **Swagger Fetching**: Depends on service response time (1-5s per service)
- **Caching**: Consider caching Swagger specs to avoid repeated network calls
- **Parallel Fetching**: `fetchMultipleSpecs()` runs sequentially - could be parallelized

## Future Enhancements

- [ ] Support GraphQL introspection queries
- [ ] Auto-generate TypeScript interfaces from Swagger schemas
- [ ] Cache Swagger specs locally with TTL
- [ ] Support shared library configuration scanning
- [ ] Detect API versions and breaking changes
- [ ] HTML parsing for Swagger UI pages
- [ ] Support Postman collections as alternative to Swagger

## Example Output Files

See `examples/` directory for sample outputs:

- `hcui-drawing-compare.json` - HCUI Estimate Data service with full Swagger spec
- `livecount-services.json` - LiveCount Estimate Data service catalog
