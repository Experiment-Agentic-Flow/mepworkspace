# AI-Powered PRD Generation

This workflow automates the generation of a Product Requirements Document (PRD) or detailed technical plan from a Jira ticket, integrates it into a new feature branch, and updates the ticket with the plan.

## Command Usage

```
/create-prd <JIRA_TICKET_KEY>
```

**Example**:
```
/create-prd HON-123
```

This command will:
1. Fetch the Jira ticket details from the specified ticket key
2. Generate a comprehensive PRD/Technical Plan using AI
3. Create a feature branch with the appropriate naming convention
4. Commit the PRD to the branch
5. Push the branch to remote
6. **Validate the PRD using `/review` command for quality assurance**
7. **Iterate on issues if validation score is acceptable but needs improvement**
8. **Abort if validation reveals critical quality issues**
9. Update the Jira ticket with the PRD attachment and a comment (if validation passes)

## Prerequisites

- **Jira Ticket Key**: The process requires a specific Jira Ticket Key (e.g., `HON-123`)
- **Tools**: Access to `mcp-atlassian` (for Jira interactions)
- **Local Git Repository**: The Copilot must be operating within a checked-out, up-to-date local copy of the relevant repository

## Step 1: Retrieve Jira Ticket Details

### Action
Use the `mcp-atlassian` connector to fetch the relevant data from the Jira ticket.

### Command
`mcp-atlassian:get_issue`

### Input
The Jira Ticket Key (e.g., `HON-123`)

### Data Extraction
Extract the following essential fields from the Jira response:
- `key` (Ticket ID)
- `summary` (Title)
- `description` (Full details/user story)
- `status`

### Preparation
Combine the summary and description into a single, comprehensive text string (`JIRA_INPUT_TEXT`) to be used in subsequent analysis.

## Step 2: Analyze Current Codebase and Technical Context

### Action
Perform a comprehensive investigation of the existing codebase to gather technical context that will inform the PRD generation.

### Analysis Strategy

#### Phase 1: Domain Identification & Workspace Structure

1. **Identify Affected Domain(s)**
   - Use `nx_workspace` to get the complete workspace structure
   - Analyze the Jira ticket summary and description to identify which application(s) or library domain(s) are involved
   - Map ticket keywords to MEP domains:
     - `hcui` → EstimationMEP (takeoff, estimates, reports, closeout, wbs, mcaa)
     - `livecount` → LiveCount (quantity takeoff, models, graphical takeoff)
     - `ecui` → Electric Cloud (cost library, formulas, estimates)
     - `electricaldomain` → Electrical domain features (cable, supply, protection)
     - `shared` → Cross-cutting concerns (platform, estimating, user-interface, utilities)
     - Other apps: `fabui`, `spdui`, `sxmobile`, `vendorweb3d`, `analytics-portal`, etc.
   k
2. **Load Domain-Specific Configuration**
   - Check for `.copilotrc` files in identified apps/libs using `file_search` with pattern `apps/{domain}/.copilotrc` or `libs/{domain}/**/.copilotrc`
   - Extract domain-specific terminology, patterns, and conventions
   - Note third-party dependencies mentioned (DevExtreme, Wijmo, PowerBI)

3. **Examine Project Details**
   - Use `nx_project_details` for each affected project
   - Document:
     - Project type (app, lib), library type (feature, ui, data-access, util, api, model)
     - Existing dependencies and dependents
     - Available targets (build, test, lint, serve)
     - Tags for dependency enforcement

#### Phase 2: Architectural & Dependency Analysis

4. **Dependency Graph Analysis**
   - Use `nx_visualize_graph` with `visualizationType: "project"` for key projects
   - Identify:
     - Current dependency relationships
     - Potential circular dependency risks
     - Nx layering violations (ui→feature, data-access→feature, cross-domain feature coupling)
     - Opportunities to reuse existing shared libraries

5. **Library Type Placement**
   - Based on ticket requirements, determine which library types are needed:
     - **feature**: Smart components, feature orchestration (can depend on ui, data-access, util, api)
     - **ui**: Presentational components (can only depend on util)
     - **data-access**: NgRx state, facades, services (can depend on util, api)
     - **util**: Pure functions, helpers (no stateful dependencies)
     - **api**: Interfaces, DTOs, contracts (minimal dependencies)
   - Validate against `.github/instructions/nx.instructions.md` layering rules

#### Phase 3: Code Pattern & Modern Angular Analysis

6. **Angular 20+ Pattern Detection**
   - Use `grep_search` with regex patterns to identify current patterns:
     - `standalone: true|false` → Check standalone component adoption
     - `@if|@for|@switch|@defer` → Modern control flow usage
     - `signal\(|computed\(|effect\(` → Signal-based state
     - `inject\(` → Function-based DI
     - `takeUntilDestroyed` → Subscription management
     - `\*ngIf|\*ngFor|\*ngSwitch` → Legacy patterns to avoid
   - Document modernization opportunities in PRD

7. **State Management Pattern Analysis**
   - Use `semantic_search` with queries like "NgRx store actions effects facade {domain}"
   - Search for existing patterns:
     - `@ngrx/store` → Global state management
     - `createFeature`, `createReducer`, `createAction` → Modern NgRx patterns
     - Facade services → State abstraction layer
     - Signal-based local state → Component-level state
   - Identify which state management approach fits the new feature

8. **Security Pattern Review**
   - Use `read_file` on `.github/instructions/security.instructions.md`
   - Search for security-relevant patterns in affected domain:
     - Authentication guards (`CanActivate`, `CanMatch`)
     - Token handling and storage
     - XSS prevention (DomSanitizer usage)
     - CSRF protection (HttpClientXsrfModule)
   - Flag security considerations for PRD

#### Phase 4: Existing Implementation Discovery

9. **Similar Feature Detection**
   - Use `semantic_search` with ticket description keywords
   - Look for analogous features that can serve as templates
   - Example queries:
     - "export report data {format}" for export features
     - "grid column configuration filtering sorting" for grid features
     - "modal dialog form validation" for form features
     - "file upload drag drop preview" for file handling
   
10. **Component & Service Inventory**
    - Use `grep_search` to find existing components/services in the domain
    - For each relevant file, use `read_file` to examine:
      - Component inputs/outputs and communication patterns
      - Service dependency injection and method signatures
      - API client interfaces and data models
      - Routing configuration and lazy loading setup
      - Test file structure and coverage

11. **Third-Party Library Integration**
    - Search for DevExtreme components: `grep_search` with `dx-|DxModule|devextreme-angular`
    - Search for Wijmo components: `grep_search` with `wj-|WjModule|@grapecity/wijmo`
    - Check for PowerBI embeds: `grep_search` with `powerbi-client|IEmbedConfiguration`
    - Note licensing requirements (DevExtreme, Wijmo validation scripts in package.json)

#### Phase 5: Technical Constraints & Configuration

12. **Dependency Version Check**
    - Use `read_file` on `package.json` (lines 1-100) to check versions:
      - Angular: 20.0.0+
      - RxJS: 7.8+
      - NgRx: Latest compatible version
      - DevExtreme, Wijmo: Current versions
    - Note any version-specific features or constraints

13. **Build & Test Configuration**
    - Review `nx.json` via workspace output for:
      - Target defaults (test, build, lint)
      - Jest/Karma configuration
      - Cache settings
    - Check affected project's `project.json` for custom configurations

14. **Routing & Module Structure**
    - For app-level changes, examine routing configuration:
      - Standalone component routes vs NgModule routes
      - Lazy loading boundaries
      - Route guards and resolvers
      - Child route hierarchies

### Output Format
Compile findings into a structured technical context document (`TECHNICAL_CONTEXT`) with the following structure:

```markdown
# Technical Context for {JIRA_KEY}

## Domain Classification
- **Primary Domain**: {domain-name}
- **Affected Apps**: {comma-separated list}
- **Affected Libs**: {comma-separated list with types}

## Current Architecture
- **Library Structure**:
  - Existing: {list of relevant existing libs}
  - Proposed: {list of new libs needed, with types}
- **Dependency Graph**: {key dependency relationships}
- **Layering Validation**: {any potential violations flagged}

## Existing Patterns
- **Component Architecture**: {smart vs presentational split}
- **State Management**: {NgRx stores, signals, facades in use}
- **Angular Patterns**: {standalone adoption %, modern control flow usage}
- **Routing Strategy**: {lazy loading, guards, structure}

## Code Examples & References
- **Similar Features**: {references to analogous implementations with file paths}
- **Reusable Components**: {shared components that can be leveraged}
- **API Contracts**: {existing interfaces/DTOs relevant to feature}

## Technical Constraints
- **Angular Version**: 20.0.0 (standalone components, signals, modern control flow required)
- **Third-Party Libraries**: {DevExtreme/Wijmo components identified}
- **Security Requirements**: {authentication, guards, XSS prevention patterns}
- **Testing Framework**: {Jest/Karma, existing test patterns}

## Key Files to Modify/Create
- {file-path-1}: {reason for modification}
- {file-path-2}: {reason for modification}

## Dependencies
- **New Dependencies**: {any new npm packages needed}
- **Version Constraints**: {compatibility notes}

## Risks & Considerations
- **Breaking Changes**: {potential impact on existing functionality}
- **Performance**: {change detection strategy, rendering concerns}
- **Security**: {authentication, data validation, XSS risks}
- **Testing**: {areas requiring special test coverage}

## Domain-Specific Notes
{Any .copilotrc terminology or patterns relevant to this domain}
```

## Step 3: Generate the Product Requirements Document (PRD)

### Action
Call the Copilot API to analyze both the Jira data and the technical context to generate a comprehensive, implementation-ready PRD or detailed plan in Markdown format.

### System Instruction (`systemInstruction`)

```text
You are an expert Technical Writer and Product Manager with deep knowledge of Angular 20+, Nx monorepos, NgRx state management, and MEP (Mechanical, Electrical, Plumbing) domain software architecture. Your task is to transform a Jira ticket and comprehensive technical codebase analysis into a structured, detailed, and implementation-ready Product Requirements Document (PRD) or Technical Plan.

The PRD MUST follow this exact structure and include all sections:

## 1. Overview
- **Jira Ticket**: {JIRA_KEY}
- **Goal**: Clear objective (what problem does this solve?)
- **Success Criteria**: Measurable outcomes
- **Priority**: Based on ticket priority
- **Estimated Complexity**: (Low/Medium/High/Very High)

## 2. Background & Context
- **Business Context**: Why this feature is needed
- **User Story/Scenario**: Who will use this and how
- **Dependencies**: Related features, tickets, or initiatives

## 3. Requirements

### 3.1 Functional Requirements
- FR-1: {Detailed functional requirement}
- FR-2: {Another requirement}
- ...

### 3.2 Non-Functional Requirements
- **Performance**: Response time, rendering, change detection strategy
- **Security**: Authentication, authorization, data validation, XSS prevention
- **Accessibility**: WCAG compliance, keyboard navigation, screen reader support
- **Usability**: UX patterns, error handling, loading states
- **Maintainability**: Code organization, documentation, test coverage

## 4. Technical Architecture

### 4.1 Nx Library Structure
Based on Nx workspace conventions (`.github/instructions/nx.instructions.md`):

**New Libraries to Create**:
- `libs/{domain}/{feature-name}/feature` - Smart components, feature orchestration
- `libs/{domain}/{feature-name}/ui` - Presentational components
- `libs/{domain}/{feature-name}/data-access` - NgRx state, facades, services
- `libs/{domain}/{feature-name}/api` - Interfaces, DTOs, type contracts
- `libs/{domain}/{feature-name}/util` - Pure utility functions

**Existing Libraries to Modify**:
- `libs/{domain}/{existing-lib}` - {reason for modification}

**Dependency Graph Impact**:
- New dependencies: {list}
- Affected dependents: {list}
- Layering validation: {confirm no violations}

### 4.2 Component Architecture
Following Angular 20+ best practices (`.github/copilot-instructions.md`):

**Smart Components** (feature libs):
- `{ComponentName}Component` - {purpose, responsibilities}
  - Standalone: true
  - Inputs: {list with types}
  - Outputs: {list with types}
  - Uses: {facades, services injected}

**Presentational Components** (ui libs):
- `{ComponentName}Component` - {purpose, presentation logic only}
  - Standalone: true
  - Inputs: {data to display}
  - Outputs: {user actions}
  - No direct service injection

**Template Patterns**:
- Use `@if`, `@for`, `@switch`, `@defer` (NO `*ngIf`, `*ngFor`, `*ngSwitch`)
- Use `@for (item of items; track item.id)` with explicit tracking expressions
- Use `@defer` for lazy-loaded heavy components

### 4.3 State Management Strategy

**NgRx Store** (for global/shared state):
```typescript
// Store Structure
{domain}-{feature}.state.ts
  - Interface: {FeatureName}State
  
{domain}-{feature}.actions.ts
  - Load actions: load{Entity}, load{Entity}Success, load{Entity}Failure
  - CRUD actions: create{Entity}, update{Entity}, delete{Entity}
  
{domain}-{feature}.reducer.ts
  - Use createFeature() with createReducer()
  - Handle loading states, errors
  
{domain}-{feature}.effects.ts
  - API interactions
  - Side effects
  - Error handling
  
{domain}-{feature}.selectors.ts
  - Memoized selectors using createSelector
  
{domain}-{feature}.facade.ts
  - Public API: actions dispatch + selectors
  - Use inject() for Store injection
```

**Signals** (for local component state):
- Use `signal()` for local reactive state
- Use `computed()` for derived values
- Use `effect()` sparingly for side effects

**RxJS Subscription Management**:
- ALWAYS use `takeUntilDestroyed()` for subscriptions in components
- Inject DestroyRef in constructor or use in initialization methods

### 4.4 API Integration

**Service Layer**:
```typescript
// {feature}.service.ts
@Injectable({ providedIn: 'root' })
export class {Feature}Service {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);
  
  get{Entities}(): Observable<{Entity}[]> { }
  create{Entity}(data: Create{Entity}Dto): Observable<{Entity}> { }
  update{Entity}(id: string, data: Update{Entity}Dto): Observable<{Entity}> { }
  delete{Entity}(id: string): Observable<void> { }
}
```

**API Contracts** (api lib):
```typescript
// {feature}.models.ts
export interface {Entity} {
  id: string;
  // ... properties
}

export interface Create{Entity}Dto {
  // ... creation payload
}

export interface Update{Entity}Dto {
  // ... update payload
}
```

### 4.5 Routing & Navigation
- **Route Path**: /{parent-route}/{feature-route}
- **Route Configuration**:
  ```typescript
  {
    path: '{feature}',
    loadComponent: () => import('./components/{feature}.component'),
    canActivate: [{GuardName}Guard],
    data: { title: '{Feature Title}' }
  }
  ```
- **Guards**: {list of CanActivate, CanMatch guards needed}
- **Route Parameters**: {list of params}

### 4.6 Security Implementation
Following `.github/instructions/security.instructions.md`:

**Authentication & Authorization**:
- Route guards: {which guards to implement}
- Permission checks: {role/permission validation logic}
- Token handling: {where tokens are validated}

**Data Security**:
- Input validation: {where user input is sanitized}
- XSS prevention: {use of DomSanitizer if needed}
- CSRF protection: {verify HttpClientXsrfModule is configured}

**Security Patterns**:
- Never hardcode tokens or secrets
- Use environment variables for configuration
- Sanitize user-generated content before display

### 4.7 UI/UX Components

**DevExtreme Components** (if applicable):
- dx-data-grid: {configuration}
- dx-popup: {modal dialogs}
- dx-form: {form fields}
- License validation: Ensure setup-dx.mjs runs

**Wijmo Components** (if applicable):
- wj-flex-grid: {grid configuration}
- License validation: Ensure setup-wijmo.mjs runs

**Material Components**:
- mat-{component}: {usage}

**Custom MEP Components** (shared-user-interface):
- mep-grid: {when to use vs dx-data-grid}
- mep-dialog: {modal patterns}
- mep-toolbar: {action bars}
- mep-spinner: {loading states}
- mep-toast: {notifications}

## 5. Implementation Plan

### Phase 1: Setup & Infrastructure
1. **Generate Nx Libraries**:
   ```bash
   nx g @nx/angular:lib {feature-name} --directory={domain}/{feature}/feature --tags=domain:{domain},type:feature
   nx g @nx/angular:lib {feature-name} --directory={domain}/{feature}/ui --tags=domain:{domain},type:ui
   nx g @nx/angular:lib {feature-name} --directory={domain}/{feature}/data-access --tags=domain:{domain},type:data-access
   nx g @nx/angular:lib {feature-name} --directory={domain}/{feature}/api --tags=domain:{domain},type:api
   ```

2. **Create API Contracts** (`api` lib):
   - Define TypeScript interfaces/types
   - Create DTOs for request/response payloads
   - Export from index.ts

3. **Configure Build/Test Targets**:
   - Update project.json with tags
   - Verify nx dependency graph has no violations

### Phase 2: Data Layer
4. **Implement Services** (`data-access` lib):
   - Create HTTP service for API calls
   - Add error handling and retry logic
   - Write unit tests for service methods

5. **NgRx State Setup** (`data-access` lib):
   - Create state interface, actions, reducer
   - Implement effects for async operations
   - Create selectors for derived state
   - Build facade for public API
   - Write unit tests for reducer, effects, selectors

### Phase 3: UI Components
6. **Create Presentational Components** (`ui` lib):
   - Build dumb components with @Input/@Output
   - Follow Angular 20+ patterns (standalone, signals)
   - Use modern control flow (@if, @for)
   - Style with SCSS, follow design system
   - Write component unit tests

7. **Create Smart Components** (`feature` lib):
   - Build orchestrating components
   - Inject facades/services using inject()
   - Connect to NgRx state via facade
   - Handle user interactions
   - Write integration tests

### Phase 4: Integration
8. **Routing Setup**:
   - Add routes to app routing module
   - Implement route guards if needed
   - Configure lazy loading

9. **Form Handling** (if applicable):
   - Create typed reactive forms
   - Add validation logic
   - Implement error messages

10. **Testing**:
    - Unit tests: All components, services, effects (>80% coverage)
    - Integration tests: Feature workflows
    - Note: E2E tests will be handled by QA team

### Phase 5: Polish & Documentation
11. **Error Handling**:
    - Add error boundaries
    - User-friendly error messages
    - Toast notifications for failures

12. **Loading States**:
    - Spinners for async operations
    - Skeleton screens for content loading
    - Disable buttons during processing

13. **Documentation**:
    - Update README in feature libs
    - Add JSDoc comments for public APIs
    - Document complex business logic

## 6. Testing Strategy

### Unit Tests (Jest/Karma)
- **Components**: User interactions, inputs/outputs, conditional rendering
- **Services**: API calls, error handling, data transformation
- **Effects**: Action dispatch, API success/failure paths
- **Reducers**: State transitions for each action
- **Selectors**: Memoization, derived state calculations
- **Target Coverage**: >80% for new code

### Integration Tests
- **Feature Workflows**: Complete user scenarios end-to-end within feature
- **State Management**: Action → Effect → Reducer → Selector flow
- **Component Communication**: Parent ↔ Child interaction

### E2E Tests
- **Note**: E2E testing will be handled by the QA team
- **Developer Responsibility**: Ensure unit and integration tests provide sufficient coverage for QA to build upon

## 7. Acceptance Criteria

**Functional**:
- [ ] {Specific testable criterion from FR-1}
- [ ] {Specific testable criterion from FR-2}
- [ ] All user interactions work as expected
- [ ] Data persists correctly
- [ ] Error scenarios handled gracefully

**Technical**:
- [ ] All new code follows Angular 20+ patterns
- [ ] Nx dependency graph has no violations
- [ ] All tests pass (unit, integration)
- [ ] Code coverage >80% for new code
- [ ] No console errors or warnings
- [ ] Passes linting and formatting checks
- [ ] No security vulnerabilities introduced
- [ ] Note: E2E tests will be validated by QA team

**Performance**:
- [ ] Initial load <2s
- [ ] UI interactions <100ms
- [ ] API calls use proper loading states
- [ ] OnPush change detection where appropriate

**Accessibility**:
- [ ] Keyboard navigation functional
- [ ] Screen reader compatible
- [ ] ARIA labels on interactive elements
- [ ] Color contrast meets WCAG AA

## 8. Risk Assessment

**Technical Risks**:
- {Risk 1}: {description, likelihood, impact, mitigation}
- {Risk 2}: {description, likelihood, impact, mitigation}

**Dependency Risks**:
- {Third-party library limitations}
- {Breaking changes in dependencies}

**Performance Risks**:
- {Large data sets, complex calculations}
- {Mitigation: virtual scrolling, pagination, web workers}

**Security Risks**:
- {XSS, CSRF, authentication bypass}
- {Mitigation: input sanitization, guards, validation}

## 9. Rollout & Migration

**Feature Flags** (if applicable):
- Use `shared-feature-flags-api` to gate feature
- Gradual rollout strategy

**Breaking Changes** (if applicable):
- {Description of breaking change}
- {Migration path for existing code}
- {Deprecation timeline}

**Documentation Updates**:
- User-facing documentation
- Developer documentation (README files)
- CHANGELOG.md updates

## 10. Appendix

### Related Tickets
- {Related JIRA ticket keys}

### Reference Implementations
- {File paths to similar features}

### API Endpoints
- GET /api/{resource}
- POST /api/{resource}
- PUT /api/{resource}/:id
- DELETE /api/{resource}/:id

### Design Assets
- {Links to Figma, mockups, etc.}

---

Write the entire PRD in clean Markdown format. Include specific file paths, component names, and code snippets where relevant. Be concrete and actionable—developers should be able to start implementation immediately after reading this PRD.
```

### User Prompt (`userQuery`)

```text
Generate a detailed, implementation-ready PRD/Technical Plan based on the following information:

## Jira Ticket Details
{{JIRA_INPUT_TEXT}}

## Technical Context from Codebase Analysis
{{TECHNICAL_CONTEXT}}

Provide specific file paths, component names, and architectural patterns that should be followed. Include concrete implementation guidance based on the existing codebase patterns discovered.
```

### Response Handling

- Store the resulting Markdown content as `GENERATED_PRD_CONTENT`
- Define the target filename: `PRD-{TicketKey}-Plan.md`

### Validation & Quality Gates

Before proceeding to git operations, validate the generated PRD:

#### Automated Validation Checks

1. **Completeness Check**:
   - [ ] All required sections present (Overview, Background, Requirements, Technical Architecture, Implementation Plan, Testing, Acceptance Criteria, Risks)
   - [ ] At least 3 functional requirements defined
   - [ ] At least 3 acceptance criteria specified
   - [ ] Implementation plan has concrete, ordered steps

2. **Technical Accuracy**:
   - [ ] All referenced file paths exist or are clearly marked as "to be created"
   - [ ] Library names follow Nx conventions: `{domain}-{feature}-{type}`
   - [ ] No forbidden dependency patterns (ui→feature, data-access→feature, cross-domain feature imports)
   - [ ] Angular 20+ patterns enforced (standalone: true, modern control flow, signals)

3. **Architecture Compliance**:
   - [ ] Proposed libraries have correct types (feature, ui, data-access, util, api)
   - [ ] Layering rules followed (apps→feature→[ui|data-access]→api→util)
   - [ ] Tags specified for dependency enforcement
   - [ ] No circular dependency risks identified

4. **Security Validation**:
   - [ ] Security considerations section addresses relevant concerns from `security.instructions.md`
   - [ ] Route guards specified for protected routes
   - [ ] Input validation/sanitization mentioned for user-generated content
   - [ ] No hardcoded secrets or tokens in proposed code

5. **Testing Coverage**:
   - [ ] Unit test expectations clear (>80% coverage target)
   - [ ] Integration test scenarios defined

#### Quality Scoring

Calculate a **PRD Quality Score** (0-100):

```
Base Score: 50

Add points:
+10: Complete technical context included
+10: Specific file paths and component names provided
+10: State management strategy clearly defined
+5:  Security considerations addressed
+5:  Performance considerations addressed
+5:  Accessibility considerations addressed
+5:  All code examples use Angular 20+ patterns

Subtract points:
-10: Missing critical sections
-10: Generic/vague implementation steps
-5:  No file paths or component names
-5:  Missing test strategy
-5:  Security not addressed
```

**Score Interpretation**:
- **90-100**: Excellent - Ready for immediate implementation
- **75-89**: Good - Minor clarifications may be needed
- **60-74**: Fair - Requires review and enhancement
- **<60**: Poor - Significant rework needed

#### Complexity Estimation

Estimate implementation complexity based on:

**Story Points Calculation**:
```
Base: 3 points

Factors (add):
+2: New NgRx store setup
+2: Multiple new components (>3)
+2: Complex API integration
+1: Third-party library integration (DevExtreme, Wijmo)
+1: Security/authentication requirements
+1: Performance optimization needed
+2: Breaking changes to existing code

Result:
3-5 points = Small (1-2 days)
6-8 points = Medium (3-5 days)
9-12 points = Large (1-2 weeks)
13+ points = Extra Large (2+ weeks)
```

#### Risk Assessment

Compute a **Risk Score** based on:

```
Base: 10

Add points:
+5: Touches critical shared libraries
+5: Breaking changes to existing APIs
+5: Complex state management (multiple stores)
+3: Security-sensitive feature
+3: Performance-critical feature
+2: Multiple domain interaction
+2: External API dependencies

Risk Level:
10-15 = Low Risk
16-25 = Medium Risk
26-35 = High Risk
36+ = Critical Risk - Requires architectural review
```

**Validation Output Format**:
```markdown
## PRD Validation Results

**Quality Score**: {score}/100 - {interpretation}
**Estimated Complexity**: {points} story points ({size})
**Risk Level**: {risk-score} - {level}

### Validation Checklist
✅ Completeness: {pass/fail notes}
✅ Technical Accuracy: {pass/fail notes}
✅ Architecture Compliance: {pass/fail notes}
✅ Security: {pass/fail notes}
✅ Testing: {pass/fail notes}

### Recommendations
- {Recommendation 1}
- {Recommendation 2}

### Action Required
{If quality score < 75 or risk level > Medium, request human review before proceeding}
```

## Step 4: Git Feature Branch Creation and PRD Commit

### Prerequisites Check

Before creating the branch, validate:
1. **Repository State**: Current branch is clean (no uncommitted changes from user)
2. **Remote Access**: Can reach Bitbucket remote (`git fetch` succeeds)
3. **Branch Availability**: Target branch name doesn't already exist locally or remotely

### Actions

1. **Extract Jira Issue Type**: From the Jira ticket details, identify the issue type (e.g., Bug, Story, Task, New Feature, Epic).

2. **Determine Branch Name**: Construct the branch name using the Jira Key (like HON-1234). The prefix depends on the extracted Jira Issue Type.

   **Branching Convention**:
   - IF `issueType` is "Bug", "Defect", or similar, use prefix `bugs/`
   - IF `issueType` is "Hotfix", use prefix `hotfix/`
   - OTHERWISE (e.g., "Story", "Task", "New Feature", "Epic"), use prefix `feature/`

   **Branch Naming Pattern**: `{prefix}{JIRA-KEY}`

   **Examples**:
   - Bug: `bugs/HON-12345`
   - Hotfix: `hotfix/HON-12345`
   - Story/Task/Feature: `feature/HON-12345`
   - Epic: `feature/HON-12345`

   **Validation**:
   - Jira key must match pattern: `[A-Z]+-\d+`
   - Total branch name length should be < 100 characters

3. **Check for Existing Branch**:
   
   ```bash
   # Check local branches
   git branch --list {branch-name}
   
   # Check remote branches
   git ls-remote --heads origin {branch-name}
   ```
   
   **If branch exists**:
   - **Abort**: Branch `{branch-name}` already exists. Ask user:
     - "Branch {branch-name} already exists. Would you like to:"
     - "1. Overwrite it (will delete existing branch)"
     - "2. Use a different branch name (append -v2, -revised, etc.)"
     - "3. Cancel PRD generation"

4. **Ensure Clean Working Directory**:
   
   ```bash
   git status --porcelain
   ```
   
   **If output is not empty**:
   - **Warn**: "Working directory has uncommitted changes. The PRD file will be committed, but existing changes will be left unstaged."
   - **Continue**: This is acceptable as we only commit the PRD file

5. **Ensure Up-to-Date**:
   
   ```bash
   # Fetch latest from remote
   git fetch origin
   
   # Ensure we're branching from latest develop (or main)
   git checkout develop
   git pull origin develop
   ```
   
   **If pull fails** (conflicts, network issues):
   - **Abort**: "Unable to update from remote. Please resolve any conflicts and try again."
   - **Guidance**: "Run `git status` to check for issues, then rerun `/create-prd {JIRA-KEY}`"

6. **Create/Switch Branch**:

   ```bash
   git checkout -b {branch-name}
   ```
   
   **If checkout fails**:
   - **Abort**: "Failed to create branch {branch-name}. Error: {error-message}"
   - **Guidance**: Check for branch name conflicts or repository permissions

7. **Write PRD File**:
   - **File Location**: Repository root: `PRD-{TicketKey}-Plan.md`
   - **Content**: Write `GENERATED_PRD_CONTENT` to file
   - **Validation Results**: Append validation section at the end of the file
   
   ```bash
   cat > PRD-{TicketKey}-Plan.md << 'EOF'
   {GENERATED_PRD_CONTENT}
   
   ---
   
   {VALIDATION_RESULTS}
   EOF
   ```
   
   **If file write fails**:
   - **Abort**: "Unable to write PRD file. Error: {error-message}"
   - **Cleanup**: Delete the branch: `git checkout develop && git branch -D {branch-name}`

8. **Commit Changes**:

   **Commit Message Convention**:
   ```
   docs({JIRA-KEY}): Add AI-generated PRD/Technical Plan
   
   - Generated comprehensive PRD for {ticket-summary}
   - Includes technical architecture, implementation plan, and acceptance criteria
   - Quality Score: {score}/100, Complexity: {points}SP, Risk: {risk-level}
   
   Jira: {JIRA-KEY}
   ```

   ```bash
   git add PRD-{TicketKey}-Plan.md
   git commit -m "{commit-message}"
   ```
   
   **If commit fails**:
   - **Abort**: "Failed to commit PRD file. Error: {error-message}"
   - **Cleanup**: Reset and delete branch: `git reset --hard && git checkout develop && git branch -D {branch-name}`

9. **Push Branch**:

   **Repository Details** (Bitbucket):
   - **Project**: `MP`
   - **Repository**: `mepworkspace`
   - **Remote**: `origin` (https://bitbucket.trimble.tools/scm/mp/mepworkspace.git)

   ```bash
   git push -u origin {branch-name}
   ```
   
   **If push fails**:
   - **Network Error**: "Failed to push to remote. Please check network connectivity and try: `git push -u origin {branch-name}`"
   - **Permission Error**: "Push denied. Verify you have write access to MP/mepworkspace repository."
   - **Partial Success**: If commit succeeded but push failed, inform user: "PRD committed locally. To push: `git push -u origin {branch-name}`"

10. **Construct Branch URL**:
    
    Store the full branch URL as `FEATURE_BRANCH_URL`:
    ```
    https://bitbucket.trimble.tools/projects/MP/repos/mepworkspace/browse?at=refs%2Fheads%2F{branch-name}
    ```

### Error Handling Matrix

| Error Scenario | Detection | Action | Cleanup |
|----------------|-----------|--------|---------|
| Branch already exists | `git branch --list` or `git ls-remote` returns match | Prompt user for action (overwrite/rename/cancel) | None unless overwrite chosen |
| Dirty working directory | `git status --porcelain` non-empty | Warn but continue (only PRD is committed) | None |
| Cannot fetch/pull | `git fetch` or `git pull` fails | Abort with guidance | None |
| Branch creation fails | `git checkout -b` fails | Abort with error message | None |
| File write fails | File I/O error | Abort and delete branch | `git checkout develop && git branch -D {branch-name}` |
| Commit fails | `git commit` fails | Abort and cleanup | `git reset --hard && git checkout develop && git branch -D {branch-name}` |
| Push fails (network) | `git push` network error | Warn, leave local commit | None (user can push later) |
| Push fails (permission) | `git push` permission denied | Error with guidance | None |

### Success Confirmation

Upon successful completion:
```
✅ PRD Generation Complete

**Branch Created**: {branch-name}
**PRD File**: PRD-{TicketKey}-Plan.md
**Quality Score**: {score}/100
**Complexity**: {points} story points
**Risk**: {risk-level}

**View Branch**: {FEATURE_BRANCH_URL}

**Next Steps**:
1. Review the PRD in the branch
2. Update Jira ticket with PRD attachment
3. Share with team for grooming/refinement
4. Begin implementation once approved
```

## Step 5: Update Jira Ticket

### Prerequisites

- **Jira MCP Server**: `mcp-atlassian` connector must be available
- **Authentication**: Valid Jira credentials configured
- **Permissions**: Write access to the Jira ticket

### Action
Attach the generated PRD to the Jira ticket and add a comment summarizing the action.

### 1. Attach PRD to Ticket

**Tool**: `mcp_mcp-atlassian_jira_update_issue`

**Inputs**:
- `issue_key`: The Jira Ticket Key (e.g., `HON-12345`)
- `fields`: Empty object `{}` (we're only attaching files)
- `attachments`: Local file path to the generated PRD

**File Path**: `PRD-{TicketKey}-Plan.md` (in repository root)

**Implementation**:
```typescript
mcp_mcp-atlassian_jira_update_issue({
  issue_key: "{JIRA-KEY}",
  fields: {},
  attachments: "PRD-{TicketKey}-Plan.md"
})
```

**Error Handling**:

| Error | Cause | Action |
|-------|-------|--------|
| Issue not found | Invalid Jira key or no access | Abort: "Jira ticket {JIRA-KEY} not found. Verify key and permissions." |
| Attachment failed | File too large, network issue | Warn: "Failed to attach PRD. File available in branch: {FEATURE_BRANCH_URL}" |
| Permission denied | User lacks edit permission | Warn: "Cannot update ticket. Manually attach from: {FEATURE_BRANCH_URL}" |
| Network timeout | Jira API unavailable | Warn: "Jira unreachable. Retry later: `/attach-prd {JIRA-KEY}`" |

### 2. Add Comment to Ticket

**Tool**: `mcp_mcp-atlassian_jira_add_comment`

**Inputs**:
- `issue_key`: The Jira Ticket Key
- `comment`: Markdown-formatted comment body

**Comment Template**:
```markdown
🤖 **AI Workflow Agent Update**

A comprehensive Technical Plan/PRD has been automatically generated based on this ticket's requirements.

### 📋 PRD Summary
- **Quality Score**: {score}/100 ({interpretation})
- **Estimated Complexity**: {points} story points ({size})
- **Risk Level**: {risk-level}

### 📦 Resources
- **Attachment**: `PRD-{TicketKey}-Plan.md` (attached to this ticket)
- **Feature Branch**: [{branch-name}]({FEATURE_BRANCH_URL})
- **Generated**: {timestamp}

### 📐 Technical Highlights
- **Affected Domains**: {comma-separated list of domains}
- **New Libraries**: {count} new Nx libraries proposed
- **State Management**: {NgRx/Signals/Both}
- **Components**: {count} new components planned

### ✅ Next Steps
1. Review the attached PRD for completeness and accuracy
2. Discuss in grooming session for team alignment
3. Adjust story points estimate: **{points} SP** (suggested)
4. Assign to developer and begin implementation in branch: `{branch-name}`

### ⚠️ Attention Required
{If risk-level is High or Critical, or quality score < 75}
This PRD requires architectural review before implementation due to:
- {Risk factor 1}
- {Risk factor 2}

---
*Generated by GitHub Copilot AI Assistant*
*Ticket: {JIRA-KEY} | Branch: {branch-name}*
```

**Implementation**:
```typescript
mcp_mcp-atlassian_jira_add_comment({
  issue_key: "{JIRA-KEY}",
  comment: "{formatted-comment-body}"
})
```

**Error Handling**:

| Error | Cause | Action |
|-------|-------|--------|
| Issue not found | Invalid key or no access | Abort: "Cannot add comment to {JIRA-KEY}. Verify ticket exists." |
| Comment too long | Jira comment size limit | Truncate: "Summary comment added. Full details in attached PRD." |
| Permission denied | User lacks comment permission | Warn: "Cannot comment. Manually copy from: {success-message}" |
| Network timeout | Jira API unavailable | Warn: "Comment failed. PRD attached successfully. Branch: {FEATURE_BRANCH_URL}" |

### 3. Update Ticket Status (Optional)

If the ticket is in "Backlog" or "To Do" status, optionally transition it to "Refinement" or "Ready for Grooming":

**Tool**: `mcp_mcp-atlassian_jira_transition_issue`

**Prerequisites**:
- Check available transitions: `mcp_mcp-atlassian_jira_get_transitions({issue_key})`
- Only proceed if "Refinement" or similar transition exists

**Inputs**:
- `issue_key`: The Jira Ticket Key
- `transition_id`: ID of the "Refinement" transition

**Implementation** (only if transition available):
```typescript
// First, get available transitions
const transitions = mcp_mcp-atlassian_jira_get_transitions({
  issue_key: "{JIRA-KEY}"
})

// Look for "Refinement", "Ready for Grooming", or similar
const refinementTransition = transitions.find(t => 
  t.name.includes("Refinement") || 
  t.name.includes("Ready for Grooming")
)

if (refinementTransition) {
  mcp_mcp-atlassian_jira_transition_issue({
    issue_key: "{JIRA-KEY}",
    transition_id: refinementTransition.id,
    comment: "PRD generated and attached. Ready for team review."
  })
}
```

**Error Handling**: Silently skip if transition not available or fails (non-critical).

### Success Confirmation

After all Jira operations complete:

```
✅ Jira Ticket Updated

**Ticket**: {JIRA-KEY}
**Title**: {ticket-summary}

**Updates Applied**:
✅ PRD attached: PRD-{TicketKey}-Plan.md
✅ Comment added with summary and branch link
{✅ Status transitioned to: Refinement} (if applicable)

**View Ticket**: https://jira.trimble.tools/browse/{JIRA-KEY}
```

### Partial Success Handling

If attachment succeeds but comment fails:
```
⚠️ Partial Success

**Ticket**: {JIRA-KEY}
✅ PRD attached successfully
❌ Failed to add comment (Error: {error-message})

**Manual Action Required**:
Add this comment to the ticket manually:
{formatted-comment-body}

**View Ticket**: https://jira.trimble.tools/browse/{JIRA-KEY}
```

### Complete Failure Handling

If both attachment and comment fail:
```
❌ Jira Update Failed

**Ticket**: {JIRA-KEY}
❌ Failed to attach PRD (Error: {error-message})
❌ Failed to add comment (Error: {error-message})

**PRD Available Locally**:
- File: PRD-{TicketKey}-Plan.md
- Branch: {branch-name}
- URL: {FEATURE_BRANCH_URL}

**Manual Actions Required**:
1. Go to: https://jira.trimble.tools/browse/{JIRA-KEY}
2. Attach the PRD file from your local repository
3. Add a comment with the summary (see console output above)

**Retry Command**:
/attach-prd {JIRA-KEY}
```

## Step 6: PRD Validation and Quality Assurance

### Purpose
After generating and committing the PRD, perform a comprehensive validation to ensure accuracy, completeness, and adherence to standards before finalizing the workflow.

### Action
Invoke the Angular Reviewer to validate the generated PRD file.

### 1. Trigger PRD Review

**Command**: Use the `/review` command to analyze the PRD file.

**Implementation**:
```
/review PRD-{TicketKey}-Plan.md
```

**Review Focus Areas**:
The Angular Reviewer will assess the PRD against these criteria:

1. **Completeness**
   - All required sections present (Overview, Technical Context, Architecture, Implementation Plan, etc.)
   - Acceptance criteria clearly defined
   - Test strategy detailed
   - Security considerations addressed

2. **Technical Accuracy**
   - Angular 20+ patterns correctly specified
   - Nx layering rules followed
   - Dependencies and library structure valid
   - State management approach appropriate

3. **Architectural Compliance**
   - Adheres to `.github/instructions/nx.instructions.md` guidelines
   - No forbidden dependency patterns
   - Library types correctly classified (feature, ui, data-access, util, api)
   - Domain boundaries respected

4. **Security & Best Practices**
   - Security requirements identified and addressed
   - Performance considerations documented
   - Accessibility requirements included
   - Error handling strategy defined

5. **Implementation Clarity**
   - Step-by-step implementation plan clear and actionable
   - File paths and component names specific
   - Code examples provided where beneficial
   - Dependencies between tasks explicit

### 2. Analyze Review Results

**Expected Output**: The `/review` command will produce:
- Overall quality score (0-100)
- Severity ratings for any issues (Low/Medium/High/Critical)
- Specific findings with line numbers/sections
- Suggested improvements or patches
- Risk assessment

### 3. Quality Gate Decision

Based on the review results, apply the following decision logic:

#### Scenario A: High Quality (Score ≥ 80, No Critical Issues)

**Condition**:
- Review score ≥ 80
- No Critical severity findings
- No High severity findings (or max 1 High with clear mitigation)

**Action**: **PROCEED** to Final Confirmation
- PRD is ready for team review and implementation
- Continue to "Final Confirmation" section

**Log**:
```
✅ PRD Validation PASSED

**Review Score**: {score}/100
**Severity Summary**: {Low: X, Medium: Y, High: Z}
**Quality Gate**: PASSED - Proceeding to finalization

The PRD meets quality standards and is ready for implementation.
```

#### Scenario B: Acceptable Quality with Minor Issues (Score 60-79 or 1-2 High Issues)

**Condition**:
- Review score 60-79, OR
- 1-2 High severity findings with actionable fixes
- No Critical severity findings

**Action**: **ITERATE** with targeted improvements
1. Extract specific issues from review findings
2. For each issue:
   - Apply suggested patch or improvement
   - Update the PRD file using `replace_string_in_file`
3. Re-run `/review PRD-{TicketKey}-Plan.md`
4. Re-evaluate against quality gate (max 2 iterations)

**Example Iteration**:
```typescript
// If review finds: "Missing test strategy in Acceptance Criteria"
// Action: Add test strategy section to PRD

replace_string_in_file({
  filePath: "PRD-{TicketKey}-Plan.md",
  oldString: "## Acceptance Criteria\n\n{existing-criteria}",
  newString: "## Acceptance Criteria\n\n{existing-criteria}\n\n### Testing Requirements\n- Unit tests for all services and components\n- Integration tests for NgRx effects and state management\n- E2E tests for critical user flows\n- Minimum 80% code coverage"
})
```

**Commit Updated PRD**:
```bash
git add PRD-{TicketKey}-Plan.md
git commit -m "docs({JIRA-KEY}): improve PRD based on validation feedback"
git push origin {branch-name}
```

**Log**:
```
⚠️  PRD Validation - Issues Found

**Review Score**: {score}/100
**Issues**: {count} findings require attention

**Actions Taken**:
✅ Applied {n} suggested improvements
✅ Addressed {specific issue 1}
✅ Addressed {specific issue 2}
✅ PRD updated and re-committed

**Re-validation**: Running review again...
```

#### Scenario C: Poor Quality (Score < 60 or Any Critical Issues)

**Condition**:
- Review score < 60, OR
- One or more Critical severity findings, OR
- 3+ High severity findings

**Action**: **ABORT** and request human intervention
1. Do not proceed to Final Confirmation
2. Report comprehensive validation failure
3. Preserve PRD in branch for manual review
4. Provide actionable guidance for remediation

**Log**:
```
❌ PRD Validation FAILED - Quality Gate Not Met

**Review Score**: {score}/100
**Critical Issues**: {count}
**High Issues**: {count}
**Quality Gate**: FAILED - Human review required

═══════════════════════════════════════════════════════════════

🚨 CRITICAL FINDINGS

{List each Critical finding with:
  - Section/Line reference
  - Description
  - Required action
}

⚠️  HIGH PRIORITY FINDINGS

{List each High severity finding with:
  - Section/Line reference
  - Description
  - Suggested fix
}

═══════════════════════════════════════════════════════════════

📋 REMEDIATION PLAN

The generated PRD requires significant improvement before implementation.

**Immediate Actions Required**:
1. Review the PRD file: PRD-{TicketKey}-Plan.md (in branch {branch-name})
2. Address all Critical findings listed above
3. Consider these potential root causes:
   - Jira ticket lacks sufficient detail → Enhance ticket description
   - Complex feature requiring architectural design → Schedule design session
   - Missing context in codebase analysis → Re-run with focused searches
   - Ambiguous requirements → Clarify with product owner

**Options**:
A. **Manual Enhancement**: Edit PRD-{TicketKey}-Plan.md directly in the branch
B. **Re-generate**: Fix Jira ticket and run: /create-prd {JIRA-KEY} --verbose
C. **Split Feature**: Break into smaller tickets and generate separate PRDs
D. **Architectural Spike**: Create a technical spike ticket first

**Support**:
- PRD Location: {FEATURE_BRANCH_URL}
- Review Results: Available in chat history above
- Guidance: .github/instructions/create-prd.instructions.md

═══════════════════════════════════════════════════════════════

⛔ WORKFLOW ABORTED

This workflow has been halted pending PRD quality improvement.
Do not proceed to implementation without addressing the findings above.
```

**Jira Update** (Add warning comment):
```markdown
⚠️ **PRD Validation Alert**

The auto-generated PRD has been flagged during quality review and requires human intervention before proceeding.

**Validation Score**: {score}/100 ❌
**Critical Issues**: {count}
**Status**: ⛔ BLOCKED - Do not implement without PRD review

**PRD Location**: [{branch-name}]({FEATURE_BRANCH_URL})

**Next Steps**:
1. Review detailed findings in GitHub Copilot chat
2. Address critical issues identified
3. Enhance PRD manually or re-generate
4. Re-validate with: `/review PRD-{TicketKey}-Plan.md`

---
*Automated Quality Gate Failed - Manual Review Required*
```

### 4. Iteration Limit

**Maximum Iterations**: 2 automatic improvement cycles

**Rationale**: 
- After 2 iterations, if quality gate still not met, the issue is likely structural (bad requirements, missing context, architectural complexity)
- Human judgment required to determine path forward

**After Max Iterations**:
```
⚠️  PRD Validation - Maximum Iterations Reached

**Iterations Completed**: 2
**Current Score**: {score}/100
**Status**: Requires manual intervention

The PRD has been improved but still does not meet the quality threshold.
This typically indicates:
- Requirements need clarification from stakeholders
- Feature complexity requires architectural design session
- Ticket should be split into smaller, focused stories

**PRD Status**: Committed to branch {branch-name} with improvements applied
**Recommendation**: Schedule grooming session to refine requirements

Proceeding to Final Confirmation with quality warnings...
```

### Error Handling

| Error | Cause | Action |
|-------|-------|--------|
| Review command fails | Angular Reviewer unavailable | Warn and skip validation: "⚠️ Unable to validate PRD. Manual review recommended." → Proceed |
| PRD file not found | File path incorrect | Abort: "❌ PRD file not found at expected location. Check branch {branch-name}." |
| Review timeout | Large PRD file | Retry once, then warn: "⚠️ Review timeout. Perform manual validation." → Proceed |
| Cannot re-commit after fixes | Git error | Abort: "❌ Failed to commit PRD improvements. Manual intervention required." |

### Success Criteria

For the validation step to be considered successful:
- ✅ Review command executed without errors
- ✅ Quality score assessed and documented
- ✅ Decision logic applied (Proceed/Iterate/Abort)
- ✅ If iteration needed, improvements applied and re-validated
- ✅ Final quality status clear (Pass/Warn/Fail)

## Final Confirmation

### Success Summary

Report the successful completion of the workflow with comprehensive details:

```
🎉 PRD Generation Workflow Complete!

═══════════════════════════════════════════════════════════════

📋 JIRA TICKET
  Ticket: {JIRA-KEY}
  Title: {ticket-summary}
  Type: {issue-type}
  Priority: {priority}

📊 PRD QUALITY METRICS
  Initial Quality Score: {score}/100 - {interpretation}
  Validation Review Score: {validation-score}/100
  Validation Status: {✅ PASSED | ⚠️ PASSED WITH WARNINGS | ❌ FAILED}
  Complexity: {points} story points ({size})
  Risk Level: {risk-score} - {risk-level}

📁 DELIVERABLES
  ✅ PRD File: PRD-{TicketKey}-Plan.md
  ✅ Feature Branch: {branch-name}
  ✅ Jira Attachment: Uploaded
  ✅ Jira Comment: Added
  ✅ PRD Validated: {validation-summary}

🔗 LINKS
  Branch: {FEATURE_BRANCH_URL}
  Jira: https://jira.trimble.tools/browse/{JIRA-KEY}

📐 TECHNICAL SUMMARY
  Affected Domains: {domains}
  New Libraries: {count}
  Components: {count}
  State Management: {strategy}

⚠️  ATTENTION ITEMS
  {If quality < 75 or risk > Medium}
  - Requires architectural review before implementation
  - {Specific concerns}

═══════════════════════════════════════════════════════════════

🚀 NEXT STEPS

1. REVIEW
   - Open the PRD in branch: {branch-name}
   - Validate technical approach and architecture
   - Check acceptance criteria completeness

2. REFINE
   - Discuss in grooming/planning session
   - Adjust story point estimate if needed
   - Address any architectural concerns

3. APPROVE
   - Get technical lead sign-off
   - Ensure security review if needed
   - Confirm test strategy with QA

4. IMPLEMENT
   - Assign to developer
   - Create implementation branch from: {branch-name}
   - Follow PRD implementation plan step-by-step

5. TRACK
   - Link PRs back to {JIRA-KEY}
   - Update ticket status as work progresses
   - Check off acceptance criteria as completed

═══════════════════════════════════════════════════════════════

💡 TIPS

- Use '/review' command on PRD file for additional validation
- Run 'npx nx graph' to visualize proposed library structure
- Check '.github/instructions/nx.instructions.md' for layering rules
- Reference '.github/copilot-instructions.md' for Angular 20+ patterns

═══════════════════════════════════════════════════════════════
```

### Troubleshooting Common Issues

#### Issue: PRD Quality Score < 60

**Problem**: Generated PRD lacks sufficient detail or technical accuracy.

**Actions**:
1. Review the Jira ticket - ensure sufficient details in description
2. Re-run with additional context: `/create-prd {JIRA-KEY} --verbose`
3. Manually enhance PRD sections that are vague or incomplete
4. Consider splitting into multiple smaller tickets

#### Issue: High Risk Score (36+)

**Problem**: Proposed changes carry significant architectural risk.

**Actions**:
1. **Mandatory**: Schedule architectural review meeting
2. Present PRD to tech leads and architects
3. Consider proof-of-concept (POC) spike first
4. May need to break into phased approach
5. Document architectural decision records (ADRs)

#### Issue: Complexity > 13 Story Points

**Problem**: Feature is too large for single sprint.

**Actions**:
1. Decompose into smaller features (MVPs)
2. Create multiple Jira tickets with dependencies
3. Implement in phases with feature flags
4. Generate separate PRDs for each phase

#### Issue: Jira Update Failed

**Problem**: Unable to attach PRD or add comment to ticket.

**Actions**:
1. Verify Jira credentials and permissions
2. Check network connectivity to Jira
3. Manually attach PRD from local file: `PRD-{TicketKey}-Plan.md`
4. Copy comment template from terminal output
5. Retry with: `/attach-prd {JIRA-KEY}`

#### Issue: Git Push Failed

**Problem**: Branch committed locally but not pushed to remote.

**Actions**:
1. Check network connectivity to Bitbucket
2. Verify write permissions to MP/mepworkspace
3. Manually push: `git push -u origin {branch-name}`
4. If still fails, contact DevOps for repository access

#### Issue: Dependency Graph Violations Detected

**Problem**: Proposed library structure violates Nx layering rules.

**Actions**:
1. Review `.github/instructions/nx.instructions.md` for rules
2. Adjust library dependencies in PRD
3. Move shared logic to appropriate lib types (api, util)
4. Consult with architect for cross-domain concerns

#### Issue: PRD Validation Failed (Score < 60 or Critical Issues)

**Problem**: Automated validation detected critical quality issues in the generated PRD.

**Root Causes**:
- Insufficient detail in Jira ticket description
- Ambiguous or conflicting requirements
- Complex feature requiring upfront architectural design
- Missing context during codebase analysis

**Actions**:
1. **Review Validation Report**: Check detailed findings in chat history
2. **Address Critical Issues**:
   - Missing sections → Add required content to PRD
   - Architectural violations → Redesign library structure
   - Unclear implementation → Add specific steps and examples
   - Security gaps → Add security requirements and patterns
3. **Improve Source Material**:
   - Enhance Jira ticket with detailed acceptance criteria
   - Add technical constraints and requirements
   - Include mockups, diagrams, or references
4. **Re-generate**: After improving Jira ticket: `/create-prd {JIRA-KEY}`
5. **Manual Fix**: Edit PRD-{TicketKey}-Plan.md in branch, then re-validate: `/review PRD-{TicketKey}-Plan.md`
6. **Escalate**: If validation still fails, schedule architectural design session

**When to Split Ticket**:
If validation reveals the feature is too complex (multiple concerns, cross-domain dependencies, high risk):
- Break into smaller, focused tickets
- Create a parent Epic to track overall feature
- Generate separate PRDs for each sub-ticket

#### Issue: Validation Iteration Limit Reached

**Problem**: PRD improved through 2 iterations but still doesn't meet quality threshold.

**Interpretation**: The issue is likely structural, not just lacking detail.

**Actions**:
1. **Schedule Grooming Session**: Discuss requirements with team and product owner
2. **Architectural Review**: Present to tech leads for design guidance
3. **Create Spike Ticket**: Research and prototype solution before full PRD
4. **Accept with Warnings**: Document known gaps and proceed cautiously with team agreement

**Decision Framework**:
- Score 50-59: Likely salvageable with targeted manual edits
- Score 40-49: Requires significant rework or ticket split
- Score < 40: Ticket needs clarification; defer PRD generation

═══════════════════════════════════════════════════════════════

### Post-Generation Commands

After PRD generation, these commands are available:

| Command | Purpose |
|---------|---------|
| `/review PRD-{TicketKey}-Plan.md` | Validate PRD with Angular Reviewer |
| `/refactor PRD-{TicketKey}-Plan.md` | Get suggestions for improvement |
| `/attach-prd {JIRA-KEY}` | Retry Jira attachment if it failed |
| `/review branch` | Review all changes in feature branch |
| `npx nx graph --focus {new-lib}` | Visualize proposed library in dep graph |

═══════════════════════════════════════════════════════════════
