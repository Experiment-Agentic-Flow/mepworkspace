# Unit Testing Integration Notes

This document provides specific guidance for working with unit tests in the MEP Workspace, focusing particularly on meeting coverage thresholds and ensuring tests pass successfully.

## Current Coverage Requirements

Coverage requirements vary by project, but for the `fabui` app specifically:

- **Statements**: 80%
- **Branches**: 70% 
- **Functions**: 80% (currently at 75%, needs to be 80%)
- **Lines**: 80%

## Running Tests with Coverage

To run tests for the `fabui` app with coverage:

```powershell
npx nx test fabui --code-coverage
```

Coverage reports are generated in:
- HTML: `testreports/fabui/coverage/index.html` (open in browser for interactive report)
- LCOV: `testreports/fabui/coverage/lcov.info` (for integration with tools)
- Console: Summary output in the terminal

## Identifying Coverage Gaps

To identify functions that are not covered by tests:

1. Open the HTML coverage report
2. Look for red highlighted sections in the code
3. Focus on files with low function coverage percentages
4. Create tests for the uncovered functions

Common areas that might need coverage:
- Utility functions
- Edge case handling in components
- Error handling paths
- Conditional logic branches

## Strategies for Increasing Function Coverage

1. **Simple Utility Functions**: For simple utility functions like those in `basic.spec.ts`, create targeted tests that verify functionality with various inputs.

2. **Component Methods**: For component methods:
   - Test initialization logic
   - Test event handlers
   - Test UI state changes
   - Test component interactions

3. **Service Methods**: For service methods:
   - Test API calls (using HttpTestingController)
   - Test data transformations
   - Test error handling

4. **NgRx Elements**:
   - Test actions, reducers, selectors, and effects
   - Ensure all action handlers in reducers are covered
   - Test all paths in effects

## Common Test Patterns

### Testing Utility Functions

```typescript
// File: basic.spec.ts
describe('Utility Functions', () => {
  describe('isValidEmail', () => {
    it('should validate correct email addresses', () => {
      expect(additionalHelpers.isValidEmail('user@example.com')).toBe(true);
    });

    it('should reject invalid email addresses', () => {
      expect(additionalHelpers.isValidEmail('test@domain')).toBe(false);
      expect(additionalHelpers.isValidEmail('invalid')).toBe(false);
    });
  });
  
  // Add tests for each utility function
});
```

### Testing Component Logic

```typescript
describe('MyComponent', () => {
  // Setup code...

  describe('initializeData', () => {
    it('should load data on initialization', () => {
      const testData = [...];
      mockDataService.getData.mockReturnValue(of(testData));
      
      component.initializeData();
      
      expect(mockDataService.getData).toHaveBeenCalled();
      expect(component.items).toEqual(testData);
    });
    
    it('should handle errors when loading data', () => {
      mockDataService.getData.mockReturnValue(throwError(() => new Error('Test error')));
      
      component.initializeData();
      
      expect(mockToastService.showError).toHaveBeenCalled();
      expect(component.items).toEqual([]);
    });
  });
});
```

### Testing Event Handling

```typescript
it('should update selection when item is clicked', () => {
  const item = { id: 1, name: 'Test' };
  component.onItemClick(item);
  
  expect(component.selectedItem).toEqual(item);
  expect(mockSelectionService.select).toHaveBeenCalledWith(item.id);
});
```

## Fixing Common Test Issues

### 1. Asynchronous Testing

For asynchronous operations, use:

```typescript
it('should handle async operations', fakeAsync(() => {
  component.loadDataAsync();
  tick(); // Simulates passage of time
  
  expect(component.isLoaded).toBeTrue();
  expect(component.data).toBeDefined();
}));
```

### 2. Observable Subscriptions

Test components that subscribe to observables:

```typescript
it('should update UI when data stream emits', () => {
  const testData = { value: 'test' };
  mockDataStream.next(testData);
  fixture.detectChanges();
  
  const element = fixture.nativeElement.querySelector('.data-value');
  expect(element.textContent).toContain('test');
});
```

### 3. Spying on Console Methods

When needing to test console output:

```typescript
it('should log authentication session', () => {
  const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
  
  component.initializeAuthSession();
  
  expect(consoleSpy).toHaveBeenCalledWith('Authentication session initialized');
  consoleSpy.mockRestore();
});
```

### 4. Testing DOM Events

To test DOM event handling:

```typescript
it('should respond to window storage events', () => {
  const storageEvent = new StorageEvent('storage', {
    key: 'testKey',
    newValue: 'testValue'
  });
  
  window.dispatchEvent(storageEvent);
  
  expect(component.handleStorageChange).toHaveBeenCalled();
});
```

## Test Maintenance Best Practices

1. **Update Tests When Code Changes**: Always update or add tests when modifying functionality
2. **Refactor Tests**: Regularly refactor tests to reduce duplication and improve clarity
3. **Use Test Fixtures**: Create reusable test fixtures for common test scenarios
4. **Use Test Helpers**: Leverage the test helpers provided in the workspace
5. **Run Tests Frequently**: Run tests frequently to catch issues early

## Continuous Integration Testing

The project uses CI pipelines that enforce coverage thresholds. To ensure your changes pass CI:

1. Run tests locally with coverage before pushing
2. Address any coverage gaps identified in the reports
3. Fix any failing tests before committing changes

## Troubleshooting Low Coverage

If you're struggling to meet coverage thresholds:

1. **Identify Uncovered Code**: Use the coverage report to identify specific uncovered functions
2. **Prioritize Complex Functions**: Focus first on complex functions with branching logic
3. **Consider Code Refactoring**: Sometimes it's better to refactor hard-to-test code
4. **Mock External Dependencies**: Ensure all external dependencies are properly mocked
5. **Test Edge Cases**: Add tests for edge cases and error conditions

## Recent Coverage Improvements

Recent improvements to increase the function coverage in the `fabui` app include:

1. Fixed the `isValidEmail` test to reject email addresses without proper domains
2. Enhanced the `truncateText` function to trim text before adding ellipsis
3. Added console spying to properly test logging functionality
4. Added new helper functions with tests for `capitalizeFirstLetter` and `formatFileSize`
