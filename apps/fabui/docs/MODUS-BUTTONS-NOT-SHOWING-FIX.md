# Modus Web Components Buttons Not Showing in External Browsers

## Problem Statement

Buttons and action elements (using Modus Web Components like `<modus-wc-button>`) are visible in Cursor's integrated browser but **not visible in external browsers** (Chrome, Firefox, Safari, Edge).

## Common Causes

### 1. **Shadow DOM Styling Issues**
Modus Web Components use Shadow DOM, which isolates their internal styles. External browsers may handle Shadow DOM differently than Cursor's integrated browser.

### 2. **CSS Custom Properties Not Applied**
Modus components rely on CSS custom properties (CSS variables) for styling. If these aren't defined or inherited correctly, buttons may not render visibly.

### 3. **`::ng-deep` Not Working in Production**
The `::ng-deep` selector is deprecated and may not work consistently across browsers, especially in production builds.

### 4. **Z-Index/Overlay Issues**
Elements may be rendered but hidden behind other elements due to z-index stacking context issues.

### 5. **Web Components Not Registered**
The custom elements may not be properly registered in the browser's custom element registry.

## Diagnostic Steps

### Step 1: Check Browser Console
Open DevTools Console (F12) and look for:
- **Errors**: Any JavaScript errors that might prevent component registration
- **Warnings**: Shadow DOM or custom element warnings
- **Network**: Failed CSS/JS loads for Modus components

### Step 2: Inspect Element
Right-click where a button should be and select "Inspect":
- **Is the element present in DOM?** If yes, it's a styling issue. If no, it's a rendering/registration issue.
- **Check computed styles**: Look for `display: none`, `visibility: hidden`, `opacity: 0`, or `height/width: 0`
- **Check Shadow DOM**: Expand the `#shadow-root` to see internal button structure

### Step 3: Check CSS Custom Properties
In DevTools, select a `<modus-wc-button>` and check Computed styles for:
```css
--modus-wc-button-background-color
--modus-wc-button-color
--modus-wc-button-border-color
--modus-wc-button-height
```

If these are `undefined` or have no value, the button won't render correctly.

### Step 4: Verify Custom Element Registration
In browser console, run:
```javascript
console.log(customElements.get('modus-wc-button'));
```

Should return a constructor function. If `undefined`, the component isn't registered.

## Solutions

### Solution 1: Ensure Modus Styles Are Loaded

**Check `apps/fabui/src/styles.scss`:**
```scss
// Modus Web Components global styles
@import '@trimble-oss/modus-web-components/dist/modus-web-components/modus-web-components.css';
```

**Or in `apps/fabui/project.json`:**
```json
{
  "styles": [
    "node_modules/@trimble-oss/modus-web-components/dist/modus-web-components/modus-web-components.css",
    "apps/fabui/src/styles.scss"
  ]
}
```

### Solution 2: Define CSS Custom Properties Globally

**In `apps/fabui/src/styles.scss`:**
```scss
:root {
  // Modus button defaults
  --modus-wc-button-height: 2.5rem;
  --modus-wc-button-background-color: #0063a3;
  --modus-wc-button-color: #ffffff;
  --modus-wc-button-border-color: #0063a3;
  --modus-wc-button-border-radius: 0.25rem;
  --modus-wc-button-font-size: 0.875rem;
  --modus-wc-button-padding: 0.5rem 1rem;
}
```

### Solution 3: Replace `::ng-deep` with `:host ::ng-deep`

**Bad (may not work in external browsers):**
```scss
::ng-deep modus-wc-button {
  button {
    height: 2.5rem !important;
  }
}
```

**Good (more reliable):**
```scss
:host ::ng-deep modus-wc-button {
  button {
    height: 2.5rem !important;
  }
}
```

**Better (use CSS custom properties instead):**
```scss
modus-wc-button {
  --modus-wc-button-height: 2.5rem;
}
```

### Solution 4: Verify Component Registration

**In `apps/fabui/src/main.ts`:**
```typescript
import { defineCustomElements } from '@trimble-oss/moduswebcomponents/loader';

// Register Modus Web Components
defineCustomElements(window);

// Then bootstrap Angular
platformBrowserDynamic()
  .bootstrapModule(AppModule)
  .catch((err) => console.error(err));
```

### Solution 5: Add CUSTOM_ELEMENTS_SCHEMA

**In component or module:**
```typescript
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

@Component({
  // ...
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
```

### Solution 6: Check for Overlaying Elements

**Use browser DevTools to check z-index:**
```javascript
// In console, click on where button should be:
document.elementFromPoint(x, y);
// This shows what element is actually at that position
```

If it's not the button, check for overlaying elements with higher z-index.

**Fix: Adjust z-index in component SCSS:**
```scss
.header-actions {
  position: relative;
  z-index: 10; // Ensure buttons are above other content
}
```

### Solution 7: Force Button Display (Last Resort)

**If all else fails, force display with `!important`:**
```scss
:host ::ng-deep modus-wc-button {
  display: inline-block !important;
  
  button {
    display: inline-flex !important;
    visibility: visible !important;
    opacity: 1 !important;
  }
}
```

## Specific Fix for Projects Demo Page

If buttons are not showing on the Projects Demo page specifically:

**File: `libs/fabui/sandbox/feature/src/lib/components/projects-demo/projects-demo.component.scss`**

Add at the top of the file (after imports):
```scss
// Force Modus buttons to display in all browsers
:host {
  modus-wc-button {
    display: inline-block !important;
    
    // Ensure Shadow DOM button is visible
    ::ng-deep button {
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      visibility: visible !important;
      opacity: 1 !important;
      min-height: 2.5rem;
      padding: 0.5rem 1rem;
    }
  }
}
```

## Testing Checklist

After applying fixes:

- [ ] Clear browser cache (Ctrl+Shift+Delete or Cmd+Shift+Delete)
- [ ] Hard reload (Ctrl+Shift+R or Cmd+Shift+R)
- [ ] Test in Chrome
- [ ] Test in Firefox
- [ ] Test in Safari
- [ ] Test in Edge
- [ ] Test in Cursor's integrated browser (should still work)
- [ ] Check browser console for errors
- [ ] Inspect element to verify styles are applied

## Prevention

To prevent this issue in the future:

1. **Always test in external browsers** during development, not just Cursor's integrated browser
2. **Prefer CSS custom properties** over `::ng-deep` for styling Modus components
3. **Define global Modus variables** in `styles.scss` for consistency
4. **Use browser DevTools** to verify Shadow DOM rendering
5. **Keep Modus Web Components updated** to latest version

## Related Files

- `apps/fabui/src/styles.scss` - Global styles and CSS custom properties
- `apps/fabui/src/main.ts` - Component registration
- `apps/fabui/project.json` - Build configuration and style imports
- Component-specific `.scss` files - Component-level overrides

## Related Issues

- [VIEWER_TOOLBAR_OVERFLOW_FIX.md](./VIEWER_TOOLBAR_OVERFLOW_FIX.md) - Toolbar button visibility issues
- [3D-VIEWER-BLACK-SCREEN-FIX.md](./3D-VIEWER-BLACK-SCREEN-FIX.md) - Web component rendering issues

---

**Last Updated**: January 8, 2026  
**Branch**: feature/FAB-139-nobuild
