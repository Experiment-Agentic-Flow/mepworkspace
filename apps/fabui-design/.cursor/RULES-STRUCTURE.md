# Cursor Rules Structure

## 📁 Organization

### Main Entry Point

**`.cursorrules`** - Quick reference guide

- Lightweight overview of critical rules
- Links to detailed documentation
- Quick start templates
- Pre-commit checklist

### Detailed Rule Files (`.cursor/rules/`)

#### General Development Rules (`.md`)

These are comprehensive reference guides:

1. **`README.md`** - Navigation hub and index
2. **`angular-patterns.md`** - Angular 18+ standalone components, signals, control flow
3. **`typescript-standards.md`** - Type safety, strict mode, best practices
4. **`nx-workspace.md`** - Monorepo management, library layering, Nx commands
5. **`modus-web-components.md`** - Trimble Modus design system integration
6. **`testing-standards.md`** - Unit, integration, and e2e testing strategies
7. **`code-quality.md`** - SOLID principles, clean code, best practices

#### Specialized Agent-Requestable Rules (`.mdc`)

These are context-specific rules with YAML frontmatter:

1. **`chrome-devtools-testing.mdc`** - Testing workflow using Chrome DevTools MCP
2. **`implementation-guides.mdc`** - Major feature implementation documentation requirements
3. **`modus-colors.mdc`** - Modus icon and color system usage

## 🎯 Usage Pattern

### For Developers

1. Start with **`.cursorrules`** for quick reference
2. Refer to **`.cursor/rules/README.md`** for navigation
3. Dive into specific `.md` files for detailed guidance

### For AI Agents

1. Follow critical rules in **`.cursorrules`** always
2. Reference general `.md` files for comprehensive context
3. Fetch specialized `.mdc` files using `fetch_rules` when:
   - Testing implementations → `chrome-devtools-testing`
   - Planning major features → `implementation-guides`
   - Working with Modus icons/colors → `modus-colors`

## 🔄 Maintenance

### Adding New Rules

1. Determine if it's a **general rule** (`.md`) or **specialized rule** (`.mdc`)
2. Add content to appropriate file in `.cursor/rules/`
3. Update **`.cursor/rules/README.md`** index
4. Update **`.cursorrules`** if it's a critical rule

### Updating Existing Rules

1. Edit the specific rule file
2. Update version/date in file if significant changes
3. Notify team of changes

## ✅ Cleanup Completed

**Date:** October 28, 2025

**Changes Made:**

1. ✅ Simplified `.cursorrules` from 485 lines to ~100 lines
2. ✅ Removed duplication between main file and detailed rules
3. ✅ Maintained comprehensive detailed documentation
4. ✅ Preserved specialized `.mdc` files for context-specific usage
5. ✅ Verified README.md serves as proper navigation

**Result:**

- Clear separation of concerns
- No duplication
- Easy to navigate
- Scalable structure
