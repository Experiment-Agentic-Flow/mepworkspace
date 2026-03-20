# FAB UI Responsive Design - Quick Reference

**Quick access guide for common responsive patterns and breakpoints**

---

## 📱 Breakpoints

```scss
// Mobile
@media (max-width: 768px) {
}

// Tablet
@media (min-width: 769px) and (max-width: 1200px) {
}

// Desktop
@media (min-width: 1201px) {
}
```

| Device     | Width          | Key Behavior                           |
| ---------- | -------------- | -------------------------------------- |
| 📱 Mobile  | ≤768px         | Side nav: slide-in overlay             |
| 📱 Tablet  | 769px - 1200px | Side nav: icon-only (60px), expandable |
| 💻 Desktop | >1200px        | Side nav: full width (250px)           |

---

## 🧭 Side Navigation States

### Mobile (≤768px)

```
State: Hidden (slide-in on demand)
Width: 250px (when open)
Toggle: Hamburger menu
Closes: After nav click or backdrop click
```

### Tablet (769px - 1200px)

```
Default: Collapsed (icon-only)
Width: 60px collapsed, 250px expanded
Toggle: Hamburger menu (stays toggled until resize)
Labels: Hidden when collapsed, visible when expanded
```

### Desktop (>1200px)

```
Default: Expanded
Width: 250px
Toggle: Hamburger menu
Labels: Always visible
```

---

## 🎨 Typography Scale

```scss
// Page Titles (H1)
.page-title {
  font-size: 1.5rem; // Desktop

  @media (max-width: 768px) {
    font-size: 1.125rem; // Mobile
  }
}

// Subtitles
.subtitle {
  font-size: 0.875rem; // Desktop

  @media (max-width: 768px) {
    font-size: 0.75rem; // Mobile
  }
}
```

---

## 🔘 Button Patterns

### Desktop: Icon + Text

```html
<modus-wc-button class="action-btn">
  <i class="modus-icons button-icon">add</i>
  <span class="button-text">New Item</span>
</modus-wc-button>
```

### Mobile: Icon Only

```scss
@media (max-width: 768px) {
  .action-btn {
    .button-text {
      display: none;
    }
    .button-icon {
      margin-right: 0;
    }
  }
}
```

---

## 📐 Spacing Scale

| Property       | Desktop       | Mobile         |
| -------------- | ------------- | -------------- |
| Page Padding   | 2rem (32px)   | 1rem (16px)    |
| Section Margin | 1.5rem (24px) | 1rem (16px)    |
| Card Padding   | 1.5rem (24px) | 1rem (16px)    |
| Element Gap    | 1rem (16px)   | 0.75rem (12px) |

```scss
.page-container {
  padding: 2rem;

  @media (max-width: 768px) {
    padding: 1rem;
  }
}
```

---

## 📋 Page Header Pattern

### HTML Structure

```html
<div class="page-header">
  <div class="header-content">
    <div>
      <h1>Page Title</h1>
      <p class="subtitle">Description</p>
    </div>
    <div class="header-actions">
      <modus-wc-button class="action-btn">
        <i class="modus-icons button-icon">add</i>
        <span class="button-text">New Item</span>
      </modus-wc-button>
    </div>
  </div>
</div>
```

### Responsive SCSS

```scss
.page-header .header-content {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;

  @media (max-width: 768px) {
    flex-direction: row; // Keep inline!
    gap: 0.75rem;

    h1 {
      font-size: 1.125rem;
    }

    .subtitle {
      font-size: 0.75rem;
    }
  }
}

// Hide button text on mobile
@media (max-width: 768px) {
  .action-btn .button-text {
    display: none;
  }
  .action-btn .button-icon {
    margin-right: 0;
  }
}
```

---

## ✅ Testing Checklist

### Test Devices

```
✓ iPhone SE        375px × 667px
✓ iPhone 12/13     390px × 844px
✓ iPad             768px × 1024px  (breakpoint!)
✓ iPad Pro        1024px × 1366px
✓ Laptop          1366px × 768px
✓ Desktop         1920px × 1080px
```

### Chrome DevTools

1. Press `F12` to open DevTools
2. Press `Ctrl+Shift+M` (or `Cmd+Shift+M` on Mac) for device toolbar
3. Test at each breakpoint (768px, 1200px)

### Verification

```
Mobile (≤768px)
  ✓ Side nav slides in/out
  ✓ Profile name hidden
  ✓ Button text hidden (icon only)
  ✓ Touch targets ≥40px
  ✓ No horizontal scroll

Tablet (769-1200px)
  ✓ Side nav icon-only by default
  ✓ Side nav can expand to 250px
  ✓ Profile name visible
  ✓ Button text hidden (icon only)

Desktop (>1200px)
  ✓ Side nav expanded (250px)
  ✓ Profile name visible
  ✓ Button text visible
  ✓ Full spacing/padding
```

---

## 🚫 Common Mistakes

### ❌ DON'T

```scss
// Don't stack header on mobile
@media (max-width: 768px) {
  .header-content {
    flex-direction: column;  // ❌ Wrong!
  }
}

// Don't hide important content
@media (max-width: 768px) {
  .subtitle {
    display: none;  // ❌ Wrong!
  }
}

// Don't forget to wrap button text
<modus-wc-button>
  <i class="modus-icons">add</i>
  New Item  <!-- ❌ No wrapper! -->
</modus-wc-button>
```

### ✅ DO

```scss
// Keep header inline on mobile
@media (max-width: 768px) {
  .header-content {
    flex-direction: row;  // ✅ Correct!
  }
}

// Scale down content
@media (max-width: 768px) {
  .subtitle {
    font-size: 0.75rem;  // ✅ Correct!
  }
}

// Wrap button text for mobile hiding
<modus-wc-button>
  <i class="modus-icons button-icon">add</i>
  <span class="button-text">New Item</span>  <!-- ✅ Wrapped! -->
</modus-wc-button>
```

---

## 📚 Implementation Files

### Layout Component

```
TypeScript: apps/fabui-design/src/app/layout/fabui-layout.component.ts
  - checkScreenSize() method
  - sideNavExpanded signal
  - Responsive logic

SCSS: apps/fabui-design/src/app/layout/fabui-layout.component.scss
  - Breakpoint media queries
  - Side nav transitions
  - Mobile backdrop
```

### Key Methods

```typescript
// Check screen size and update state
private checkScreenSize(): void {
  this.isMobileView = window.innerWidth <= 768;
  this.isMediumView = window.innerWidth > 768 && window.innerWidth <= 1200;
  // Auto-collapse/expand logic...
}

// Toggle side nav
onHamburgerClick(): void {
  this.sideNavExpanded.set(!this.sideNavExpanded());
}
```

---

## 🔗 Full Documentation

For complete details, see:

- **[Responsive Design Guide](./responsive-design-guide.md)** - Comprehensive documentation
- **[Mobile-Responsive Page Headers](./mobile-responsive-page-headers.md)** - Page header patterns
- **[Modal Form Alignment](./modal-form-alignment-guide.md)** - Form responsiveness

---

## 💡 Quick Tips

1. **Always test at breakpoint boundaries:** 768px and 1200px
2. **Use relative units:** `rem` over `px` for better scaling
3. **Touch targets:** Minimum 40×40px for buttons on mobile
4. **Wrap button text:** Use `<span class="button-text">` for mobile hiding
5. **Keep headers inline:** Don't stack on mobile
6. **Scale, don't hide:** Make content smaller, don't remove it
7. **Test on real devices:** Emulators aren't perfect

---

**Last Updated:** November 13, 2025  
**Status:** ✅ Production Ready
