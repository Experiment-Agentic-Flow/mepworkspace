# FAB UI Documentation

Welcome to the FAB UI documentation. This directory contains comprehensive guides for developing, testing, and maintaining the FAB UI (Corsa) application.

---

## Directory Structure

```
docs/
  README.md              ← You are here
  INDEX.md               ← Categorized quick-reference index
  adr/                   ← Architecture Decision Records
  architecture/          ← Integration, refactoring, and Modus overrides
  features/              ← Feature-specific implementation guides
  frds/                  ← Feature Requirements Documents
  guides/                ← Process guides (Gherkin, workflow extraction)
  reference/             ← Domain glossary, Jira epic map
  responsive/            ← Responsive design system documentation
  templates/             ← Prompt & document templates for agent workflows
  testing/               ← Unit testing and Angular 18 testing guides
  troubleshooting/       ← Fix guides and investigations
  workflow-extractions/  ← Gherkin extractions and user stories per feature
```

---

## Documentation by Category

### Responsive Design & UI

- [Responsive Summary](./responsive/RESPONSIVE-SUMMARY.md) - Executive overview
- [Responsive Design Guide](./responsive/responsive-design-guide.md) - Complete responsive system
- [Responsive Quick Reference](./responsive/responsive-quick-reference.md) - Patterns cheat sheet
- [Responsive Layout Diagrams](./responsive/responsive-layout-diagrams.md) - Visual layouts
- [Mobile-Responsive Page Headers](./responsive/mobile-responsive-page-headers.md) - Standard header pattern

### Testing & Quality

- [Angular 18 Testing Guide](./testing/angular18-testing-guide.md) - Jest, standalone components, signals
- [Unit Testing Guide](./testing/unit-testing-guide.md) - General unit testing patterns
- [Unit Testing Integration Notes](./testing/unit-testing-integration-notes.md) - CI/CD integration

### Architecture & Integration

- [Integration Notes](./architecture/integration-notes.md) - Auth, NgRx, Transloco, navigation
- [Shop Structure, Workflows & Checkpoints](./architecture/SHOP_STRUCTURE_WORKFLOWS_CHECKPOINTS.md) - Shop hierarchy, routing, checkpoint pool, runtime flow
- [3D Viewer Service Refactor](./architecture/3d-viewer-service-refactor-summary.md) - FAB-owned 3D viewer services
- [Trimble Connect Files Analysis](./architecture/trimble-connect-files-integration-analysis.md) - TC file loading feasibility
- [Localization Parity Fixes](./architecture/localization-parity-fixes.md) - i18n alignment with HCUI
- [Modus Overrides Overview](./architecture/modus-overrides-overview.md) - CSS overrides catalog
- [Modus Overrides Decision Table](./architecture/modus-overrides-decision-table.md) - Keep/simplify/remove decisions

### Feature Implementation Guides

- [BOM Feature Guide](./features/BOM_FEATURE_IMPLEMENTATION_GUIDE.md) - BOM panel, filters, 3D sync
- [BOM Checklist](./features/BOM_IMPLEMENTATION_CHECKLIST.md) - Step-by-step BOM re-implementation
- [Connected Element Selection](./features/CONNECTED-ELEMENT-SELECTION.md) - MEP element selection in 3D viewer
- [Work Packages Panel](./features/WORK-PACKAGES-PANEL-2026-02-12.md) - Work packages in 3D viewer
- [Web3D Dark Mode Request](./features/WEB3D-DARK-MODE-REQUEST.md) - Dark mode spec for 3D viewer
- [Corsa Feature Flags Guide](./features/corsa-feature-flags-guide.md) - Feature flag system

### Troubleshooting & Fixes

- [3D Viewer Black Screen Fix](./troubleshooting/3D-VIEWER-BLACK-SCREEN-FIX.md) - Missing web3d packages
- [Production local OAuth (`prod-local`)](./troubleshooting/PROD_LOCAL_OAUTH.md) - `invalid_grant` redirect_uri on localhost
- [Modus 2.0 Fix](./troubleshooting/MODUS-2.0-FIX.md) - DOMException / duplicate custom element
- [Shared Library Refactor Rollback](./troubleshooting/ROLLBACK-shared-library-refactor.md) - Rollback steps
- [Viewer Toolbar Overflow Fix](./troubleshooting/VIEWER_TOOLBAR_OVERFLOW_FIX.md) - Toolbar button overflow
- [IFC Model Loading Investigation](./troubleshooting/ifc-model-loading-investigation.md) - IFC loading via TC API

### Reference

- [Domain Glossary](./reference/DOMAIN_GLOSSARY.md) - Canonical Corsa terms for scenarios, stories, UI
- [Jira Epic Map](./reference/JIRA_EPIC_MAP.md) - Story-doc epics to FAB Jira epic keys

### Feature Requirements Documents (FRDs)

- [FRDs README](./frds/README.md) - FRD folder conventions
- [Workshop Configuration FRD](./frds/WORKSHOP_CONFIGURATION_FRD.md) - Shop structure, workflows, checkpoints, routing
- [Assembly Creation & Management FRD](./frds/ASSEMBLY_CREATION_AND_MANAGEMENT_FRD.md)

### Architecture Decision Records (ADRs)

- [ADR Template](./adr/ADR-000-template.md) - ADR format template
- [ADR-001: API Search & Pagination](./adr/ADR-001-api-search-and-pagination.md)
- [ADR-002: Specification Pattern MongoDB](./adr/ADR-002-specification-pattern-mongodb.md)

### Process Guides

- [Gherkin Syntax Guide](./guides/GHERKIN_SYNTAX_GUIDE.md) - Writing Gherkin for workflow extractions
- [Workflow Extraction Process](./guides/WORKFLOW_EXTRACTION_PROCESS.md) - End-to-end extraction process

### Templates

- [Requirements Extraction Prompt](./templates/REQUIREMENTS_EXTRACTION_PROMPT.md)
- [User Stories Template](./templates/USER_STORIES_TEMPLATE.md)
- [Workflow Extraction Template](./templates/WORKFLOW_EXTRACTION_TEMPLATE.md)

### Workflow Extractions

See [workflow-extractions/README.md](./workflow-extractions/README.md) for the full listing of paired workflow extraction + user story documents.

---

## Quick Start by Task

**Build a new page:**
1. [Mobile-Responsive Page Headers](./responsive/mobile-responsive-page-headers.md)
2. [Responsive Quick Reference](./responsive/responsive-quick-reference.md)
3. [Responsive Design Guide - Testing](./responsive/responsive-design-guide.md#testing--verification)

**Make a component responsive:**
1. [Responsive Design Guide](./responsive/responsive-design-guide.md)
2. [Responsive Quick Reference](./responsive/responsive-quick-reference.md)
3. [Responsive Layout Diagrams](./responsive/responsive-layout-diagrams.md)

**Write unit tests:**
1. [Angular 18 Testing Guide](./testing/angular18-testing-guide.md)
2. [Unit Testing Guide](./testing/unit-testing-guide.md)

**Add internationalization:**
1. [Localization Parity Fixes](./architecture/localization-parity-fixes.md)

---

## Contributing to Documentation

When adding new documentation:

1. Place files in the appropriate subdirectory
2. Use descriptive filenames (kebab-case for general docs, UPPER_SNAKE for feature-specific)
3. Update this README and INDEX.md with the new file
4. Include "Last Updated" date in the document
5. Link from related docs for discoverability

---

**Last Updated:** April 2026
**Maintained By:** FAB UI Development Team
