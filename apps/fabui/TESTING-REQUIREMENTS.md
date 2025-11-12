# FABUI Testing Requirements

Based on our analysis of the FABUI application and the testing setup in the MEP workspace, here are the key requirements for unit tests:

## Test Structure

1. **Unit Tests Needed For:**

   - **Components:**
     - AppComponent
     - HomeComponent
     - HomePageComponent

   - **Services:**
     - NavigationStateService

   - **NgRx State:**
     - AuthRedirectEffects

## Test Configuration Updates Required

1. **Fix Jest Configuration:**
   - Update jest.config.ts to be compatible with the current Angular and NX versions
   - Update the test target in project.json to align with the workspace standards

2. **Create Test Environment Files:**
   - Proper test.ts setup file with Angular testing environment
   - Mock providers for common dependencies

3. **Update Coverage Requirements:**
   - Set appropriate coverage thresholds for the application

## Testing Standards

1. **Component Testing:**
   - Test component creation
   - Test component properties and methods
   - Test template binding and interaction
   - Test component lifecycle methods

2. **Service Testing:**
   - Test service initialization
   - Test service methods and properties
   - Test service interactions with dependencies
   - Test Observable streams and their behavior

3. **NgRx Testing:**
   - Test effects using provideMockActions
   - Test reducers for state changes
   - Test selectors for state extraction

4. **Integration with Shared Libraries:**
   - Test proper integration with MepAuthenticate library
   - Test proper integration with NavigationFacade
   - Test proper integration with TranslocoService

## Next Steps

1. **Consult with Team:**
   - Determine if there is a standard testing approach across applications
   - Identify any application-specific testing requirements

2. **Update Configuration:**
   - Update Jest configuration based on successful applications in the workspace
   - Create common mock providers for shared dependencies

3. **Create Basic Tests:**
   - Start with simple tests to ensure the testing framework works
   - Add more comprehensive tests after the setup is confirmed working

4. **Address CI/CD Integration:**
   - Ensure tests are properly integrated with the CI/CD pipeline
   - Configure coverage requirements in line with team standards
