# FABUI Testing Guide

## Overview

This document provides guidance on running and writing tests for the FABUI application.

## Running Tests

To run the tests for FABUI, use the following commands:

```bash
# Run tests
npx nx test fabui

# Run tests with coverage
npx nx test fabui --coverage

# Run tests in watch mode
npx nx test fabui --watch
```

## Test Coverage Requirements

The project is configured with the following test coverage thresholds:

```json
{
  "coverageThreshold": {
    "global": {
      "statements": 80,
      "branches": 70,
      "functions": 80,
      "lines": 80
    }
  }
}
```

## Testing Structure

### Unit Tests

- **Components**: Each component should have a corresponding `.spec.ts` file that tests:
  - Component creation
  - Key functionality and methods
  - DOM interactions where appropriate
  - Input/Output behavior

- **Services**: Each service should have a corresponding `.spec.ts` file that tests:
  - Service creation
  - Public methods and properties
  - Observable streams

- **NgRx**: Effects, reducers, and actions should be tested separately:
  - Effects: Test action dispatches and side effects
  - Reducers: Test state mutations
  - Actions: Test action creation

### Mocking Dependencies

Common dependencies that require mocking:

1. **TranslocoService**: For translations
2. **NavigationFacade**: For navigation state
3. **MepAuthenticateFacade**: For authentication
4. **Router**: For testing navigation
5. **Store**: For NgRx integration

## Test Utilities

- **Jasmine-Marbles**: Used for testing observables and NgRx effects
- **provideMockActions**: Used to mock actions for testing effects
- **MockStore**: Used to provide a mock store for testing components that use NgRx

## Writing New Tests

When writing new tests:

1. Use the existing tests as templates
2. Focus on testing component/service contract, not implementation details
3. Mock external dependencies
4. Test both success and failure scenarios

## Integration with CI/CD

Tests are automatically run as part of the CI/CD pipeline, and the build will fail if:

1. Any tests fail
2. Coverage thresholds are not met

## Common Issues and Solutions

- **TranslocoService Mocking**: Make sure to provide mock implementations for translate, selectTranslate, and other methods
- **NgRx Effects Testing**: Use hot/cold observables from jasmine-marbles for predictable testing
- **Component Testing**: Remember to both compile AND detect changes
