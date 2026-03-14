# Dark Mode Support Request for `tc-fab-viewer-3d`

**Requested by:** FAB UI (Corsa) Team  
**Date:** January 29, 2026  
**Priority:** High

---

## Summary

The `tc-fab-viewer-3d` web component does not currently support dark mode for its **toolbar** and **settings panel**. While the 3D canvas background can be set via `background-color` attribute, the UI elements (toolbar, dropdown menus, settings panel) remain in light mode when the host application switches to dark theme.

## Current Behavior

| Element                          | Expected                         | Actual                |
| -------------------------------- | -------------------------------- | --------------------- |
| 3D Canvas background             | ✅ Adapts via `background-color` | Works                 |
| Floating toolbar                 | Dark background in dark mode     | ❌ Always white       |
| Toolbar dropdown menus           | Dark background in dark mode     | ❌ Always white       |
| Settings panel (right side)      | Dark background in dark mode     | ❌ Always white       |
| Settings panel accordion headers | Dark background                  | ❌ Always white       |
| Form controls in settings        | Theme-aware                      | ❌ Always light theme |

## Screenshots

See attached screenshots showing the toolbar and settings panel remaining light-colored while the rest of the Corsa application is in dark mode.

## Current Workaround Attempted

We attempted to manually override inline styles via JavaScript DOM manipulation in `viewer-3d.component.ts`:

```typescript
private updateViewerPanelStyles(isDark: boolean): void {
  const contextualToolbar = viewerContainer.querySelector('.contextual-toolbar');
  if (contextualToolbar) {
    contextualToolbar.style.backgroundColor = bgColor;
    // ... more style overrides
  }
}
```

**This approach fails because:**

1. The toolbar/panel class names may not match our selectors
2. Elements are created dynamically after our code runs
3. Components may be in Shadow DOM (not queryable)
4. Inline styles are constantly re-applied by the component

---

## Requested Solution

### Option A: Theme Attribute (Preferred)

Add a `theme` or `dark-mode` attribute to `tc-fab-viewer-3d`:

```html
<tc-fab-viewer-3d web3d-path="/assets/web3d/" background-color="#171c1e" theme="dark" show-toolbar="true">
</tc-fab-viewer-3d>
```

**Attribute values:**

- `theme="light"` - Light mode (default)
- `theme="dark"` - Dark mode
- `theme="auto"` - Follow `prefers-color-scheme` media query

### Option B: CSS Custom Properties

Support standard Modus WC CSS variables for theming:

```css
tc-fab-viewer-3d {
  /* These variables should be read by internal components */
  --modus-wc-color-base-100: #1e1e1e; /* Panel/toolbar background */
  --modus-wc-color-base-200: #2a2a2a; /* Hover states */
  --modus-wc-color-base-300: #3a3a3a; /* Borders */
  --modus-wc-color-base-content: #e8e8e8; /* Text color */
}
```

### Option C: data-theme Attribute

Observe the `data-theme` attribute on `document.documentElement`:

```javascript
// Corsa already sets this for theme switching
document.documentElement.setAttribute('data-theme', 'modus-modern-dark');
```

The `tc-fab-viewer-3d` component should watch for this attribute and update its internal theming accordingly.

---

## Elements Requiring Dark Mode Support

### 1. Floating Toolbar

- Background color
- Button icons color
- Button hover/active states
- Dropdown menu backgrounds
- Dropdown dividers

### 2. Settings Panel

- Panel background
- Header/title text
- Accordion section headers
- Section content backgrounds
- Form labels
- Input field backgrounds and text
- Borders between sections

### 3. Properties Panel (if applicable)

- Same as settings panel

### 4. Context Menus / Tooltips

- Background color
- Text color
- Border color

---

## Technical Context

### Corsa Theme System

Corsa uses the Modus Web Components theming system:

```typescript
// Theme is set on document.documentElement
document.documentElement.setAttribute('data-theme', 'modus-modern-dark');
document.body.setAttribute('data-theme', 'modus-modern-dark');
```

### CSS Variables Available

All Modus WC CSS variables are available globally:

- `--modus-wc-color-base-100` (panel backgrounds)
- `--modus-wc-color-base-200` (hover states)
- `--modus-wc-color-base-300` (borders)
- `--modus-wc-color-base-content` (text)
- `--modus-wc-color-primary` (accent color)

### Existing `ThemeSettings` in fab-3d-viewer

We noticed in `useFormattingState.d.ts` there's already a `ThemeSettings` interface:

```typescript
export interface ThemeSettings {
  backgroundTopColor: string;
  backgroundBottomColor: string;
  textColor: string;
  darkModeMaterials: boolean;
}
```

This appears to control 3D rendering materials but **not** the UI elements. Can this be extended to include toolbar/panel theming?

---

## Acceptance Criteria

1. **Toolbar** background, icons, and dropdowns adapt to dark mode
2. **Settings panel** background, text, and form controls adapt to dark mode
3. **Theme can be set** via attribute (`theme="dark"`) OR by observing `data-theme` on document
4. **No visual glitches** during theme transition
5. **Consistent with Modus design system** colors (use CSS variables where possible)

---

## Contact

For questions about this request, contact the FAB UI (Corsa) team.

## Related Files

- Component usage: `libs/fabui-design/viewer-3d/feature/src/lib/viewer-3d.component.ts`
- Current workaround: `updateViewerPanelStyles()` method (lines 115-240)
- Dark mode requirements: `apps/fabui-design/.cursor/rules/dark-mode-requirements.mdc`
