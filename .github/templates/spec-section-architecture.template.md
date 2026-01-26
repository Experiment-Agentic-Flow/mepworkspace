---
name: Specs Section - Technical Architecture
description: Template for Specs Technical Architecture section (4. Technical Architecture)
---

# 4. Technical Architecture

## 4.1 Nx Library Structure

> **Reference**: Follow library types, naming, and layering rules defined in `.github/instructions/nx.instructions.md`

**New Libraries to Create**:

- `libs/{domain}/{feature-name}/feature` - Smart components, feature orchestration
- `libs/{domain}/{feature-name}/ui` - Presentational components
- `libs/{domain}/{feature-name}/data-access` - NgRx state, facades, services
- `libs/{domain}/{feature-name}/api` - Interfaces, DTOs, type contracts
- `libs/{domain}/{feature-name}/util` - Pure utility functions (if needed)

**Existing Libraries to Modify**:

- `libs/{domain}/{existing-lib}` - {reason for modification}

**Dependency Graph Impact**:

- New dependencies: {list}
- Affected dependents: {list}
- Layering validation: Confirm no violations (ui→feature, data-access→feature, cross-domain coupling)

## 4.2 Component Architecture

> **Reference**: Follow Angular{{ANGULAR_VERSION}} patterns from `.github/copilot-instructions.md` and code templates in `.github/prompts/snippet-ts.prompt.md`

**Smart Components** (feature libs):

- `{ComponentName}Component` - {purpose, responsibilities}
  - Standalone: true
  - Inputs: {list with types, mark required where applicable}
  - Outputs: {list with types}
  - Uses: {facades, services injected via inject()}

**Presentational Components** (ui libs):

- `{ComponentName}Component` - {purpose, presentation logic only}
  - Standalone: true
  - Inputs: {data to display}
  - Outputs: {user actions}
  - No direct service injection

**Template Patterns**:

- MUST use modern control flow: `@if`, `@for`, `@switch`, `@defer`
- NO legacy directives: `*ngIf`, `*ngFor`, `*ngSwitch`
- Always use `@for (item of items; track item.id)` with explicit tracking
- Use `@defer` for lazy-loaded heavy components

## 4.3 State Management Strategy

> **Reference**: State patterns in `.github/copilot-instructions.md`

**NgRx Store** (for global/shared state):

Specify file structure:

- `{domain}-{feature}.state.ts` - State interface
- `{domain}-{feature}.actions.ts` - Action creators
- `{domain}-{feature}.reducer.ts` - Use createFeature() with createReducer()
- `{domain}-{feature}.effects.ts` - API interactions, side effects
- `{domain}-{feature}.selectors.ts` - Memoized selectors
- `{domain}-{feature}.facade.ts` - Public API (inject Store)

**Signals** (for local component state):

- `signal()` for reactive local state
- `computed()` for derived values
- `effect()` sparingly for side effects

**RxJS Subscription Management**:

- ALWAYS use `takeUntilDestroyed()` for subscriptions in components

## 4.4 API Integration

> **Reference**: Service patterns in `.github/prompts/snippet-ts.prompt.md`
> **Backend Services**: Auto-discovered via backend-service-discovery skill (see Technical Context)

**Backend Services Used**:

> If backend services were discovered, include a table with service details from Technical Context:

| Service | Environment | Base URL | Version | Auth |
| --------- | ------------- | ---------- | --------- | ------ |
| {Service Name} | Dev | `{devUrl}` | {version} | {auth type} |

**Key Endpoints** (from Swagger spec):

1. **{METHOD} {path}** - {summary}
   - Request: `{RequestType}` ({key fields})
   - Response: `{ResponseType}` ({key fields})
   - Auth: {Required/Optional}

**Service Layer** (`data-access` lib):

- Use `inject()` for HttpClient and dependencies
- Implement proper error handling
- Return typed Observables
- Reference environment configuration for base URLs

**Example Service Implementation**:

```typescript
@Injectable({ providedIn: 'root' })
export class {ServiceName}Service {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.{propertyName}; // From environment.dev.ts
  
  {methodName}(request: {RequestType}): Observable<{ResponseType}> {
    return this.http.{method}<{ResponseType}>(
      `${this.apiUrl}{endpoint}`,
      request
    ).pipe(
      catchError(this.handleError)
    );
  }
  
  private handleError(error: HttpErrorResponse): Observable<never> {
    // Proper error handling
    return throwError(() => new Error(error.message));
  }
}
```

**API Contracts** (`api` lib):

> Include TypeScript interfaces derived from Swagger schemas:

```typescript
// Generated from Swagger specification
export interface {RequestType} {
  {field}: {type}; // {description from Swagger}
  // ... other fields
}

export interface {ResponseType} {
  {field}: {type};
  // ... other fields
}
```

- Define interfaces for entities
- Create DTOs for requests/responses
- Keep free of runtime logic

## 4.5 Routing & Navigation

- **Route Path**: /{parent-route}/{feature-route}
- **Route Configuration**: Standalone component lazy loading
- **Guards**: List CanActivate, CanMatch guards needed
- **Route Parameters**: List params and query params

## 4.6 Security Implementation

> **Reference**: Apply security patterns from `.github/instructions/security.instructions.md`

**Security Requirements Specific to This Feature**:

- Authentication: {guards needed}
- Authorization: {permission checks}
- Data Validation: {input sanitization points}
- XSS Prevention: {specific concerns if any}

**DO NOT**:

- Hardcode tokens or secrets
- Use `bypassSecurityTrust*` without justification
- Skip input validation

## 4.7 UI/UX Components

Specify which third-party or custom components to use:

- **DevExtreme**: dx-data-grid, dx-popup, dx-form (if applicable)
- **Wijmo**: wj-flex-grid (if applicable)
- **Material**: mat-{component} (if applicable)
- **Custom MEP**: mep-grid, mep-dialog, mep-toolbar, mep-spinner, mep-toast
