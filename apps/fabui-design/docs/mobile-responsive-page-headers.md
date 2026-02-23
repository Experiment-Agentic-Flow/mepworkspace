# Mobile-Responsive Page Headers Guide

**Last Updated:** November 13, 2025  
**Status:** ✅ Standard Pattern - Use for All New Pages

## Overview

This guide defines the standardized pattern for creating page headers in FAB UI that are fully responsive and maintain consistent behavior across all screen sizes. The pattern ensures that action buttons remain visible and accessible on mobile devices while optimizing screen space.

## Key Features

- ✅ **Inline Layout on All Screens** - Button stays at top-right on desktop AND mobile
- ✅ **Icon-Only Buttons on Mobile** - Saves horizontal space while maintaining functionality
- ✅ **Visible Subtitle on Mobile** - Subtitle scales down but remains visible
- ✅ **Responsive Typography** - Title and subtitle resize appropriately for mobile
- ✅ **Consistent with Existing Pages** - Matches Projects, Dashboard, and Planner pages

## When to Use This Pattern

Use this pattern for:
- Any new page in FAB UI
- Pages with primary action buttons in the header
- Pages that need to work well on mobile devices (≤768px)

## Implementation

### 1. HTML Template Structure

```html
<div class="page-header">
  <div class="header-content">
    <!-- Title and Subtitle Container -->
    <div>
      <h1>{{ 'projects.title' | transloco }}</h1>
      <p class="subtitle">{{ 'projects.subtitle' | transloco }}</p>
    </div>
    
    <!-- Action Buttons Container -->
    <div class="header-actions">
      <modus-wc-button 
        class="new-project-btn"
        color="primary" 
        size="md"
        variant="fill"
        (buttonClick)="openCreateModal()">
        <i class="modus-icons button-icon">add</i>
        <span class="button-text">{{ 'projects.newProject' | transloco }}</span>
      </modus-wc-button>
    </div>
  </div>
</div>
```

**Critical HTML Requirements:**
- Wrap button text in `<span class="button-text">` - Required for mobile text hiding
- Include icon in `<i class="modus-icons button-icon">` before the text
- Add a custom class to the button (e.g., `new-project-btn`) for specific styling
- Use `header-actions` container for proper layout control

### 2. Component SCSS

Add these styles to your component's `.scss` file:

```scss
// Import Trimble theme for access to variables and mixins
@import 'trimbleThemes/theme.scss';

// Page Container - Fixed header layout
.page-container {
  background-color: var(--modus-wc-color-base-page, #f9fafb);
  padding: 0;
  min-height: 100vh;
  position: relative;
}

// Page Header Styles
.page-header {
  margin-bottom: 1.5rem;
  
  .header-content {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 1rem;
    
    h1 {
      font-size: 1.5rem;
      font-weight: 600;
      color: var(--modus-wc-color-base-content, #252a2e);
      margin: 0 0 0.25rem 0;
    }
    
    .subtitle {
      font-size: 0.875rem;
      color: var(--modus-wc-color-gray-7, #585c65);
      margin: 0;
    }
    
    .header-actions {
      display: flex;
      gap: 0.5rem;
      flex-shrink: 0;
    }
  }
}

// Button icon spacing (Desktop)
.button-icon {
  margin-right: 8px;
}

// Action Button - Mobile responsive
.new-project-btn {
  // Desktop: show both icon and text
  .button-icon {
    margin-right: 8px;
  }
  
  .button-text {
    display: inline;
  }
}

// Mobile: icon only for action button
@media (max-width: 768px) {
  .new-project-btn {
    // Hide text on mobile
    .button-text {
      display: none;
    }
    
    // Remove icon margin since there's no text
    .button-icon {
      margin-right: 0;
    }
  }
  
  .page-header .header-content {
    flex-direction: row;          // Keep inline on mobile
    align-items: flex-start;      // Align to top
    gap: 0.75rem;                 // Reduce gap on mobile
    
    // Title and subtitle container
    > div:first-child {
      flex: 1;                    // Take available space
      min-width: 0;               // Allow text to wrap/truncate
    }
    
    h1 {
      font-size: 1.125rem;        // Smaller title on mobile
      margin: 0 0 0.125rem 0;     // Minimal bottom margin
      line-height: 1.3;
    }
    
    .subtitle {
      font-size: 0.75rem;         // Smaller subtitle on mobile
      line-height: 1.3;
      margin: 0;
    }
    
    .header-actions {
      flex-shrink: 0;             // Prevent button from shrinking
      margin-left: auto;          // Push button to the right
      align-self: flex-start;     // Align button to top
    }
  }
}
```

## Design Specifications

### Desktop (>768px)
- **Title:** 1.5rem, 600 weight, `--modus-wc-color-primary` color
- **Subtitle:** 0.875rem, `--modus-wc-color-gray-7` color
- **Button:** Full text with icon
- **Layout:** Flexbox row, space-between
- **Gap:** 1rem between title/button sections

### Mobile (≤768px)
- **Title:** 1.125rem, 600 weight, `--modus-wc-color-primary` color
- **Subtitle:** 0.75rem, `--modus-wc-color-gray-7` color (remains visible)
- **Button:** Icon only, text hidden
- **Layout:** Flexbox row (inline), button pushed to right
- **Gap:** 0.75rem between elements

## Multiple Action Buttons

If you have multiple action buttons, wrap them in the `header-actions` container:

```html
<div class="header-actions">
  <modus-wc-button 
    class="secondary-action-btn"
    color="secondary" 
    size="md"
    variant="outlined"
    (buttonClick)="onSecondaryAction()">
    <i class="modus-icons button-icon">settings</i>
    <span class="button-text">Settings</span>
  </modus-wc-button>
  
  <modus-wc-button 
    class="primary-action-btn"
    color="primary" 
    size="md"
    variant="fill"
    (buttonClick)="onPrimaryAction()">
    <i class="modus-icons button-icon">add</i>
    <span class="button-text">Create New</span>
  </modus-wc-button>
</div>
```

Then add corresponding mobile styles for each button class:

```scss
@media (max-width: 768px) {
  .secondary-action-btn,
  .primary-action-btn {
    .button-text {
      display: none;
    }
    .button-icon {
      margin-right: 0;
    }
  }
}
```

## Common Mistakes to Avoid

### ❌ DON'T: Use `flex-direction: column` on Mobile
```scss
// BAD - This makes the button wrap below the header
@media (max-width: 768px) {
  .page-header .header-content {
    flex-direction: column;  // ❌ Wrong!
  }
}
```

### ✅ DO: Use `flex-direction: row` on Mobile
```scss
// GOOD - Button stays inline at top-right
@media (max-width: 768px) {
  .page-header .header-content {
    flex-direction: row;  // ✅ Correct!
  }
}
```

### ❌ DON'T: Hide the Subtitle on Mobile
```scss
// BAD - Users need context from the subtitle
@media (max-width: 768px) {
  .subtitle {
    display: none;  // ❌ Wrong!
  }
}
```

### ✅ DO: Scale Down the Subtitle
```scss
// GOOD - Subtitle stays visible but smaller
@media (max-width: 768px) {
  .subtitle {
    font-size: 0.75rem;  // ✅ Correct!
  }
}
```

### ❌ DON'T: Forget to Wrap Button Text
```html
<!-- BAD - Can't control text visibility on mobile -->
<modus-wc-button>
  <i class="modus-icons">add</i>
  New Project  <!-- ❌ No wrapper span -->
</modus-wc-button>
```

### ✅ DO: Wrap Text in Span with Class
```html
<!-- GOOD - Text can be hidden on mobile -->
<modus-wc-button>
  <i class="modus-icons button-icon">add</i>
  <span class="button-text">New Project</span>  <!-- ✅ Wrapped -->
</modus-wc-button>
```

## Real-World Example

See the Projects page implementation:
- **HTML:** `libs/fabui-design/sandbox/feature/src/lib/components/projects/projects.component.html`
- **SCSS:** `libs/fabui-design/sandbox/feature/src/lib/components/projects/projects.component.scss`

### How It Works

1. **Desktop Experience (>768px)**
   - User sees: "Projects" title + subtitle + "New Project" button (with icon + text)
   - Button positioned at top-right
   - Full readability and context

2. **Mobile Experience (≤768px)**
   - User sees: "Projects" title (smaller) + subtitle (smaller) + "+" icon button
   - Button stays at top-right (inline, not wrapped)
   - Optimized for small screens while maintaining functionality

## Browser DevTools Testing

To test your implementation:

1. Open Chrome DevTools (F12)
2. Toggle Device Toolbar (Ctrl+Shift+M or Cmd+Shift+M)
3. Test these breakpoints:
   - **Desktop:** 1920px, 1440px, 1024px
   - **Tablet:** 768px (boundary)
   - **Mobile:** 375px (iPhone), 360px (Android)

### What to Verify

- [ ] Button stays at top-right at all sizes
- [ ] Button shows icon + text on desktop
- [ ] Button shows icon only on mobile (≤768px)
- [ ] Subtitle visible at all sizes (but smaller on mobile)
- [ ] No wrapping of button to second row
- [ ] Title readable and not truncated
- [ ] Proper spacing between elements

## Migration Checklist

When updating existing pages to this pattern:

- [ ] Add `<span class="button-text">` wrapper around button text
- [ ] Add custom class to button (e.g., `new-project-btn`)
- [ ] Add mobile media query with `flex-direction: row`
- [ ] Add `.button-text { display: none; }` in mobile media query
- [ ] Update button icon margin to `0` on mobile
- [ ] Set subtitle to smaller font size on mobile (don't hide)
- [ ] Test at multiple breakpoints
- [ ] Verify button stays inline at top-right

## Related Documentation

- [Modal Form Alignment Guide](./modal-form-alignment-guide.md)
- [Page Layout Standards](./../.cursor/rules/fabui-modern-patterns.mdc)
- [FAB UI Architecture](./../.cursor/rules/fabui-architecture.mdc)

## Questions or Issues?

If you encounter issues with this pattern or have questions, please:
1. Review this guide thoroughly
2. Check the Projects page implementation as a reference
3. Test at the specified breakpoints
4. Verify all HTML/CSS requirements are met

---

**Pattern Status:** ✅ Production Ready  
**Used In:** Projects, Dashboard, Planner (reference implementations)  
**Maintained By:** FAB UI Team

