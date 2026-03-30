---
agent: 'Unit Test Generator'
tools: ['agent', 'search/changes', 'search/codebase', 'read/readFile', 'edit/createFile', 'execute', 'nx-mcp-server/*']
description: 'Generate or update unit tests for added functionality from current branch changes using local project test conventions'
argument-hint: '[--base develop|main] [--files <path1,path2>] [--dry-run]'
---

# Create UT

Generate unit tests for newly added functionality by analyzing branch changes and matching existing UT style in the nearest scope.

## Command Usage

```bash
/create-ut
/create-ut --base develop
/create-ut --files libs/sxui/example/feature/src/lib/my.service.ts
/create-ut --dry-run
```

## Default Behavior

1. Detect changed source files from branch diff against `develop`.
2. Generate or update `.spec.ts` files for added behavior using the style baseline from the nearest scope.
3. Run Nx tests for affected project(s).
4. Confirm all coverage thresholds pass (100% branches/functions/lines/statements per `jest.config.mts`). Iterate until green.
5. Return a concise report with created/updated tests, coverage result, and assumptions.

## Options

| Flag | Description | Default |
|------|-------------|---------|
| `--base` | Base branch for diff (`main` or `develop`) | `develop` |
| `--files` | Comma-separated explicit source file list (bypass diff discovery) | not set |
| `--dry-run` | Analyze and propose test changes without writing files or running tests | `false` |

## Output Format

Return this summary after execution:

1. Source files analyzed
2. Test files created/updated
3. Style source selected for each test file
4. Nx test commands executed and result
5. Coverage result (pass/fail) per project — must meet 100% branches/functions/lines/statements
6. Assumptions, fallbacks, or unresolved gaps

> Full behavior policy (style inheritance, generation rules, verification, error handling, constraints) is defined in `.github/agents/unit-test-generator.agent.md`.
