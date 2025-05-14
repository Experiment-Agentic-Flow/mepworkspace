# GitHub Copilot Configuration for MEP Workspace

This directory contains configuration files to enhance GitHub Copilot's understanding of our Angular monorepo structure and coding patterns.

## Angular Version Compatibility

**Important**: All code suggestions, patterns, and recommendations should be compatible with **Angular 18+**.

Ensure modern Angular practices are followed, including:

- Standalone components as the default approach
- Signal-based state management for local component state
- Fully typed reactive forms with typesafe form controls
- Modern RxJS 7.8+ operators and patterns (with take-until pattern for subscription management)
- Current Angular dependency injection techniques (using `inject()` function over constructor injection where appropriate)
- Required inputs for components that need mandatory data
- Self-closing tags for components without content
- Defer blocks for optimized loading strategies
- Lazy loading with standalone component routes

## Configuration Files Overview

- **copilot.yml**: Root workspace configuration with project structure and conventions. Defines the overall monorepo architecture, module boundaries, naming patterns, and dependency management rules.

- **copilot-security.yml**: Security best practices and patterns to enforce. Contains authentication patterns, data sanitization rules, XSS prevention techniques, and secure API communication standards specific to our applications.

- **copilot-nx.yml**: NX 20+ specific patterns and commands. Includes workspace-specific generator configurations, custom executor definitions, project tagging strategies, modular project boundaries, and dependency graph rules to maintain architectural integrity. Defines proper library categorization (feature, UI, data-access, util) patterns.

- **copilot-prompts.md**: Templates for common code patterns in the workspace. Use this file when providing suggestions for components, services, NgRx implementations, testing patterns, and other reusable code structures aligned with our team's conventions.

## App and Library Specific Configurations

We also have more granular configurations:

- `apps/hcui/.copilotrc`: HCUI app-specific configuration
- `libs/hcui/shared/reports/feature/.copilotrc`: Reports feature library configuration

## Developer Productivity Enhancements

### Custom Snippets and Templates

- Use `/snippet component` to generate an Angular component with our standard structure
- Use `/snippet service` for services with proper dependency injection patterns
- Use `/snippet test` to create component tests with common testing utilities

### Common Commands

- Use `/nx generate` to access NX code generation commands:

  ```text
  # Generate a new Angular library
  npx nx g @nx/angular:lib {library-name} --directory={directory} --tags={tags}

  # Generate a standalone component in a project
  npx nx g @nx/angular:component {component-name} --project={project} --standalone --skipTests={false}

  # Generate a standard NgRx feature
  npx nx g @ngrx/angular:feature {feature-name} --project={project} --skipTests={false}
  
  # Generate a data-access library with NgRx integration
  npx nx g @nx/angular:lib {library-name} --directory={directory} --tags=scope:{scope},type:data-access

  # Other common NX commands
  npx nx serve {app}           # Serve the specified application
  npx nx build {app}           # Build the specified application
  npx nx test {project}        # Run tests for the specified project
  npx nx affected --target=test # Run tests for affected projects
  npx nx graph                 # View dependency graph
  ```

- Use `/review` to analyze and improve code quality in current file:

  ```text
  # Examples of review commands
  /review                      # General code review of current file
  /review performance          # Focus on performance improvements
  /review security             # Check for security issues
  /review best-practices       # Suggest Angular best practices
  /review accessibility        # Review for accessibility issues
  /review complexity           # Identify complex code that should be refactored
  ```

### AI-Assisted Workflows

- **Code Reviews**: Use `/review security` to perform automated security reviews. All files should be taken into account during reviews, following the patterns and standards defined in our configuration files. This ensures comprehensive analysis across the codebase.
- **Refactoring**: Try `/refactor` to suggest improvements to code structure while adhering to the patterns in `copilot-prompts.md`
- **Documentation**: Use `/doc generate` to create documentation for components/services according to our standardized format
- **Performance Analysis**: Use `/review performance` to identify potential performance bottlenecks in Angular components, particularly around change detection and rendering optimization

## How to Use These Configurations

1. **When creating new components/services**: Review the templates in `copilot-prompts.md`
2. **When working on specific apps/libraries**: Ensure you're aware of the patterns in their respective `.copilotrc` files
3. **For security considerations**: Follow the patterns defined in `copilot-security.yml`
4. **When refactoring code**: Consult `copilot-prompts.md` for recommended refactoring patterns and best practices that align with our coding standards

## Extending the Configuration

To add configuration for additional apps or libraries:

1. Copy an existing `.copilotrc` file as a template
2. Modify it for the specific app/library patterns and terminology
3. Place it in the root of the app or library directory

## Best Practices

- Keep configurations up to date as coding patterns evolve
- Add domain-specific terminology to help Copilot understand your context
- Document security patterns to ensure consistent enforcement
- Use `/commit` to generate meaningful commit messages following our conventions

## Security Notes

- Ensure that no secrets or tokens are hardcoded in the source code
- Use the security patterns defined in `copilot-security.yml`
- Set up proper token refresh mechanisms for authentication
- Run `/scan secrets` regularly to check for accidentally committed credentials
- Use Angular's built-in security features like DomSanitizer for XSS prevention
- Follow Content Security Policy best practices
- Implement proper CSRF protection for API calls
- Use HttpInterceptors for consistent security headers across requests
- Ensure proper input validation both client-side and server-side
