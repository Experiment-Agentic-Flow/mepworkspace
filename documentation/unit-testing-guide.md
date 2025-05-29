# Unit Testing Guide for MEP Workspace

This guide provides comprehensive documentation on how unit tests are set up and configured within the Angular monorepo workspace.

## Test Configuration Overview

The workspace uses Jest as the primary testing framework, with tests written using Jasmine-style syntax. Test files are typically named with the `.spec.ts` extension and are co-located with the files they test.

### Global Configuration

The Jest configuration for the entire workspace is defined in:

- `jest.config.ts`: The root configuration file that sets up global test settings
- `jest.preset.js`: Extends the NX Jest preset
- `jest.config-builder.ts`: A utility for building Jest configurations for individual projects

The global Jest configuration includes:

```typescript
export default {
  preset: 'jest-preset-angular',
  automock: false,
  maxWorkers: 2,
  testMatch: ['**/+(*.)+(spec).+(ts)'],
  collectCoverage: true,
  coverageReporters: ['html', 'lcovonly', 'clover', 'text-summary'],
  coverageThreshold: {
    global: {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100,
    },
  },
  reporters: [
    'default',
    [
      'jest-html-reporter',
      {
        pageTitle: 'Test Report',
        includeFailureMsg: true,
        includeSuiteFailure: true,
      },
    ],
    [
      'jest-junit',
      {
        suiteName: 'jest tests',
        uniqueOutputName: false,
        classNameTemplate: '{classname}-{title}',
        titleTemplate: '{classname}-{title}',
      },
    ],
  ],
};
```

### Project-Specific Configuration

Each application and library has its own Jest configuration file (e.g., `apps/fabui/jest.config.ts`) that extends the root configuration with project-specific settings. For example, the `fabui` app uses the following configuration:

```typescript
import jestConfigBuilder from '../../jest.config-builder';

export default jestConfigBuilder('fabui', {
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

This specifies that the `fabui` app requires:
- 80% statement coverage
- 70% branch coverage
- 80% function coverage
- 80% line coverage

## Test Setup

Angular testing setup is configured in two key files:

- `apps/[app-name]/src/test.ts`: Sets up the Angular testing environment
- `apps/[app-name]/src/jest.setup.ts`: Configures Jest-specific mocks and globals

The `jest.setup.ts` file typically mocks browser APIs that are not available in the Jest test environment, such as:

```typescript
// Mock global objects that might be needed in tests
Object.defineProperty(window, 'CSS', { value: null });
Object.defineProperty(document, 'doctype', {
  value: '<!DOCTYPE html>'
});
Object.defineProperty(window, 'getComputedStyle', {
  value: () => {
    return {
      display: 'none',
      appearance: ['-webkit-appearance'],
      getPropertyValue: () => ''
    };
  }
});

// Mock IntersectionObserver
const mockIntersectionObserver = jest.fn();
mockIntersectionObserver.mockReturnValue({
  observe: () => null,
  unobserve: () => null,
  disconnect: () => null
});
window.IntersectionObserver = mockIntersectionObserver as any;

// Mock localStorage
Object.defineProperty(window, 'localStorage', {
  value: {
    getItem: jest.fn(),
    setItem: jest.fn(),
    removeItem: jest.fn(),
    clear: jest.fn()
  }
});
```

## Test Utilities

The workspace provides several testing utilities to simplify unit testing:

### DevExtreme Test Doubles

Located in `libs/shared/testing/devextreme/test-double/util`, these test doubles provide mock implementations of DevExtreme components, making it easier to test components that use DevExtreme widgets without having to import the actual DevExtreme library.

### General Testing Utilities

- `libs/shared/testing/utilities/test-helper.ts`: Contains utility functions like `spyOnAllFunctions(obj)` to easily spy on all methods of an object
- `libs/shared/testing/utilities/jest-extensions.ts`: Sets up extensions for Jest and mocks common services like the logger

## Writing Unit Tests

### Component Tests

Component tests typically follow this structure:

```typescript
describe('MyComponent', () => {
  let component: MyComponent;
  let fixture: ComponentFixture<MyComponent>;
  let mockService: any;

  beforeEach(async () => {
    // Mock dependencies
    mockService = {
      someMethod: jest.fn(),
      someProperty$: new BehaviorSubject<any>(defaultValue)
    };

    // Configure the test module
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        // Other modules needed
      ],
      declarations: [MyComponent], // Use standalone: true for standalone components
      providers: [
        { provide: SomeService, useValue: mockService },
        // Other providers
      ],
      schemas: [NO_ERRORS_SCHEMA] // Optional, to ignore unknown elements
    }).compileComponents();

    fixture = TestBed.createComponent(MyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // Additional test cases
});
```

### Service Tests

Service tests follow this structure:

```typescript
describe('MyService', () => {
  let service: MyService;
  let mockHttp: any;

  beforeEach(() => {
    mockHttp = {
      get: jest.fn(),
      post: jest.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        MyService,
        { provide: HttpClient, useValue: mockHttp }
      ]
    });

    service = TestBed.inject(MyService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // Additional test cases
});
```

### NgRx Tests

Testing NgRx elements follows these patterns:

1. **Action Tests**: Verify that actions are correctly defined
2. **Reducer Tests**: Ensure that reducers handle actions correctly and update state appropriately
3. **Selector Tests**: Validate that selectors extract the correct data from the state
4. **Effect Tests**: Test that effects produce the expected actions when triggered

## Running Tests

The workspace provides several NPM scripts for running tests:

```bash
# Run tests for affected projects
npm run test

# Run tests with Chrome
npm run test:chrome

# Run tests for all projects
npm run affected:all

# Run tests for affected projects
npm run affected:test

# Run tests for a specific project
npx nx test [project-name]

# Run tests with coverage
npx nx test [project-name] --code-coverage
```

## Code Coverage

Code coverage reports are generated in the `coverage` directory and include:

- HTML reports with interactive navigation
- LCOV reports for integration with tools like SonarQube
- Console summary output

Coverage thresholds are enforced during the test run, and tests will fail if coverage drops below the defined thresholds.

## Best Practices

1. **Co-locate Tests**: Keep test files alongside the files they test for better maintainability
2. **Mock Dependencies**: Use Jest's mocking capabilities to isolate the unit under test
3. **Test Public API**: Focus on testing the public API of components and services
4. **Descriptive Test Names**: Use clear and descriptive test names to document behavior
5. **Arrange-Act-Assert**: Structure tests using the Arrange-Act-Assert pattern
6. **Use TestBed**: Leverage Angular's TestBed to properly configure and inject dependencies
7. **Avoid Testing Implementation Details**: Test behavior, not implementation details
8. **Use Testing Utilities**: Leverage the testing utilities provided by the workspace

## Troubleshooting Common Issues

1. **Memory Issues**: If tests are failing due to memory issues, try reducing the number of parallel workers with `--maxWorkers=2`
2. **Zone.js Errors**: Ensure that zone.js is properly set up in the test environment
3. **Async Testing**: Use `fakeAsync`, `tick()`, and `whenStable()` to properly test asynchronous code
4. **Component Rendering**: Ensure `fixture.detectChanges()` is called at the appropriate times
5. **Missing Providers**: Check that all required providers are registered in the TestBed

## Additional Resources

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [Angular Testing Guide](https://angular.io/guide/testing)
- [NgRx Testing Guide](https://ngrx.io/guide/store/testing)
