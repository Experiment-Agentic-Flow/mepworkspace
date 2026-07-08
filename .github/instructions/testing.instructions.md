---
applyTo: "**/*.spec.ts"
---

> Unit testing conventions for the MEP Workspace Angular/Nx monorepo.
> For full conventions, patterns, and examples, load: `.github/skills/unit-testing/SKILL.md`
> For automated test generation with diff-discovery, load: `.github/agents/unit-test-generator.agent.md`

## Prohibited

- ❌ `xit` / `xdescribe` without a tracking-ticket comment (e.g. `// TODO(HON-1234): re-enable once flake is fixed`) — skipped tests must always reference why and when they'll return.
- ❌ Real HTTP calls in tests — use `HttpTestingController` (`provideHttpClientTesting`); call `httpMock.verify()` in `afterEach` (canonical source: `.github/skills/unit-testing/SKILL.md`).
- ❌ Raw `setTimeout` / `setInterval` in tests — use `fakeAsync` + `tick()`.
- ❌ `jest.setTimeout` to mask a slow test — fix the underlying test instead.

## Coverage Requirement

The workspace enforces **100% branches, functions, lines, and statements** globally (`jest.config.mts → coverageThreshold`). Every spec file must meet this threshold — never leave uncovered branches or optional paths.

