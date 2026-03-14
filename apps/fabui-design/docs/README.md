# FAB UI Documentation Index

Welcome to the FAB UI documentation! This directory contains comprehensive guides for developing, testing, and maintaining the FAB UI application.

---

## 📖 Documentation Overview

### 🎨 Responsive Design & UI

**Core Responsive Documentation:**

- **[Responsive Summary](./RESPONSIVE-SUMMARY.md)** 📋

  - **What:** Executive summary and one-page overview
  - **When to use:** Quick overview, sharing with stakeholders, onboarding
  - **Covers:** At-a-glance breakpoints, navigation states, key decisions, metrics
  - **Status:** ✅ Production Standard

- **[Responsive Design Guide](./responsive-design-guide.md)** 📱💻

  - **What:** Complete responsive design system documentation
  - **When to use:** Reference for understanding breakpoints, layout behavior, and responsive patterns
  - **Covers:** Breakpoint system, layout responsiveness, side navigation, component guidelines, testing
  - **Status:** ✅ Production Standard

- **[Responsive Quick Reference](./responsive-quick-reference.md)** ⚡

  - **What:** At-a-glance reference card for common responsive patterns
  - **When to use:** Quick lookup while coding (bookmarks recommended)
  - **Covers:** Breakpoints, side nav states, typography, button patterns, spacing
  - **Status:** ✅ Production Ready

- **[Responsive Layout Diagrams](./responsive-layout-diagrams.md)** 🎨
  - **What:** Visual diagrams showing layout behavior at each breakpoint
  - **When to use:** Understanding visual layout changes, onboarding, design reviews
  - **Covers:** ASCII diagrams, state transitions, component behavior, z-index layering
  - **Status:** ✅ Production Ready

**Component-Specific Patterns:**

- **[Mobile-Responsive Page Headers Guide](./mobile-responsive-page-headers.md)** 📄

  - **What:** Standardized pattern for page headers across all screen sizes
  - **When to use:** Creating new pages or updating existing page headers
  - **Covers:** HTML structure, SCSS patterns, button responsiveness, typography scaling
  - **Status:** ✅ Standard Pattern - Use for All New Pages

- **[Modal Form Alignment Guide](./modal-form-alignment-guide.md)** 📝
  - **What:** Guidelines for forms and modals across screen sizes
  - **When to use:** Creating modals, dialogs, or complex forms
  - **Covers:** Form layouts, modal sizing, responsive columns, validation display
  - **Status:** ✅ Production Standard

---

### 🧪 Testing & Quality

**Testing Documentation:**

- **[Angular 18 Testing Guide](./angular18-testing-guide.md)** 🧪

  - **What:** Comprehensive guide for testing with Angular 18+ and Jest
  - **When to use:** Writing or updating unit tests for components/services
  - **Covers:** Jest setup, testing standalone components, signals, mocking, best practices
  - **Status:** ✅ Active Guide

- **[Unit Testing Guide](./unit-testing-guide.md)** 📋

  - **What:** General unit testing patterns and examples
  - **When to use:** Reference for common testing scenarios
  - **Covers:** Component testing, service testing, async testing, test doubles
  - **Status:** ✅ Active Reference

- **[Unit Testing Integration Notes](./unit-testing-integration-notes.md)** 🔗
  - **What:** Notes on integrating unit tests into the CI/CD pipeline
  - **When to use:** Setting up automated testing or troubleshooting CI
  - **Covers:** Configuration, automation, known issues, workarounds
  - **Status:** ✅ Reference

**Project-Level Testing Docs:**

See also (in parent directory):

- `../TESTING-REQUIREMENTS.md` - Testing requirements and standards
- `../TESTING.md` - General testing setup
- `../TEST-TROUBLESHOOTING.md` - Common testing issues and solutions

---

### 🔧 Integration & Configuration

- **[Integration Notes](./integration-notes.md)** 🔌

  - **What:** Notes on integrating FAB UI with other systems and modules
  - **When to use:** Setting up authentication, navigation, or feature modules
  - **Covers:** Module integration, configuration, dependencies, troubleshooting
  - **Status:** ✅ Active Reference

- **[Localization Parity Fixes](./localization-parity-fixes.md)** 🌍
  - **What:** Documentation of localization fixes and internationalization patterns
  - **When to use:** Adding translations or debugging i18n issues
  - **Covers:** Translation keys, Transloco setup, locale handling, known issues
  - **Status:** ✅ Reference

---

## 🚀 Quick Start by Task

### I want to...

**Build a new page:**

1. Read: [Mobile-Responsive Page Headers Guide](./mobile-responsive-page-headers.md)
2. Reference: [Responsive Quick Reference](./responsive-quick-reference.md)
3. Test using: [Responsive Design Guide - Testing Section](./responsive-design-guide.md#testing--verification)

**Make a component responsive:**

1. Read: [Responsive Design Guide](./responsive-design-guide.md)
2. Quick lookup: [Responsive Quick Reference](./responsive-quick-reference.md)
3. Visualize: [Responsive Layout Diagrams](./responsive-layout-diagrams.md)

**Create a modal or form:**

1. Read: [Modal Form Alignment Guide](./modal-form-alignment-guide.md)
2. Reference: [Responsive Quick Reference - Spacing](./responsive-quick-reference.md#-spacing-scale)

**Write unit tests:**

1. Read: [Angular 18 Testing Guide](./angular18-testing-guide.md)
2. Reference: [Unit Testing Guide](./unit-testing-guide.md)
3. Troubleshoot: `../TEST-TROUBLESHOOTING.md`

**Understand the layout:**

1. Visualize: [Responsive Layout Diagrams](./responsive-layout-diagrams.md)
2. Details: [Responsive Design Guide - Layout Section](./responsive-design-guide.md#layout-responsiveness)

**Debug responsive issues:**

1. Check: [Responsive Design Guide - Testing Section](./responsive-design-guide.md#testing--verification)
2. Verify: [Responsive Layout Diagrams - Testing Matrix](./responsive-layout-diagrams.md#testing-matrix)
3. Troubleshoot: [Responsive Design Guide - Troubleshooting](./responsive-design-guide.md#troubleshooting)

**Add internationalization:**

1. Read: [Localization Parity Fixes](./localization-parity-fixes.md)
2. Reference: `../README.md` (Internationalization section)

---

## 📚 Documentation by Category

### Design System & UI/UX

- [Responsive Design Guide](./responsive-design-guide.md) - Comprehensive responsive system
- [Responsive Quick Reference](./responsive-quick-reference.md) - Quick patterns lookup
- [Responsive Layout Diagrams](./responsive-layout-diagrams.md) - Visual layouts
- [Mobile-Responsive Page Headers](./mobile-responsive-page-headers.md) - Page header patterns
- [Modal Form Alignment Guide](./modal-form-alignment-guide.md) - Form patterns

### Testing & Quality Assurance

- [Angular 18 Testing Guide](./angular18-testing-guide.md) - Modern Angular testing
- [Unit Testing Guide](./unit-testing-guide.md) - Unit testing patterns
- [Unit Testing Integration Notes](./unit-testing-integration-notes.md) - CI/CD integration

### Integration & Configuration

- [Integration Notes](./integration-notes.md) - System integration
- [Localization Parity Fixes](./localization-parity-fixes.md) - i18n setup

---

## 🎯 Recommended Reading Order

### For New Developers

**Week 1 - Getting Started:**

1. `../README.md` - Project overview and setup
2. [Integration Notes](./integration-notes.md) - Understanding module structure
3. [Responsive Quick Reference](./responsive-quick-reference.md) - Bookmark for daily use

**Week 2 - Building Features:**

1. [Responsive Design Guide](./responsive-design-guide.md) - Deep dive into responsive system
2. [Mobile-Responsive Page Headers](./mobile-responsive-page-headers.md) - Standard patterns
3. [Angular 18 Testing Guide](./angular18-testing-guide.md) - Writing tests

**Week 3 - Advanced Topics:**

1. [Modal Form Alignment Guide](./modal-form-alignment-guide.md) - Complex UI patterns
2. [Responsive Layout Diagrams](./responsive-layout-diagrams.md) - Visual understanding
3. [Unit Testing Integration Notes](./unit-testing-integration-notes.md) - CI/CD setup

### For Experienced Developers

**Quick Onboarding:**

1. [Responsive Summary](./RESPONSIVE-SUMMARY.md) - Executive overview
2. [Responsive Quick Reference](./responsive-quick-reference.md) - Patterns cheat sheet
3. [Mobile-Responsive Page Headers](./mobile-responsive-page-headers.md) - Standard patterns
4. [Angular 18 Testing Guide](./angular18-testing-guide.md) - Testing approach

**Deep Dive (as needed):**

- [Responsive Design Guide](./responsive-design-guide.md) - Full system details
- [Responsive Layout Diagrams](./responsive-layout-diagrams.md) - Visual reference

---

## 🔍 Documentation Search Guide

### Find by Keyword

**Breakpoints:**

- Primary: [Responsive Design Guide - Breakpoint System](./responsive-design-guide.md#breakpoint-system)
- Quick: [Responsive Quick Reference - Breakpoints](./responsive-quick-reference.md#-breakpoints)

**Side Navigation:**

- Behavior: [Responsive Design Guide - Side Navigation](./responsive-design-guide.md#side-navigation-behavior)
- Diagrams: [Responsive Layout Diagrams - Layout Overview](./responsive-layout-diagrams.md#layout-overview-by-breakpoint)

**Page Headers:**

- Guide: [Mobile-Responsive Page Headers](./mobile-responsive-page-headers.md)
- Quick: [Responsive Quick Reference - Page Header Pattern](./responsive-quick-reference.md#-page-header-pattern)

**Forms & Modals:**

- Full Guide: [Modal Form Alignment Guide](./modal-form-alignment-guide.md)
- Responsive: [Responsive Design Guide - Component Guidelines](./responsive-design-guide.md#component-guidelines)

**Testing:**

- Angular 18: [Angular 18 Testing Guide](./angular18-testing-guide.md)
- General: [Unit Testing Guide](./unit-testing-guide.md)
- Responsive Testing: [Responsive Design Guide - Testing](./responsive-design-guide.md#testing--verification)

**Typography:**

- Scale: [Responsive Design Guide - Typography Scale](./responsive-design-guide.md#typography-scale)
- Quick: [Responsive Quick Reference - Typography Scale](./responsive-quick-reference.md#-typography-scale)

**Spacing:**

- System: [Responsive Design Guide - Spacing Scale](./responsive-design-guide.md#spacing-scale)
- Quick: [Responsive Quick Reference - Spacing Scale](./responsive-quick-reference.md#-spacing-scale)

**Buttons:**

- Responsive: [Responsive Quick Reference - Button Patterns](./responsive-quick-reference.md#-button-patterns)
- Headers: [Mobile-Responsive Page Headers - Implementation](./mobile-responsive-page-headers.md#implementation)

---

## 🛠️ Contributing to Documentation

### When to Update Docs

**Always update when:**

- Adding new responsive patterns
- Changing breakpoint behavior
- Adding new components with responsive behavior
- Updating testing approaches
- Fixing bugs that affect documented patterns

### Documentation Standards

**Format:**

- Use Markdown (`.md`) for all docs
- Include "Last Updated" date at bottom
- Mark status clearly (✅ Production Ready, 🚧 WIP, etc.)
- Use consistent heading structure

**Content:**

- Start with overview and "When to use"
- Include code examples
- Add visual diagrams where helpful
- Provide troubleshooting section
- Link to related documentation

**File Naming:**

- Use lowercase with hyphens: `my-guide-name.md`
- Be descriptive: `mobile-responsive-page-headers.md` not `headers.md`

### How to Add New Documentation

1. **Create file** in `/apps/fabui-design/docs/`
2. **Follow existing format** (see any current guide)
3. **Add entry** to this README index
4. **Update parent README** (`../README.md`) if relevant
5. **Link from related docs** for discoverability

---

## 📊 Documentation Status

| Document                       | Status        | Last Updated | Maintainer  |
| ------------------------------ | ------------- | ------------ | ----------- |
| Responsive Summary             | ✅ Production | 2025-11-13   | FAB UI Team |
| Responsive Design Guide        | ✅ Production | 2025-11-13   | FAB UI Team |
| Responsive Quick Reference     | ✅ Production | 2025-11-13   | FAB UI Team |
| Responsive Layout Diagrams     | ✅ Production | 2025-11-13   | FAB UI Team |
| Mobile-Responsive Page Headers | ✅ Production | 2025-11-13   | FAB UI Team |
| Modal Form Alignment Guide     | ✅ Active     | -            | FAB UI Team |
| Angular 18 Testing Guide       | ✅ Active     | -            | FAB UI Team |
| Unit Testing Guide             | ✅ Active     | -            | FAB UI Team |
| Integration Notes              | ✅ Active     | -            | FAB UI Team |
| Localization Parity Fixes      | ✅ Reference  | -            | FAB UI Team |

---

## 🔗 Related Resources

### Internal Links

- [Project Root README](../README.md) - Main project documentation
- [Testing Requirements](../TESTING-REQUIREMENTS.md) - Testing standards
- [Integration Notes (Root)](../INTEGRATION-NOTES.md) - High-level integration notes

### External Links

- [Angular Documentation](https://angular.io/docs)
- [Modus Design System](https://modus.trimble.com/)
- [Nx Documentation](https://nx.dev/)
- [Jest Documentation](https://jestjs.io/)

---

## 💡 Tips for Using This Documentation

1. **Bookmark frequently used docs** - Especially the Quick Reference
2. **Use browser search** (Ctrl/Cmd+F) within docs to find specific topics
3. **Check "Last Updated" dates** - Ensure you're reading current information
4. **Cross-reference related docs** - Follow links between guides
5. **Test examples** - Code snippets are production-tested
6. **Keep docs open** while coding - Reference as you implement
7. **Update docs** when you discover missing info

---

## 📞 Getting Help

**Can't find what you need?**

1. **Search this index** using Ctrl/Cmd+F
2. **Check the specific guide** for detailed information
3. **Review related documentation** via links
4. **Check project root** `../README.md` for architecture overview
5. **Ask the team** if documentation is unclear or missing

**Found an issue with documentation?**

- Update the doc and submit a PR
- Create an issue with suggestions
- Notify the team for major changes

---

**Documentation Index Last Updated:** November 13, 2025  
**Maintained By:** FAB UI Development Team  
**Total Documents:** 11 guides + 3 project-level docs
