# Jest Coverage Threshold Update Script

This script automatically updates `jest.config.ts` files with coverage thresholds based on test run failures in CI/CD logs.

## Purpose

When unit tests fail due to increased code coverage (actual coverage exceeds current thresholds), this script:
1. Parses the CI/CD log file to extract actual coverage percentages
2. Locates the corresponding `jest.config.ts` files in the monorepo
3. Updates them with `coverageThreshold` configuration matching the actual coverage

## Usage

### Prerequisites

- Node.js 18+ with `tsx` (will be auto-installed if needed)
- A Bamboo/CI log file containing test results

### Running the Script

```bash
# From workspace root
npx tsx tools/update-coverage-thresholds.ts <path-to-log-file>

# Example
npx tsx tools/update-coverage-thresholds.ts plan-1425672156-KARMAANGJOB-6.txt
```

### Output

The script will:
- Parse the log file and extract coverage data for each project
- Search for the corresponding `jest.config.ts` file
- Add or skip coverage threshold configuration
- Print a summary of updated/skipped/not-found files

Example output:
```
📖 Parsing log file: plan-1425672156-KARMAANGJOB-6.txt

📊 Found coverage data for 290 projects

✅ Updated libs/shared/platform/project-files/feature/jest.config.ts
⏭️  Skipping libs/shared/legacy/utils-common/jest.config.ts (already has coverageThreshold)
💯 Skipping libs/shared/utilities/logger/jest.config.ts (coverage already at 100%)
❌ Could not find jest.config.ts for: some-project

📈 Summary:
   ✅ Updated: 32
   ⏭️  Skipped (already configured): 152
   💯 Skipped (100% coverage): 94
   ❌ Not found: 12
```

## How It Works

### 1. Log Parsing

The script scans the log file for:
- Project names: `nx run <project-name>:test`
- Coverage summaries containing:
  ```
  Statements   : 100% ( 118/118 )
  Branches     : 98.03% ( 50/51 )
  Functions    : 100% ( 39/39 )
  Lines        : 100% ( 106/106 )
  ```

### 2. File Location

For each project, it:
1. Searches `libs/` and `apps/` directories
2. Finds the `project.json` with matching name
3. Locates the `jest.config.ts` in the same directory

### 3. Coverage Evaluation

The script checks coverage values:
- **If all metrics are 100%**: No threshold is added (project already has perfect coverage)
- **If any metric is below 100%**: Threshold configuration is added

This ensures we only track thresholds for projects that need them, keeping configs clean for projects with full coverage.

### 4. File Update

If a `jest.config.ts` doesn't already have `coverageThreshold` and coverage is below 100%, it adds:

```typescript
export default jestConfigBuilder('project-name', {
    coverageThreshold: {
      global: {
        statements: 100,
        branches: 98,
        functions: 100,
        lines: 100,
      },
    },
  });
```

The percentages are floored (e.g., 98.03% → 98) to prevent future failures due to minor coverage fluctuations.

**Note:** Projects with 100% coverage across all metrics (statements, branches, functions, lines) will NOT have a threshold configuration added, since they already have perfect coverage and don't need explicit thresholds.

## Files Modified

After running, you can review changes with:
```bash
git diff --stat
git diff libs/path/to/project/jest.config.ts
```

## Common Issues

### "Could not find jest.config.ts"

Some projects may:
- Not have a `jest.config.ts` file (karma tests only)
- Have non-standard directory structures
- Be apps vs libs with different naming conventions

These require manual investigation.

### Already Has Coverage Threshold

Files with existing `coverageThreshold` are skipped to preserve custom configurations.

### Syntax Errors After Update

If the generated files have syntax issues, verify:
- The `jestConfigBuilder` pattern matches your project
- Run the fix script: `npx tsx tools/fix-jest-config-syntax.ts`

## Maintenance

### Updating the Script

The script is located at `tools/update-coverage-thresholds.ts`. Key areas:

- **Log parsing regex**: Adjust if CI log format changes
- **File search logic**: Update if project structure changes
- **Coverage rounding**: Currently floors percentages

### Testing Changes

Test on a subset first:
```bash
# Create a test log with just one project
grep -A 50 "shared-platform-project-files-feature" plan-*.txt > test-log.txt
npx tsx tools/update-coverage-thresholds.ts test-log.txt
```

## Related Tools

- `tools/fix-jest-config-syntax.ts` - Fixes syntax errors in bulk
- `jest.config-builder.ts` - The builder function used by jest configs

## References

- [NX Testing Documentation](https://nx.dev/recipes/other/adding-test-coverage)
- [Jest Coverage Configuration](https://jestjs.io/docs/configuration#coveragethreshold-object)