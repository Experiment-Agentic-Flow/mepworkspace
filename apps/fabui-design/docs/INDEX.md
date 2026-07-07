# FAB UI Documentation Index

This directory contains technical documentation, troubleshooting guides, and implementation references for the FAB UI (Corsa) application.

## Documentation Categories

### Troubleshooting & Fixes

- **[3D-VIEWER-BLACK-SCREEN-FIX.md](./troubleshooting/3D-VIEWER-BLACK-SCREEN-FIX.md)**
  Complete troubleshooting guide for resolving the 3D viewer black screen issue caused by missing `@technology/web3d` packages and incorrect tarball packaging.

- **[VIEWER_TOOLBAR_OVERFLOW_FIX.md](./troubleshooting/VIEWER_TOOLBAR_OVERFLOW_FIX.md)**
  Fix for toolbar overflow issues in the 3D viewer.

- **[ROLLBACK-shared-library-refactor.md](./troubleshooting/ROLLBACK-shared-library-refactor.md)**
  Instructions for rolling back the shared library refactor.

- **[MODUS-2.0-FIX.md](./troubleshooting/MODUS-2.0-FIX.md)**
  Fix for Modus 2.0 web components failing to render (DOMException / duplicate custom element registration).

- **[ifc-model-loading-investigation.md](./troubleshooting/ifc-model-loading-investigation.md)**
  Investigation into IFC model loading via Trimble Connect API.

### Feature Implementation Guides

- **[BOM_FEATURE_IMPLEMENTATION_GUIDE.md](./features/BOM_FEATURE_IMPLEMENTATION_GUIDE.md)**
  Comprehensive guide for implementing the Bill of Materials (BOM) feature with NgRx state management, resizable panel, and 3D viewer integration.

- **[BOM_IMPLEMENTATION_CHECKLIST.md](./features/BOM_IMPLEMENTATION_CHECKLIST.md)**
  Quick reference checklist for re-implementing the BOM feature step-by-step.

- **[CONNECTED-ELEMENT-SELECTION.md](./features/CONNECTED-ELEMENT-SELECTION.md)**
  Documents connected MEP element selection in the 3D viewer (keyboard shortcuts R/T/D).

- **[WORK-PACKAGES-PANEL-2026-02-12.md](./features/WORK-PACKAGES-PANEL-2026-02-12.md)**
  Implementation guide for the Work Packages panel in the 3D viewer.

- **[WEB3D-DARK-MODE-REQUEST.md](./features/WEB3D-DARK-MODE-REQUEST.md)**
  Request/spec for dark-mode support in the 3D viewer toolbar and settings.

- **[corsa-feature-flags-guide.md](./features/corsa-feature-flags-guide.md)**
  Guide for using feature flags in the Corsa application.

### Responsive Design & UI

- **[RESPONSIVE-SUMMARY.md](./responsive/RESPONSIVE-SUMMARY.md)**
  Summary of responsive design implementation.

- **[responsive-design-guide.md](./responsive/responsive-design-guide.md)**
  Guidelines for implementing responsive design across the application.

- **[responsive-layout-diagrams.md](./responsive/responsive-layout-diagrams.md)**
  Visual diagrams for responsive layouts.

- **[responsive-quick-reference.md](./responsive/responsive-quick-reference.md)**
  Quick reference for responsive design patterns.

- **[mobile-responsive-page-headers.md](./responsive/mobile-responsive-page-headers.md)**
  Patterns for mobile-responsive page headers.

### Testing

- **[angular18-testing-guide.md](./testing/angular18-testing-guide.md)**
  Guide for testing Angular 18 applications.

- **[unit-testing-guide.md](./testing/unit-testing-guide.md)**
  General unit testing guidelines.

- **[unit-testing-integration-notes.md](./testing/unit-testing-integration-notes.md)**
  Notes on integration testing.

### Architecture & Integration

- **[integration-notes.md](./architecture/integration-notes.md)**
  General integration notes and patterns.

- **[SHOP_STRUCTURE_WORKFLOWS_CHECKPOINTS.md](./architecture/SHOP_STRUCTURE_WORKFLOWS_CHECKPOINTS.md)**
  How shop structure (workshops, work areas), workflows, checkpoints, and routing rules relate in Corsa — configuration and runtime flow.

- **[trimble-connect-files-integration-analysis.md](./architecture/trimble-connect-files-integration-analysis.md)**
  Analysis of Trimble Connect files integration.

- **[3d-viewer-service-refactor-summary.md](./architecture/3d-viewer-service-refactor-summary.md)**
  Summary of the 3D viewer service refactor.

- **[localization-parity-fixes.md](./architecture/localization-parity-fixes.md)**
  Fixes for localization parity issues.

- **[modus-overrides-overview.md](./architecture/modus-overrides-overview.md)**
  Catalog of CSS overrides applied to Modus 2.0 in fabui-design.

- **[modus-overrides-decision-table.md](./architecture/modus-overrides-decision-table.md)**
  Decision table for each Modus override: keep/simplify/remove.

- **[PROJECT_VIEW_MODEL_LEGACY.md](./architecture/PROJECT_VIEW_MODEL_LEGACY.md)**
  How `ProjectViewModel` relates to Corsa `Project` and legacy flat fields.

### Reference

- **[DOMAIN_GLOSSARY.md](./reference/DOMAIN_GLOSSARY.md)**
  Corsa domain glossary: canonical terms for scenarios, stories, UI, with code references.

- **[JIRA_EPIC_MAP.md](./reference/JIRA_EPIC_MAP.md)**
  Maps story-doc epics to FAB Jira epic keys for publish workflows.

### Architecture Decision Records (ADRs)

- **[ADR-000-template.md](./adr/ADR-000-template.md)** - Template
- **[ADR-001-api-search-and-pagination.md](./adr/ADR-001-api-search-and-pagination.md)** - API search/pagination
- **[ADR-002-specification-pattern-mongodb.md](./adr/ADR-002-specification-pattern-mongodb.md)** - Specification pattern for MongoDB

### Feature Requirements Documents (FRDs)

- **[frds/README.md](./frds/README.md)** - FRD folder conventions
- **[ASSEMBLY_CREATION_AND_MANAGEMENT_FRD.md](./frds/ASSEMBLY_CREATION_AND_MANAGEMENT_FRD.md)**

### Process Guides

- **[GHERKIN_SYNTAX_GUIDE.md](./guides/GHERKIN_SYNTAX_GUIDE.md)** - Gherkin syntax reference
- **[WORKFLOW_EXTRACTION_PROCESS.md](./guides/WORKFLOW_EXTRACTION_PROCESS.md)** - Extraction process
- **[CORSA_DEV_ROUND_TRIP.md](./guides/CORSA_DEV_ROUND_TRIP.md)** - Pre-flight and Gate 3 checklist for database mode vs dev Corsa

### Templates

- **[REQUIREMENTS_EXTRACTION_PROMPT.md](./templates/REQUIREMENTS_EXTRACTION_PROMPT.md)**
- **[USER_STORIES_TEMPLATE.md](./templates/USER_STORIES_TEMPLATE.md)**
- **[WORKFLOW_EXTRACTION_TEMPLATE.md](./templates/WORKFLOW_EXTRACTION_TEMPLATE.md)**

### Workflow Extractions

See **[workflow-extractions/README.md](./workflow-extractions/README.md)** for the full listing of paired workflow extraction and user story documents.

---

## Quick Links by Topic

### Shop Configuration

- [Shop Structure, Workflows & Checkpoints](./architecture/SHOP_STRUCTURE_WORKFLOWS_CHECKPOINTS.md) - Hierarchy, routing, runtime flow
- [Workshop Configuration FRD](./frds/WORKSHOP_CONFIGURATION_FRD.md) - Product requirements

### 3D Viewer

- [3D Viewer Black Screen Fix](./troubleshooting/3D-VIEWER-BLACK-SCREEN-FIX.md)
- [3D Viewer Service Refactor](./architecture/3d-viewer-service-refactor-summary.md)
- [Viewer Toolbar Overflow Fix](./troubleshooting/VIEWER_TOOLBAR_OVERFLOW_FIX.md)
- [IFC Model Loading Investigation](./troubleshooting/ifc-model-loading-investigation.md)

### BOM Feature

- [BOM Implementation Guide](./features/BOM_FEATURE_IMPLEMENTATION_GUIDE.md)
- [BOM Implementation Checklist](./features/BOM_IMPLEMENTATION_CHECKLIST.md)

### Responsive Design

- [Responsive Design Guide](./responsive/responsive-design-guide.md)
- [Responsive Layout Diagrams](./responsive/responsive-layout-diagrams.md)
- [Responsive Quick Reference](./responsive/responsive-quick-reference.md)
- [Mobile Page Headers](./responsive/mobile-responsive-page-headers.md)

### Testing

- [Angular 18 Testing Guide](./testing/angular18-testing-guide.md)
- [Unit Testing Guide](./testing/unit-testing-guide.md)
- [Unit Testing Integration Notes](./testing/unit-testing-integration-notes.md)

---

## Contributing to Documentation

When adding new documentation:

1. **Place files in the appropriate subdirectory**
2. **Use descriptive filenames** (kebab-case)
3. **Update this INDEX.md** with the new file
4. **Include last updated date** in the document

---

**Last Updated**: April 2026
**Maintained By**: FAB UI Development Team
