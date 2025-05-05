# GitHub Copilot Configuration for MEP Workspace

This directory contains configuration files to enhance GitHub Copilot's understanding of our Angular monorepo structure and coding patterns.

## Configuration Files Overview

- **copilot.yml**: Root workspace configuration with project structure and conventions
- **copilot-security.yml**: Security best practices and patterns to enforce
- **copilot-nx.yml**: NX-specific patterns and commands
- **copilot-prompts.md**: Templates for common code patterns in the workspace

## App and Library Specific Configurations

We also have more granular configurations:

- `apps/hcui/.copilotrc`: HCUI app-specific configuration
- `libs/hcui/shared/reports/feature/.copilotrc`: Reports feature library configuration

## How to Use These Configurations

1. **When creating new components/services**: Review the templates in `copilot-prompts.md`
2. **When working on specific apps/libraries**: Ensure you're aware of the patterns in their respective `.copilotrc` files
3. **For security considerations**: Follow the patterns defined in `copilot-security.yml`

## Extending the Configuration

To add configuration for additional apps or libraries:

1. Copy an existing `.copilotrc` file as a template
2. Modify it for the specific app/library patterns and terminology
3. Place it in the root of the app or library directory

## Best Practices

- Keep configurations up to date as coding patterns evolve
- Add domain-specific terminology to help Copilot understand your context
- Document security patterns to ensure consistent enforcement

## Security Notes

- Ensure that no secrets or tokens are hardcoded in the source code
- Use the security patterns defined in `copilot-security.yml`
- Set up proper token refresh mechanisms for authentication
