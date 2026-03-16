# UI Components Demo Development Rules

## Component Modification Rule

**CRITICAL**: When modifying a component showcased in the UI Components Demo page (`libs/fabui-design/sandbox/feature/src/lib/components/ui-components-demo/`), follow these rules:

### ✅ DO: Modify the Main Component

All component behavior, styling, and functionality changes MUST be made in the **main component files**:

- **UI Components Library**: `libs/fabui-design/ui-components/src/lib/components/[component-name]/`
- **Shared Feature Components**: `libs/fabui-design/shared/feature/src/lib/components/[component-name]/`

### ❌ DON'T: Modify Demo Page CSS

**NEVER** modify component-specific styling in the demo page's CSS file:

- `libs/fabui-design/sandbox/feature/src/lib/components/ui-components-demo/ui-components-demo.component.scss`

### Demo Page CSS Usage

The demo page CSS (`ui-components-demo.component.scss`) should ONLY contain:

1. **Page layout styling** - Container, header, scrollable content areas
2. **Demo presentation styling** - Demo sections, demo groups, spacing between demos
3. **Demo-specific containers** - Wrapper divs for showcasing components (e.g., `.filter-panel-demo-container`)

### Example: Filter Panel Component

**✅ CORRECT Approach:**

- Modify: `libs/fabui-design/shared/feature/src/lib/components/filter-panel/filter-panel.component.scss`
- This ensures the component works correctly everywhere it's used

**❌ INCORRECT Approach:**

- Modifying: `libs/fabui-design/sandbox/feature/src/lib/components/ui-components-demo/ui-components-demo.component.scss` with filter-panel-specific styles
- This breaks component reusability and creates maintenance issues

### Why This Matters

1. **Reusability** - Components must work the same way everywhere
2. **Maintainability** - Single source of truth for component styling
3. **Consistency** - Components behave identically across all pages
4. **Testing** - Demo page showcases actual component behavior, not demo-specific hacks

### Workflow

1. **Identify the component** - Determine which library it belongs to
2. **Locate main component files** - Find the component in `ui-components/` or `shared/feature/`
3. **Make changes there** - Update `.ts`, `.html`, and `.scss` files in the main component
4. **Test in demo** - Verify changes appear correctly in the demo page automatically
5. **Demo CSS only for layout** - Only add/update demo CSS for page layout, not component styling

### Exception: Demo-Specific Presentation

The ONLY exception is when you need to style the **demo container** itself (e.g., setting a fixed height, border, or background for presentation purposes). This should be clearly named (e.g., `.filter-panel-demo-container`) and documented as demo-only styling.
