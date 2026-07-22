---
name: unit-testing
description: Unit testing conventions for Angular/Nx monorepo using Jest + ng-mocks. Covers testing philosophy, style conventions, mock lifecycle, signal/observable mocking, mock strategy, artifact-specific expectations (components, services, NgRx), test organization, review checklist, and architecture rules. Use when writing, reviewing, or generating spec files.
---

# Unit Testing Conventions

Comprehensive unit testing guidance for the MEP Workspace Angular/Nx monorepo.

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

- **Declare mocks at top-level `describe` scope as uninitialized `let` variables.** Initializing at declaration shares one instance across every test in the file; uninitialized `let` + `beforeEach` assignment guarantees a fresh instance per test.

```typescript
let myServiceMock: MyService;
```

- `jest.resetAllMocks()` must be the **first statement** in `beforeEach`. This resets spy call counts and return values so no test leaks into the next.
- **Initialize mocks e.g. via `MockService()` in `beforeEach` with minimal defaults i.e. prevent runtime errors; they are **not** for assertions, then configure TestBed in the same `beforeEach`** so the provider binding picks up the fresh instance:

```typescript
beforeEach(() => {
  jest.resetAllMocks();
  myMock = MockService(MyService, { myProp: '' /* minimal defaults */ });
  TestBed.configureTestingModule({
    providers: [{ provide: MyService, useValue: myMock }],
  });
});
```

- **Each test owns its scenario state.** Set assertion relevant mock values at the top of the specific test i.e. `it` block, not in `beforeEach`.
  **Do not use nested `beforeEach` for scenario state.** It hides preconditions and breaks the ability to read a test in isolation. Top-level `beforeEach` is for environment setup (TestBed config, default mock construction) only.
- **For shared scenario setup, extract a named helper inside the relevant `describe`** and call it explicitly at the start of each `it`. The helper returns what the test within the describe needs to run (e.g., the system under test, or a configured mock). This keeps setup DRY without obscuring test preconditions.

```typescript
const setupWithEstimate = (estimateId: string) => {
  estimatesApiMock.selectedEstimateId = signal(estimateId);
  const subject = TestBed.inject(MyService);
  subject.init();
  return subject;
};
```

## Signal & Observable Mocking

- Assign directly to mock properties: `mock.prop = signal(value)`.
- No wrappers needed - `MockService` creates a plain object with writable properties.

### Observable defaults and per-test emissions

- Use `EMPTY` as the minimal default for Observable properties that the component subscribes to but does not need an initial emission at construction time. This satisfies the dependency without influencing any assertion:

```typescript
// beforeEach — minimal, not for assertions:
takeoffPricingFacade = MockService(TakeoffPricingFacade, { takeoffPricing$: EMPTY });
```

- When a test needs the Observable to emit specific values over the lifetime of the component, create a local `BehaviorSubject` inside the `it` block and assign it directly to the mock property before initializing the component:

```typescript
it('should update datasource when pricing changes', () => {
  // Arrange
  const pricingSubject = new BehaviorSubject<TakeoffPricing>({ priceTotal: 10 });
  takeoffPricingFacade.takeoffPricing$ = pricingSubject.asObservable();
  initComponent();

  // Act
  pricingSubject.next({ priceTotal: 20 });

  // Assert
  expect(component.gridOptions.dataSource).toEqual([expect.objectContaining({ priceTotal: 20 })]);
});
```

- **Do not share `BehaviorSubject` instances across tests** — declare them locally inside each `it` block. A shared subject accumulates emissions across tests and breaks isolation.

## Mock Strategy

| Scenario                                    | Preferred approach                                                                                                                   |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Angular service dependency                  | `let mock: Dep` at `describe` scope; initialized via `MockService(Dep)` in `beforeEach`; test-specific values set in each `it` block |
| Shared scenario setup across multiple tests | Named setup helper function inside the `describe` block; called explicitly at the top of each `it`                                   |
| Methods asserted across many tests          | `MockService(Dep, { method: jest.fn() })` in `beforeEach`                                                                            |
| All methods need spying                     | `spyOnAllFunctions(mock)` in `beforeEach`                                                                                            |
| One-off spy for a single test               | `jest.spyOn(mock, 'method')` inline in the `it` block                                                                                |
| NgRx store                                  | `provideMockStore` with typed initial state                                                                                          |
| HTTP calls                                  | `HttpTestingController` (`provideHttpClientTesting`)                                                                                 |
| Component children                          | `ng-mocks` `MockComponent` / `MockModule` / `MockDirective`                                                                          |
| Observable needing per-test emissions       | `EMPTY` as minimal default in `beforeEach`; local `BehaviorSubject` + direct property assignment at the top of each `it`             |

## Provider Registration

- Use `useValue: mock` or `useFactory: () => mock` for `MockService` mocks — both resolve the same fresh reference since `TestBed.configureTestingModule` is called in `beforeEach` after assignment.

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
- Call `httpMock.verify()` in `afterEach` to assert no unexpected outstanding requests were made.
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

## Review Verification Checklist

After writing or reviewing a spec file, run through these checks in order:

### Mock Lifecycle

- [ ] All mocks declared as uninitialized `let` at describe scope — not `const`, not initialized at declaration.
- [ ] `jest.resetAllMocks()` is the **first statement** in `beforeEach`.
- [ ] All mocks are re-created via `MockService()` (or equivalent) inside `beforeEach`.

### Minimal Defaults

- [ ] Every value set in `beforeEach` is **the minimum needed to prevent a runtime error**, not a value that any `expect(...)` asserts against.
- [ ] **Cross-reference check:** for every value assigned in `beforeEach`, search all `expect(...)` calls in the file — if any assertion expects that exact value, it must be moved into the `it` block that owns that scenario.
- [ ] Observable properties default to `EMPTY` unless the component requires an emission at construction time.
- [ ] `BehaviorSubject` instances that drive per-test scenarios are declared locally inside `it` blocks, not shared at describe scope.

### Test Isolation

- [ ] No `BehaviorSubject` or mutable state shared between tests at describe scope.
- [ ] No nested `beforeEach` used for scenario state — only top-level `beforeEach` for environment setup.
- [ ] Each `it` block is self-contained: the scenario is readable without needing to look at `beforeEach`.
- [ ] No `xit`/`xdescribe` without a tracking-ticket comment; no real HTTP calls; no raw `setTimeout`/`setInterval` (use `fakeAsync`/`tick()`); `httpMock.verify()` present for any spec using `HttpTestingController`.

### Naming & Structure

- [ ] All test names follow `should ... when ...` pattern.
- [ ] `describe` blocks group by behavior, not method name.
- [ ] AAA comments (`// Arrange`, `// Act`, `// Assert`) present in complex multi-step tests.

## Architecture & Security Rules

- No cross-domain forbidden imports in test files.
- No hardcoded secrets, tokens, or bypass patterns.
- Follow Angular and Nx repo conventions — keep spec files co-located with their source.
- Do not add new test dependencies without explicit approval.
