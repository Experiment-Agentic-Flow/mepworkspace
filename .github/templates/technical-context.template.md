# Technical Context for {JIRA_KEY}

## Domain Classification

- **Primary Domain**: {domain-name}
- **Affected Apps**: {comma-separated list}
- **Affected Libs**: {comma-separated list with types}

## Current Architecture

- **Library Structure**:
  - Existing: {list of relevant existing libs}
  - Proposed: {list of new libs needed, with types}
- **Dependency Graph**: {key dependency relationships}
- **Layering Validation**: {any potential violations flagged}

## Existing Patterns

- **Component Architecture**: {smart vs presentational split}
- **State Management**: {NgRx stores, signals, facades in use}
- **Angular Patterns**: {standalone adoption %, modern control flow usage}
- **Routing Strategy**: {lazy loading, guards, structure}

## Code Examples & References

- **Similar Features**: {references to analogous implementations with file paths}
- **Reusable Components**: {shared components that can be leveraged}
- **API Contracts**: {existing interfaces/DTOs relevant to feature}

## Security Context

- **Existing Security Controls**:
  - Authentication patterns: {guards used in similar features}
  - Authorization patterns: {permission checks, role-based access}
  - Input validation: {form validators, sanitizers currently in use}
  - XSS prevention: {DomSanitizer usage, safe binding patterns}
- **User Input Points**: {forms, search boxes, file uploads in existing code}
- **Sensitive Data Handling**: {how PII/credentials are currently managed}
- **Security Incidents**: {any past vulnerabilities in similar features}

## Technical Constraints

- **Angular Version**: {{ANGULAR_VERSION}} (standalone components, signals, modern control flow required)
- **Nx Version**: {{NX_VERSION}}
- **RxJS Version**: {{RXJS_VERSION}}
- **Third-Party Libraries**: {DevExtreme/Wijmo components identified}
- **Security Requirements**: {authentication, guards, XSS prevention patterns}
- **Testing Framework**: {Jest/Karma, existing test patterns}

> **Note**: Version placeholders are dynamically populated from `package.json` during PRD generation.

## Key Files to Modify/Create

- {file-path-1}: {reason for modification}
- {file-path-2}: {reason for modification}

## Dependencies

- **New Dependencies**: {any new npm packages needed}
- **Version Constraints**: {compatibility notes}

## Risks & Considerations

- **Breaking Changes**: {potential impact on existing functionality}
- **Performance**: {change detection strategy, rendering concerns}
- **Security**: {authentication, data validation, XSS risks}
- **Testing**: {areas requiring special test coverage}

## Domain-Specific Notes

{Any .copilotrc terminology or patterns relevant to this domain}
