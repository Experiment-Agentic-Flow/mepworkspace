# FAB UI Rules - Quick Index

## 📚 Available Rules (15 Files)

### 🎯 Start Here (Priority Order)

1. **[Corsa Unified PRD](./rules/corsa-unified-prd.mdc)** - Product requirements (READ FIRST!)
2. **[FAB UI Architecture](./rules/fabui-architecture.mdc)** ⭐ - Code organization (CRITICAL)
3. **[Angular Patterns](./rules/angular-patterns.mdc)** ⭐ - Modern patterns and real examples (REQUIRED)
4. **[NgRx State Management](./rules/ngrx-state-management.mdc)** ⭐ - Facade pattern (REQUIRED)

---

### 🏗️ Architecture & Patterns

- **[FAB UI Architecture](./rules/fabui-architecture.mdc)** (15KB, 493 lines)

  - Apps vs libs structure
  - Two-component pattern
  - Data access layer
  - Import patterns
  - Routing patterns

- **[Angular Patterns](./rules/angular-patterns.mdc)** (includes Modern Patterns content)

  - NgRx Facade usage
  - Signal-based reactivity
  - takeUntilDestroyed()
  - Modern control flow

- **[NgRx State Management](./rules/ngrx-state-management.mdc)** (12KB, 514 lines)
  - Facade pattern (NEVER inject Store)
  - Actions/Reducers/Effects
  - Selectors
  - Testing patterns

---

### 🎨 UI Components

- **[Modus 2.0 Components](./rules/modus-2.0-components.mdc)** (16KB, 804 lines)

  - ModusWc\* components (FAB UI only)
  - Button, Badge, Card, Form inputs
  - Event handling
  - Component reference table

- **[Modus Icons](./rules/modus-icons.mdc)** (19KB, 422 lines)
  - Available icon names
  - Usage patterns
  - Size/color customization

---

### 💻 Development Standards

- **[Angular Patterns](./rules/angular-patterns.mdc)** (7.1KB, 363 lines)

  - Standalone components
  - Modern control flow (@if, @for)
  - Signals
  - Component architecture

- **[TypeScript Standards](./rules/typescript-standards.mdc)** (12KB, 575 lines)

  - Strict mode (required)
  - No `any` types
  - Type guards
  - Utility types

- **[Code Quality](./rules/code-quality.mdc)** (15KB, 722 lines)

  - SOLID principles
  - Clean code practices
  - Naming conventions
  - Error handling

- **[Testing Standards](./rules/testing-standards.mdc)** (15KB, 665 lines)
  - Unit/Integration/E2E
  - Test patterns (80%+ coverage)
  - Mocking strategies

---

### 📖 Implementation Guides

- **[Implementation Guides](./rules/implementation-guides.mdc)** (17KB, 649 lines)

  - Feature development workflows
  - Code quality for AI-generated code
  - Localization requirements

- **[Planner Implementation Guide](./rules/planner-implementation-guide.mdc)** (22KB, 796 lines)

  - Gantt chart implementation
  - Timeline management
  - Drag-and-drop

- **[Enhanced Split Modal Implementation](./rules/enhanced-split-modal-implementation.mdc)** (22KB, 703 lines)
  - Modal component patterns
  - Split view implementation

---

### 📋 Product Requirements

- **[Corsa Unified PRD](./rules/corsa-unified-prd.mdc)** (74KB, 2327 lines)
  - Detailed specifications
  - Feature requirements
  - Success metrics

---

### 🧪 Testing Tools

- **[Chrome DevTools Testing](./rules/chrome-devtools-testing.mdc)** (7.2KB, 209 lines)
  - Browser automation
  - Page interaction
  - Network monitoring

---

## 🚀 Quick Access Commands

### Read Main README

```bash
cat .cursor/rules/README.md
```

### View Quick Reference

```bash
cat .cursorrules
```

### List All Rules

```bash
ls -lh .cursor/rules/*.mdc
```

### Search Rules

```bash
grep -r "NgRx" .cursor/rules/
grep -r "ModusWc" .cursor/rules/
```

---

## 📊 File Sizes

| File                                    | Size       | Lines             | Category       |
| --------------------------------------- | ---------- | ----------------- | -------------- |
| corsa-unified-prd.mdc                   | 74KB       | 2,327             | Product        |
| planner-implementation-guide.mdc        | 22KB       | 796               | Implementation |
| enhanced-split-modal-implementation.mdc | 22KB       | 703               | Implementation |
| modus-icons.mdc                         | 19KB       | 422               | UI             |
| implementation-guides.mdc               | 17KB       | 649               | Implementation |
| modus-2.0-components.mdc                | 16KB       | 804               | UI             |
| fabui-architecture.mdc                  | 15KB       | 493               | Architecture   |
| testing-standards.mdc                   | 15KB       | 665               | Standards      |
| code-quality.mdc                        | 15KB       | 722               | Standards      |
| ngrx-state-management.mdc               | 12KB       | 514               | Architecture   |
| typescript-standards.mdc                | 12KB       | 575               | Standards      |
| angular-patterns.mdc                    | 7.1KB      | 363               | Standards      |
| chrome-devtools-testing.mdc             | 7.2KB      | 209               | Testing        |
| **TOTAL**                               | **~320KB** | **~11,000 lines** | -              |

---

## 💡 Usage Tips

### In Cursor IDE

```
@rules                              # Reference all rules
@.cursor/rules/fabui-architecture   # Specific rule
@.cursor/rules/modus-2.0-components # UI components
```

### Quick Lookups

```bash
# Find Modus component info
grep -A 5 "ModusWcButton" .cursor/rules/modus-2.0-components.mdc

# Find NgRx patterns
grep -A 10 "Facade" .cursor/rules/ngrx-state-management.mdc

# Find icon names
grep -E "^\s+[a-z_]+" .cursor/rules/modus-icons.mdc
```

---

## 🎯 Most Important Rules

### For New Features

1. FAB UI Architecture - Where code goes
2. NgRx State Management - How state works
3. Modus 2.0 Components - UI library

### For Code Review

1. Code Quality - SOLID principles
2. TypeScript Standards - Type safety
3. Testing Standards - Test coverage

### For Debugging

1. Angular Patterns - Real examples
2. Chrome DevTools Testing - Browser testing
3. Implementation Guides - Common issues

---

**Last Updated:** November 11, 2025  
**Total Rules:** 15 files (~320KB, ~11,000 lines)  
**Location:** `apps/fabui-design/.cursor/rules/`
