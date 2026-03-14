# FAB UI Rules Migration Guide

## 📋 What Changed

The FAB UI development rules have been **moved from the workspace root to the FAB UI app directory** to isolate them from other apps in the monorepo.

### Before

```
.cursor/rules/                    # ❌ Workspace-wide (affects all apps)
└── [all rule files]
```

### After

```
apps/fabui-design/.cursor/rules/         # ✅ FAB UI-specific only
└── [FAB UI rule files]
```

---

## ✅ What Was Moved

The following rule files are now located in `apps/fabui-design/.cursor/rules/`:

### Core FAB UI Rules

- ✅ `fabui-architecture.mdc` - FAB UI code organization
- ✅ `angular-patterns.mdc` - Modern patterns (includes former fabui-modern-patterns content)
- ✅ `ngrx-state-management.mdc` - State management (Facade pattern)
- ✅ `modus-2.0-components.mdc` - Modus 2.0 components (FAB UI only)

### Product Requirements

- ✅ `corsa-unified-prd.mdc` - Product requirements and detailed specifications

### Development Standards

- ✅ `angular-patterns.mdc` - Angular 18+ patterns
- ✅ `typescript-standards.mdc` - Type safety
- ✅ `code-quality.mdc` - Clean code principles
- ✅ `testing-standards.mdc` - Testing practices

### UI Guidelines

- ✅ `modus-icons.mdc` - Icon reference

### Implementation Guides

- ✅ `implementation-guides.mdc` - Feature development
- ✅ `planner-implementation-guide.mdc` - Planner feature
- ✅ `enhanced-split-modal-implementation.mdc` - Modal patterns

### Testing

- ✅ `chrome-devtools-testing.mdc` - Browser testing

---

## 🎯 How to Use Rules Now

### In Cursor IDE

When working in FAB UI, reference rules with:

```
@.cursor/rules/fabui-architecture.mdc
@.cursor/rules/modus-2.0-components.mdc
@.cursor/rules/ngrx-state-management.mdc
```

Or simply:

```
@rules
```

This will now reference the **FAB UI-specific rules** in `apps/fabui-design/.cursor/rules/`.

### Reading Documentation

```bash
# Navigate to FAB UI rules
cd apps/fabui-design/.cursor/rules

# Read the main README
cat README.md

# View specific rule
cat fabui-architecture.mdc
```

---

## 📖 New Files Created

### 1. `.cursor/rules/README.md`

Comprehensive FAB UI development guide with:

- Rule priority order
- Quick start checklist
- Feature development process
- Key principles (ALWAYS/NEVER)
- Architecture overview
- Common mistakes
- Code examples

### 2. `.cursorrules`

Quick reference file in `apps/fabui-design/.cursorrules` with:

- Critical FAB UI rules
- Feature development checklist
- Common mistakes
- Quick code examples

---

## 🚀 Getting Started

### For New Developers

1. **Read the main README:**

   ```bash
   cat apps/fabui-design/.cursor/rules/README.md
   ```

2. **Follow the Quick Start Checklist:**

   - [ ] Read Corsa Unified PRD (30 min)
   - [ ] Read FAB UI Architecture (20 min)
   - [ ] Read Angular Patterns (25 min)
   - [ ] Read NgRx State Management (20 min)
   - [ ] Read Modus 2.0 Components (15 min)
   - [ ] Skim TypeScript Standards (10 min)

3. **Reference rules while coding:**
   - Use `@rules` in Cursor
   - Keep README open
   - Follow checklists

### For Existing Developers

1. **Familiarize with new location:**

   - Rules are in `apps/fabui-design/.cursor/rules/`
   - Use `@rules` to reference them
   - No changes to actual patterns/standards

2. **Review the README:**

   - New comprehensive guide
   - Checklists for quick reference
   - Architecture diagrams

3. **Continue as before:**
   - All patterns remain the same
   - Only location changed

---

## 🔄 Migration Timeline

| Date                  | Action                                            |
| --------------------- | ------------------------------------------------- |
| **November 11, 2025** | Rules moved to `apps/fabui-design/.cursor/rules/` |
| **Going Forward**     | Use FAB UI-specific rules when working in FAB UI  |

---

## ❓ FAQs

### Q: Do the actual rules/patterns change?

**A:** No, only the location changed. All patterns remain the same.

### Q: What about other apps (HCUI, ECUI, etc.)?

**A:** They continue using workspace-level rules in `.cursor/rules/` (if applicable).

### Q: How do I reference rules in Cursor?

**A:** Use `@.cursor/rules/[filename]` or simply `@rules`.

### Q: Can I still access workspace-level rules?

**A:** Yes, but FAB UI should use its isolated rules to avoid conflicts.

### Q: What if I'm working across multiple apps?

**A:** Each app can have its own `.cursor/rules/` directory with app-specific guidelines.

---

## 📞 Questions?

- Check `apps/fabui-design/.cursor/rules/README.md`
- Review `.cursorrules` for quick reference
- Ask the development team
- Consult official docs

---

## ✅ Verification

To verify the migration was successful:

```bash
# Check rules exist
ls -la apps/fabui-design/.cursor/rules/

# Count rule files (should be 15)
ls apps/fabui-design/.cursor/rules/*.mdc | wc -l

# Check .cursorrules exists
cat apps/fabui-design/.cursorrules

# Read main README
cat apps/fabui-design/.cursor/rules/README.md
```

Expected output:

- ✅ 15 `.mdc` rule files
- ✅ 1 `README.md`
- ✅ `.cursorrules` in `apps/fabui-design/`

---

**Migration completed:** November 11, 2025  
**Maintained by:** FAB UI Development Team
