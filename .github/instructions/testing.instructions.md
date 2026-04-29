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

## Mock Strategy

| Scenario | Preferred approach |
|---|---|
| Angular service dependency | `jest.spyOn` or `ng-mocks` `MockProvider` |
| NgRx store | `provideMockStore` with typed initial state |
| HTTP calls | `HttpTestingController` (`provideHttpClientTesting`) |
| Component children | `ng-mocks` `MockComponent` / `MockDirective` |

## Coverage Requirement

The workspace enforces **100% branches, functions, lines, and statements** globally (`jest.config.mts → coverageThreshold`). Every spec file must meet this threshold — never leave uncovered branches or optional paths.

## Artifact-Specific Expectations

### Components
- Cover render paths, user interactions, and `@Input`/`@Output` bindings.
- Test conditional rendering driven by signals or observables.

### Services
- Cover success and error paths.
- Mock all outbound HTTP calls via `HttpTestingController`.
- Assert observable completion and error propagation.

### NgRx (effects / reducers / facades / selectors)
- Effects: dispatch triggering action, success action, and error action branches.
- Reducers: verify state shape after each action.
- Facades: assert `store.dispatch` calls and `store.select` projections.
- Selectors: test with varied store state snapshots.

## Architecture & Security Rules

- No cross-domain forbidden imports in test files.
- No hardcoded secrets, tokens, or bypass patterns.
- Follow Angular and Nx repo conventions — keep spec files co-located with their source.
- Do not add new test dependencies without explicit approval.
