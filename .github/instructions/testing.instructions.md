---
applyTo: "**/*.spec.ts"
---

> Unit testing conventions for the MEP Workspace Angular/Nx monorepo.
> For automated test generation with diff-discovery, load: `.github/agents/unit-test-generator.agent.md`

## Testing Philosophy

- Tests are **documentation of expected behavior**.
- Tests should be **readable, maintainable, and deterministic**.
- Tests should be **fast** and **reliable**.
- Tests should provide **business value**, not just coverage metrics.
- Unit tests must validate **business logic**, **domain rules**, and **decision-making code**.
- Tests should cover **edge cases** and **error paths**, not just happy paths.

## Style Conventions

- Use **Jest + Jasmine** style: `describe`, `it`, `beforeEach`.
- Name tests using the `should ... when ...` pattern.
- Follow **Arrange–Act–Assert** (AAA) structure within each `it` block.
- Keep tests isolated — no shared mutable state between test cases.
- Use `TestBed` setup patterns matching those already used in the same library/feature.

## Mock Lifecycle

- Declare mocks at `describe` scope as `const` via `MockService()`. The reference is reused across all tests; only properties are overwritten per test.
- `jest.clearAllMocks()` must be the **first statement** in `beforeEach`. This resets spy call counts and return values so no test leaks into the next.
- Initialize mocks with **minimal defaults** in `beforeEach` — just enough to satisfy initialization-time dependencies (e.g., `signal('')`, `of('')`). These values exist to prevent runtime errors, not for assertions.
- Each test sets its own mock values **before acting**. Never rely on `beforeEach` defaults for assertions.
- A nested `describe` may set mock values in its own `beforeEach` when those values apply to **all tests** in that group.

## Signal & Observable Mocking

- Assign directly to mock properties: `mock.prop = signal(value)`.
- No wrappers needed - `MockService` creates a plain object with writable properties.

## Mock Strategy

| Scenario | Preferred approach |
|---|---|
| Angular service dependency | `const mock = MockService(Dep)` declared at `describe` scope; minimal defaults in `beforeEach`; test-specific values set in each `it` block |
| Methods asserted across many tests | `MockService(Dep, { method: jest.fn() })` declared at `describe` scope |
| All methods need spying | `spyOnAllFunctions(mock)` in `beforeEach` |
| One-off spy for a single test | `jest.spyOn(mock, 'method')` inline in the `it` block |
| NgRx store | `provideMockStore` with typed initial state |
| HTTP calls | `HttpTestingController` (`provideHttpClientTesting`) |
| Component children | `ng-mocks` `MockComponent` / `MockModule` / `MockDirective` |

## Provider Registration

- Use `useValue: mock` for `const` object mocks (preferred — simpler, reference never changes).
- Use `useFactory: () => value` only for `InjectionToken` primitives (strings, numbers).

## Coverage Requirement

The workspace enforces **100% branches, functions, lines, and statements** globally (`jest.config.mts → coverageThreshold`). Every spec file must meet this threshold — never leave uncovered branches or optional paths.

## Artifact-Specific Expectations

### Components
- Cover render paths, user interactions, and `@Input`/`@Output` bindings.
- Test conditional rendering driven by signals or observables.
- Use a deferred `createComponent()` function so each test can configure mocks **before** the component initializes and signals/computed values resolve.
- Shallow-render standalone components via `overrideComponent` — swap real child imports for `MockComponent` / `MockModule`. Do not use `schemas: [NO_ERRORS_SCHEMA]` with standalone components.
- Query child components via `By.directive(ChildComponent)`, not CSS selectors. This is type-safe and refactor-proof.
- Query DOM elements via `data-testid` attributes (`By.css('[data-testid="my-element"]')`), not `id` or `class` selectors. Test selectors are decoupled from styling and remain stable across CSS refactors.

### Services
- Name the system under test `subject`: `const subject = TestBed.inject(MyService);`.
- Cover success and error paths.
- Mock all outbound HTTP calls via `HttpTestingController`.
- Assert observable completion and error propagation.

### NgRx (effects / reducers / facades / selectors)
- Effects: dispatch triggering action, success action, and error action branches.
- Reducers: verify state shape after each action.
- Facades: assert `store.dispatch` calls and `store.select` projections.
- Selectors: test with varied store state snapshots.

## Test Organization

- `describe` blocks group by **behavior/feature** over by method name. Tests document what the code does, not its internal structure / implementation.
- Private methods are tested indirectly through the public behavior they support.
- Use `// Arrange`, `// Act`, `// Assert` comments in complex multi-step tests. Omit in simple single-assertion tests.

## Architecture & Security Rules

- No cross-domain forbidden imports in test files.
- No hardcoded secrets, tokens, or bypass patterns.
- Follow Angular and Nx repo conventions — keep spec files co-located with their source.
- Do not add new test dependencies without explicit approval.
