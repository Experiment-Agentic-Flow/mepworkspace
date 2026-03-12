# FAB UI Documentation Index

This directory contains technical documentation, troubleshooting guides, and implementation references for the FAB UI (Corsa) application.

## 📚 Documentation Categories

### 🔧 Troubleshooting & Fixes

- **[3D-VIEWER-BLACK-SCREEN-FIX.md](./3D-VIEWER-BLACK-SCREEN-FIX.md)**  
  Complete troubleshooting guide for resolving the 3D viewer black screen issue caused by missing `@technology/web3d` packages and incorrect tarball packaging.

- **[VIEWER_TOOLBAR_OVERFLOW_FIX.md](./VIEWER_TOOLBAR_OVERFLOW_FIX.md)**  
  Fix for toolbar overflow issues in the 3D viewer.

- **[ROLLBACK-shared-library-refactor.md](./ROLLBACK-shared-library-refactor.md)**  
  Instructions for rolling back the shared library refactor.

### 🏗️ Feature Implementation Guides

- **[BOM_FEATURE_IMPLEMENTATION_GUIDE.md](./BOM_FEATURE_IMPLEMENTATION_GUIDE.md)**  
  Comprehensive guide for implementing the Bill of Materials (BOM) feature with NgRx state management, resizable panel, and 3D viewer integration. (~8 hours implementation time)

- **[BOM_IMPLEMENTATION_CHECKLIST.md](./BOM_IMPLEMENTATION_CHECKLIST.md)**  
  Quick reference checklist for re-implementing the BOM feature step-by-step.

### 🎨 Design & UI

- **[responsive-design-guide.md](./responsive-design-guide.md)**  
  Guidelines for implementing responsive design across the application.

- **[responsive-layout-diagrams.md](./responsive-layout-diagrams.md)**  
  Visual diagrams for responsive layouts.

- **[responsive-quick-reference.md](./responsive-quick-reference.md)**  
  Quick reference for responsive design patterns.

- **[mobile-responsive-page-headers.md](./mobile-responsive-page-headers.md)**  
  Patterns for mobile-responsive page headers.

- **[modal-form-alignment-guide.md](./modal-form-alignment-guide.md)**  
  Guide for aligning modal forms consistently.

- **[dark-mode-readiness-analysis.md](./dark-mode-readiness-analysis.md)**  
  Analysis of dark mode implementation readiness.

- **[RESPONSIVE-SUMMARY.md](./RESPONSIVE-SUMMARY.md)**  
  Summary of responsive design implementation.

### 🧪 Testing

- **[angular18-testing-guide.md](./angular18-testing-guide.md)**  
  Guide for testing Angular 18 applications.

- **[unit-testing-guide.md](./unit-testing-guide.md)**  
  General unit testing guidelines.

- **[unit-testing-integration-notes.md](./unit-testing-integration-notes.md)**  
  Notes on integration testing.

### 🔌 Integrations

- **[integration-notes.md](./integration-notes.md)**  
  General integration notes and patterns.

- **[trimble-connect-files-integration-analysis.md](./trimble-connect-files-integration-analysis.md)**  
  Analysis of Trimble Connect files integration.

- **[ifc-model-loading-investigation.md](./ifc-model-loading-investigation.md)**  
  Investigation into IFC model loading.

- **[3d-viewer-service-refactor-summary.md](./3d-viewer-service-refactor-summary.md)**  
  Summary of the 3D viewer service refactor.

### ⚙️ Configuration & Setup

- **[corsa-feature-flags-guide.md](./corsa-feature-flags-guide.md)**  
  Guide for using feature flags in the Corsa application.

- **[localization-parity-fixes.md](./localization-parity-fixes.md)**  
  Fixes for localization parity issues.

### 📖 General

- **[README.md](./README.md)**  
  Main README for the FAB UI application.

---

## 🔍 Quick Links by Topic

### 3D Viewer

- [3D Viewer Black Screen Fix](./3D-VIEWER-BLACK-SCREEN-FIX.md)
- [3D Viewer Service Refactor](./3d-viewer-service-refactor-summary.md)
- [Viewer Toolbar Overflow Fix](./VIEWER_TOOLBAR_OVERFLOW_FIX.md)
- [IFC Model Loading Investigation](./ifc-model-loading-investigation.md)

### BOM Feature

- [BOM Implementation Guide](./BOM_FEATURE_IMPLEMENTATION_GUIDE.md)
- [BOM Implementation Checklist](./BOM_IMPLEMENTATION_CHECKLIST.md)

### Responsive Design

- [Responsive Design Guide](./responsive-design-guide.md)
- [Responsive Layout Diagrams](./responsive-layout-diagrams.md)
- [Responsive Quick Reference](./responsive-quick-reference.md)
- [Mobile Page Headers](./mobile-responsive-page-headers.md)

### Testing

- [Angular 18 Testing Guide](./angular18-testing-guide.md)
- [Unit Testing Guide](./unit-testing-guide.md)
- [Unit Testing Integration Notes](./unit-testing-integration-notes.md)

---

## 📝 Contributing to Documentation

When adding new documentation:

1. **Place files in appropriate category**
2. **Use descriptive filenames** (kebab-case)
3. **Update this INDEX.md** with the new file
4. **Include last updated date** in the document
5. **Add relevant tags** for searchability

### Documentation Standards

- Use Markdown format (`.md`)
- Include a clear title and overview
- Add code examples where applicable
- Include troubleshooting sections
- Document any dependencies or prerequisites
- Add estimated implementation/reading time

---

**Last Updated**: January 8, 2026  
**Maintained By**: FAB UI Development Team
