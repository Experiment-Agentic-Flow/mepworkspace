---
agent: 'Unit Test Generator'
tools: ['agent', 'search/changes', 'search/codebase', 'read/readFile', 'edit/createFile', 'execute', 'nx-mcp-server/*']
description: 'Generate or update unit tests for added functionality from current branch changes using local project test conventions'
argument-hint: '[--base main|develop] [--files <path1,path2>] [--dry-run]'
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
2. Generate or update `.spec.ts` files for added behavior.
3. Match existing test style from closest specs first.
4. Run Nx tests for affected project(s).
5. Return a concise report with created/updated tests and assumptions.

## Options

| Flag | Description | Default |
|------|-------------|---------|
| `--base` | Base branch for diff (`main` or `develop`) | `develop` |
| `--files` | Comma-separated explicit source file list (bypass diff discovery) | not set |
| `--dry-run` | Analyze and propose test changes without writing files or running tests | `false` |

## Style Matching Policy

Style baseline priority:

1. Same folder test files
2. Same feature/lib test files
3. Same app/domain test files
4. Repository baseline patterns in `.github/prompts/snippet-ts.prompt.md`

If fallback (4) is used, include an explicit assumption in the output.

## Generation Rules

- Create tests only for added functionality in changed code.
- Preserve existing naming and structure conventions.
- Use established mocking and TestBed patterns already used in that area.
- Keep tests deterministic and focused on behavior.

## Validation Rules

- Use Nx commands for verification (`nx run <project>:test`).
- Do not introduce new dependencies.
- Respect monorepo boundary constraints and security rules.

## Output Format

Return this summary after execution:

1. Source files analyzed
2. Test files created/updated
3. Style source selected for each test file
4. Nx test commands executed and result
5. Assumptions, fallbacks, or unresolved gaps

## References

- `.github/agents/unit-test-generator.agent.md`
- `.github/agents/angular-reviewer.agent.md`
- `.github/skills/angular-patterns/SKILL.md`
- `.github/skills/nx-patterns/SKILL.md`
- `.github/instructions/security.instructions.md`
