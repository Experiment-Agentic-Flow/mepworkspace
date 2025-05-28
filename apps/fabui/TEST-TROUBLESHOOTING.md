# FABUI Test Setup Troubleshooting

Based on the test run, we need to address the following issues:

## Issues Identified

1. **Test Suite Empty Warning**: All test files are reporting "Your test suite must contain at least one test."
2. **tsConfig Deprecation Warning**: The "tsConfig" option in the test target is deprecated.

## Solutions

### 1. Test Suite Empty Warning

This often happens when:
- The test files aren't being properly compiled
- There's an issue with the Jest configuration
- The test environment setup is incomplete

#### Potential Fixes:

1. **Global Setup File**: Make sure the `jest.setup.ts` file is correctly configured and imported.

2. **Add Basic Test**: Add a simple test to verify Jest is working:
   ```typescript
   describe('Basic test', () => {
     it('should pass', () => {
       expect(true).toBeTruthy();
     });
   });
   ```

3. **Check Jest Config**: Ensure the jest.config.ts file is properly set up with:
   - Correct moduleNameMapper for imports
   - Proper test environment
   - Correct transformations

4. **Add Mocks for Angular**: Make sure Angular dependencies are properly mocked:
   ```typescript
   // Add to jest.setup.ts
   jest.mock('@angular/core', () => ({
     ...jest.requireActual('@angular/core'),
     Component: () => () => {},
     Directive: () => () => {},
     Injectable: () => () => {},
   }));
   ```

### 2. tsConfig Deprecation Warning

Update the project.json file to remove the tsConfig option from the test target and configure ts-jest in the jest.config.ts file instead:

```typescript
// jest.config.ts
export default jestConfigBuilder('fabui', {
  transform: {
    '^.+\\.(ts|js|html)$': ['ts-jest', {
      tsconfig: '<rootDir>/tsconfig.spec.json',
    }],
  },
  coverageThreshold: {
    global: {
      statements: 80,
      branches: 70,
      functions: 80,
      lines: 80,
    },
  },
});
```

## Next Steps

1. Implement the fixes above
2. Run tests with verbose output to get more details:
   ```bash
   npx nx test fabui --verbose
   ```
3. If tests still fail, examine the specific error messages in detail
4. Consider running tests for a single file to isolate issues:
   ```bash
   npx nx test fabui --testPathPattern=app.component.spec.ts
   ```
