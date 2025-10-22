# GitHub Copilot Configuration for MEP Workspace

> Configuration to enhance GitHub Copilot's understanding of this Angular monorepo

## Version Information

- Configuration version: 1
- Angular version: ^20.0.0

## Project Overview

- **Name**: MEP Workspace
- **Description**: Angular monorepo with multiple apps and libraries for MEP (Mechanical, Electrical, Plumbing) solutions
- **Type**: Angular NX Monorepo

## Workspace Structure

### Applications

The following standalone applications are included in the `apps/` directory:

- analytics-portal
- csui
- ctui
- ecui
- electricaldomain
- fmsconnect
- hangers
- hcui
- livecount
- livecount-studio
- spdui
- sxmobile
- sxui
- sysque-electrical
- vendorweb3d

### Other Workspace Areas

- **libs/**: Contains all shared libraries and feature modules
- **platform/**: Core platform utilities
- **tools/**: Development and workspace tools
- **automation/**: Testing and automation scripts

## Coding Conventions

### Naming Conventions

| Type | Convention |
|------|------------|
| Components | PascalCase with Component suffix |
| Services | PascalCase with Service suffix |
| Interfaces | PascalCase with I prefix |
| Modules | PascalCase with Module suffix |

### Architecture Patterns

Refer to `.github/instructions/nx.instructions.md` for the full layering model, domain slicing, and generator strategy that govern this workspace.

## Ignored Paths

The following paths are excluded from Copilot suggestions:

```text
**/node_modules/**
**/dist/**
**/.angular/**
**/coverage/**
**/testreports/**
**/tmp/**
```
