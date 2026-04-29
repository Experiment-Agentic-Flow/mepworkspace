# FAB UI Responsive Design Guide

**Last Updated:** November 13, 2025  
**Status:** ✅ Production Standard - Complete Implementation

## Overview

This guide documents the comprehensive responsive design system implemented in FAB UI, covering layout behavior, navigation patterns, and component responsiveness across all device sizes. The application is fully responsive and optimized for desktop, tablet, and mobile experiences.

## Table of Contents

- [Breakpoint System](#breakpoint-system)
- [Layout Responsiveness](#layout-responsiveness)
- [Side Navigation Behavior](#side-navigation-behavior)
- [Top Navigation Bar](#top-navigation-bar)
- [Page Header Patterns](#page-header-patterns)
- [Component Guidelines](#component-guidelines)
- [Testing & Verification](#testing--verification)

---

## Breakpoint System

FAB UI uses a three-tier breakpoint system aligned with modern responsive design standards:

### Breakpoint Definitions

| Device Category | Width Range    | Breakpoint                                 |
| --------------- | -------------- | ------------------------------------------ |
| **Mobile**      | 0px - 768px    | `max-width: 768px`                         |
| **Tablet**      | 769px - 1200px | `min-width: 769px` and `max-width: 1200px` |
| **Desktop**     | 1201px+        | `min-width: 1201px`                        |

### Key Transition Points

- **768px:** Mobile ↔ Tablet transition

  - Side nav changes from slide-in overlay to permanent sidebar
  - User profile name becomes visible
  - Layout switches from absolute to flex positioning

- **1200px:** Tablet ↔ Desktop transition
  - Side nav auto-expands to full width by default
  - Increased spacing and content width
  - Enhanced typography scales

### Implementation Location

**Primary Responsive Logic:**

- **TypeScript:** `apps/fabui-design/src/app/layout/fabui-layout.component.ts`
  - `checkScreenSize()` method handles breakpoint detection
  - `isMobileView` flag: `width <= 768`
  - `isMediumView` flag: `width > 768 && width <= 1200`

**Responsive Styles:**

- **Layout SCSS:** `apps/fabui-design/src/app/layout/fabui-layout.component.scss`
- **Global Variables:** `apps/fabui-design/src/styles/variables.scss`
- **Component-Specific:** Individual component `.scss` files

---

## Layout Responsiveness

### Desktop Layout (>1200px)

```
┌─────────────────────────────────────────────────┐
│  [☰] Corsa                      [Avatar] Name ▼ │ ← Top Nav (56px)
├──────────┬──────────────────────────────────────┤
│          │                                      │
│  [Icon]  │                                      │
│  Home    │                                      │
│          │      Main Content Area               │
│  [Icon]  │      (Scrollable)                    │
│  Projects│                                      │
│          │                                      │
│  [Icon]  │                                      │
│  Settings│                                      │
│          │                                      │
│  250px   │          Flexible Width              │
└──────────┴──────────────────────────────────────┘
    ↑
Side Nav (Expanded)
```

**Characteristics:**

- Side navigation: **250px wide**, fully expanded with icons + labels
- Side nav state: **Auto-expanded** by default
- Content area: **Flex: 1**, takes remaining space
- Profile dropdown: Shows full user name
- Smooth transitions on all state changes

### Tablet Layout (769px - 1200px)

```
┌─────────────────────────────────────────────────┐
│  [☰] Corsa                      [Avatar] Name ▼ │ ← Top Nav (56px)
├───┬─────────────────────────────────────────────┤
│ [ │                                             │
│ H │                                             │
│ ] │      Main Content Area                      │
│   │      (Scrollable)                           │
│ [ │                                             │
│ P │                                             │
│ ] │                                             │
│   │                                             │
│ [ │                                             │
│ S │                                             │
│ ] │                                             │
│60 │           Flexible Width                    │
└───┴─────────────────────────────────────────────┘
 ↑
Icon-Only
(Collapsed by Default, Can Expand)
```

**Characteristics:**

- Side navigation: **60px wide** (collapsed by default)
- Side nav state: **Collapsed by default**, but can be toggled to 250px
- Shows icons only when collapsed
- Hamburger menu toggles between collapsed/expanded
- User can manually expand for full labels
- State persists until screen size changes

**Toggle Behavior:**

- Click hamburger → Expands to 250px with labels
- Click hamburger again → Collapses to 60px icon-only
- Resize to desktop → Auto-expands to 250px
- Resize to mobile → Converts to slide-in overlay

### Mobile Layout (≤768px)

```
┌─────────────────────────────────────┐
│  [☰] Corsa          [Avatar] ▼      │ ← Top Nav (56px)
├─────────────────────────────────────┤
│                                     │
│                                     │
│    Main Content Area                │
│    (Full Width)                     │
│    (Scrollable)                     │
│                                     │
│                                     │
│                                     │
│                                     │
└─────────────────────────────────────┘

[When hamburger clicked:]
┌─────────────────────────────────────┐
│  [☰] Corsa          [Avatar] ▼      │
├──────────┬──────────────────────────┤
│          │█████████████████████████ │ ← Dark backdrop
│  [Icon]  │█████████████████████████ │
│  Home    │█████████████████████████ │
│          │█████████████████████████ │
│  [Icon]  │█████████████████████████ │
│  Projects│█████████████████████████ │
│          │█████████████████████████ │
│  250px   │     (Click to close)     │
└──────────┴──────────────────────────┘
    ↑
Slide-in Overlay
```

**Characteristics:**

- Side navigation: **Slide-in overlay** (250px wide)
- Initial state: **Hidden off-screen** (`transform: translateX(-100%)`)
- Activated by: Hamburger menu click
- Dark backdrop: **50% opacity**, closes nav when clicked
- Z-index: 1001 (above backdrop at 1000)
- Auto-closes: After navigation item click
- Profile name: **Hidden**, only avatar visible

---

## Side Navigation Behavior

### State Management

**Signal-Based State:**

```typescript
// apps/fabui-design/src/app/layout/fabui-layout.component.ts
sideNavExpanded = signal(true); // Default expanded
```

**State Synchronization:**

- Component signal ↔ NgRx store via `NavigationFacade`
- Persists across navigation within same screen size
- Resets on breakpoint transitions

### Responsive State Changes

| Transition       | From     | To            | Behavior                     |
| ---------------- | -------- | ------------- | ---------------------------- |
| Desktop → Tablet | Expanded | **Collapsed** | Auto-collapse to icon-only   |
| Tablet → Desktop | Any      | **Expanded**  | Auto-expand to full width    |
| Desktop → Mobile | Expanded | **Hidden**    | Convert to slide-in overlay  |
| Mobile → Desktop | Hidden   | **Expanded**  | Convert to expanded sidebar  |
| Tablet → Mobile  | Any      | **Hidden**    | Convert to slide-in overlay  |
| Mobile → Tablet  | Hidden   | **Collapsed** | Convert to icon-only sidebar |

**Implementation:**

```typescript
// Automatic state management in checkScreenSize()
private checkScreenSize(): void {
  const width = window.innerWidth;

  this.isMobileView = width <= 768;
  this.isMediumView = width > 768 && width <= 1200;

  // Auto-collapse when switching to mobile or tablet view
  if (!wasMobile && this.isMobileView) {
    this.sideNavExpanded.set(false);
  }
  else if (!wasMedium && this.isMediumView) {
    this.sideNavExpanded.set(false);
  }
  // Auto-expand when switching to desktop view
  else if ((wasMobile || wasMedium) && !this.isMobileView && !this.isMediumView) {
    this.sideNavExpanded.set(true);
  }
}
```

### CSS Classes & Styling

**Collapsed State:**

```scss
.side-navigation {
  width: 250px; // Default expanded width

  &.collapsed {
    width: 60px;
    min-width: 60px;

    .nav-label {
      display: none; // Hide text labels
    }

    .nav-link {
      justify-content: center; // Center icons
      padding: 0.75rem;
    }
  }
}
```

**Tablet Responsive Behavior:**

```scss
// Tablet: respect collapsed state (can be toggled)
@media (min-width: 769px) and (max-width: 1200px) {
  // Default full width when expanded
  // Respects .collapsed class when collapsed
}
```

**Mobile Slide-In:**

```scss
@media (max-width: 768px) {
  .side-navigation {
    position: absolute;
    top: 0;
    left: 0;
    bottom: 0;
    width: 250px;
    z-index: 1001;
    transform: translateX(-100%); // Hidden by default

    &:not(.collapsed) {
      transform: translateX(0); // Slide in when expanded
    }
  }
}
```

### User Interactions

**Hamburger Menu Click:**

```typescript
onHamburgerClick(): void {
  const newExpandedState = !this.sideNavExpanded();
  this.sideNavExpanded.set(newExpandedState);
  this.navigationFacade.setIsSidebarExpanded(newExpandedState);
}
```

**Behavior by Device:**

- **Mobile:** Toggles slide-in/out with backdrop
- **Tablet:** Toggles between 60px ↔ 250px
- **Desktop:** Toggles between 60px ↔ 250px

**Navigation Item Click:**

```typescript
onNavItemClick(item: any): void {
  // Navigate to route
  if (item.href && item.href !== '#') {
    this.router.navigate([item.href]);
  }

  // Auto-close on mobile after navigation
  if (this.isMobileView) {
    this.sideNavExpanded.set(false);
  }
}
```

---

## Top Navigation Bar

### Structure

**Fixed Top Bar (56px height):**

```html
<header class="top-navbar">
  <div class="navbar-left">
    <button class="hamburger-button">☰</button>
    <button class="logo-button">
      <img src="corsa-icon.svg" />
      <span>Corsa</span>
    </button>
  </div>

  <div class="navbar-right">
    <button class="profile-button">
      <div class="user-avatar">AB</div>
      <span class="user-name">Alex Brown</span>
      <i class="chevron-icon">▼</i>
    </button>
  </div>
</header>
```

### Responsive Behavior

**Desktop (>768px):**

- Shows: Hamburger + Logo + App Name + User Avatar + User Name + Chevron
- Profile button: Full width with name visible

**Mobile (≤768px):**

- Shows: Hamburger + Logo + App Name + User Avatar + Chevron
- Profile button: Name hidden via CSS
  ```scss
  @media (max-width: 768px) {
    .user-name {
      display: none;
    }
  }
  ```

### Profile Dropdown

**Positioning:**

- Absolute positioning relative to profile button
- Right-aligned dropdown
- Z-index: 1000 (above content)
- Backdrop: Transparent overlay to capture outside clicks

**Responsive Width:**

- Min-width: 240px
- Auto-adjusts to content
- Properly contained on mobile screens

---

## Page Header Patterns

### Standard Header Structure

All pages should follow the standardized mobile-responsive header pattern documented in [Mobile-Responsive Page Headers Guide](./mobile-responsive-page-headers.md).

**Quick Reference:**

**Desktop (>768px):**

```
┌────────────────────────────────────────────────┐
│  Page Title                  [+ New Item]      │
│  Subtitle description text                     │
└────────────────────────────────────────────────┘
```

**Mobile (≤768px):**

```
┌────────────────────────────────────────────────┐
│  Page Title                            [+]     │
│  Subtitle text                                 │
└────────────────────────────────────────────────┘
```

### Key Features

✅ **Inline Layout** - Buttons stay at top-right on all screens  
✅ **Icon-Only on Mobile** - Saves space while maintaining functionality  
✅ **Visible Subtitle** - Scales down but remains visible  
✅ **Responsive Typography** - Title and subtitle resize appropriately

**Full Details:** See [mobile-responsive-page-headers.md](./mobile-responsive-page-headers.md)

---

## Component Guidelines

### Forms & Modals

**Responsive Form Layout:**

- Desktop: Multi-column layouts (2-3 columns)
- Tablet: 1-2 columns depending on content
- Mobile: Single column, full width

**Modal Sizing:**

- Desktop: Max-width constraints (e.g., 600px, 800px)
- Tablet: Slightly smaller max-width
- Mobile: Full screen or near-full screen (16px padding)

**Reference:** [Modal Form Alignment Guide](./modal-form-alignment-guide.md)

### Tables & Data Grids

**DevExtreme DataGrid Configuration:**

```typescript
@ViewChild(DxDataGridComponent, { static: false }) dataGrid!: DxDataGridComponent;

// Enable responsive mode
<dx-data-grid
  [columnAutoWidth]="true"
  [allowColumnReordering]="true"
  [allowColumnResizing]="true">
  <dxo-scrolling mode="virtual"></dxo-scrolling>
  <dxo-paging [enabled]="true" [pageSize]="20"></dxo-paging>
</dx-data-grid>
```

**Mobile Optimizations:**

- Hide less critical columns on mobile
- Enable horizontal scrolling when necessary
- Consider card-based layouts for very small screens

### Buttons & Actions

**Size Guidelines:**

- Desktop: `size="medium"` (default)
- Mobile: `size="medium"` (maintain touch target size)
- Icon buttons: Minimum 40x40px touch target

**Text Visibility:**

- Desktop: Show icon + text
- Mobile: Show icon only (wrap text in `<span class="button-text">`)

### Typography Scale

| Element             | Desktop         | Tablet           | Mobile           |
| ------------------- | --------------- | ---------------- | ---------------- |
| **H1 (Page Title)** | 1.5rem (24px)   | 1.375rem (22px)  | 1.125rem (18px)  |
| **H2 (Section)**    | 1.25rem (20px)  | 1.125rem (18px)  | 1rem (16px)      |
| **Body Text**       | 0.875rem (14px) | 0.875rem (14px)  | 0.8125rem (13px) |
| **Subtitle**        | 0.875rem (14px) | 0.8125rem (13px) | 0.75rem (12px)   |
| **Small Text**      | 0.75rem (12px)  | 0.75rem (12px)   | 0.6875rem (11px) |

### Spacing Scale

| Property           | Desktop       | Tablet          | Mobile         |
| ------------------ | ------------- | --------------- | -------------- |
| **Page Padding**   | 2rem (32px)   | 1.5rem (24px)   | 1rem (16px)    |
| **Section Margin** | 1.5rem (24px) | 1.25rem (20px)  | 1rem (16px)    |
| **Card Padding**   | 1.5rem (24px) | 1.25rem (20px)  | 1rem (16px)    |
| **Element Gap**    | 1rem (16px)   | 0.875rem (14px) | 0.75rem (12px) |

---

## Testing & Verification

### Browser DevTools Testing

**Chrome DevTools:**

1. Open DevTools: `F12` or `Cmd+Option+I` (Mac)
2. Toggle Device Toolbar: `Ctrl+Shift+M` or `Cmd+Shift+M`
3. Select device or enter custom dimensions

**Test Breakpoints:**

| Device Type           | Width  | Height | Notes                     |
| --------------------- | ------ | ------ | ------------------------- |
| **iPhone SE**         | 375px  | 667px  | Smallest common mobile    |
| **iPhone 12/13**      | 390px  | 844px  | Modern iPhone             |
| **iPhone 14 Pro Max** | 430px  | 932px  | Large iPhone              |
| **Android (Pixel)**   | 412px  | 915px  | Common Android            |
| **Tablet (iPad)**     | 768px  | 1024px | Exact breakpoint boundary |
| **Tablet (iPad Pro)** | 1024px | 1366px | Large tablet              |
| **Laptop**            | 1366px | 768px  | Small laptop              |
| **Desktop**           | 1920px | 1080px | Standard desktop          |
| **Large Desktop**     | 2560px | 1440px | High-res display          |

### Verification Checklist

**Layout & Navigation:**

- [ ] Side nav collapses correctly at tablet breakpoint (769px)
- [ ] Side nav converts to slide-in on mobile (≤768px)
- [ ] Hamburger menu toggles side nav on all screen sizes
- [ ] Side nav auto-expands when resizing to desktop (>1200px)
- [ ] Profile dropdown displays correctly on all sizes
- [ ] User name hides on mobile in top nav
- [ ] Mobile backdrop appears/disappears correctly
- [ ] Nav items are clickable with proper touch targets (min 40x40px)

**Page Headers:**

- [ ] Page titles scale appropriately across breakpoints
- [ ] Subtitles remain visible but smaller on mobile
- [ ] Action buttons show icon + text on desktop
- [ ] Action buttons show icon only on mobile
- [ ] Buttons stay at top-right on all screen sizes
- [ ] No unwanted wrapping or overflow

**Content & Components:**

- [ ] Tables/grids scroll horizontally if needed
- [ ] Forms stack to single column on mobile
- [ ] Modals fit within screen boundaries
- [ ] Cards adjust padding for mobile
- [ ] Images scale responsively
- [ ] No horizontal scrolling on main content

**Interactions:**

- [ ] All buttons have adequate touch targets (≥40x40px)
- [ ] Hover states work on desktop (not mobile)
- [ ] Focus states visible for keyboard navigation
- [ ] Dropdowns/modals close on backdrop click
- [ ] Smooth transitions between states
- [ ] No layout shift during loading

### Performance Testing

**Mobile Performance:**

- Test on actual devices when possible
- Check paint/layout performance in DevTools
- Verify smooth animations (60fps)
- Test on 3G connection throttling

**Key Metrics:**

- Layout shifts: Minimize CLS (Cumulative Layout Shift)
- Touch response: < 100ms
- Animation frame rate: 60fps
- Scroll performance: Smooth, no janking

### Automated Testing

**Responsive Unit Tests:**

```typescript
describe('FabuiLayoutComponent - Responsive Behavior', () => {
  it('should collapse side nav on tablet breakpoint', () => {
    // Set window width to 900px (tablet)
    spyOnProperty(window, 'innerWidth').and.returnValue(900);
    component.checkScreenSize();
    expect(component.sideNavExpanded()).toBe(false);
  });

  it('should auto-expand side nav on desktop', () => {
    // Set window width to 1400px (desktop)
    spyOnProperty(window, 'innerWidth').and.returnValue(1400);
    component.checkScreenSize();
    expect(component.sideNavExpanded()).toBe(true);
  });
});
```

---

## Common Responsive Patterns

### Container Queries (When Available)

While browser support is improving, FAB UI currently uses viewport-based media queries. Future enhancement: migrate to container queries for component-level responsiveness.

### CSS Custom Properties

Use CSS custom properties for responsive values:

```scss
:root {
  --page-padding: 2rem;
  --card-gap: 1rem;

  @media (max-width: 768px) {
    --page-padding: 1rem;
    --card-gap: 0.75rem;
  }
}
```

### Flexbox & Grid Patterns

**Responsive Flex:**

```scss
.container {
  display: flex;
  gap: 1rem;

  @media (max-width: 768px) {
    flex-direction: column;
  }
}
```

**Responsive Grid:**

```scss
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
}
```

---

## Best Practices

### DO ✅

- **Use semantic breakpoints** - Mobile, Tablet, Desktop
- **Test on real devices** - Emulators aren't perfect
- **Maintain touch targets** - Minimum 40x40px for interactive elements
- **Progressive enhancement** - Build mobile-first when appropriate
- **Respect user preferences** - Consider `prefers-reduced-motion`
- **Use relative units** - `rem`, `em`, `%` over `px` when appropriate
- **Keep consistent spacing** - Use defined spacing scale
- **Document responsive behavior** - Update this guide with changes

### DON'T ❌

- **Don't use fixed widths** - Avoid hardcoded pixel widths for containers
- **Don't hide important content on mobile** - Scale appropriately instead
- **Don't assume hover support** - Mobile devices don't have hover
- **Don't break accessibility** - Ensure keyboard navigation works
- **Don't use device-specific queries** - Use width-based breakpoints
- **Don't forget landscape mode** - Test both orientations
- **Don't sacrifice performance** - Optimize animations and transitions
- **Don't use viewport units for text** - Can cause accessibility issues

---

## Known Issues & Limitations

### Current Limitations

1. **No Container Queries** - Uses viewport breakpoints only
2. **Fixed Breakpoints** - Not user-customizable
3. **Horizontal Scroll on Some Grids** - DevExtreme limitation on very narrow screens

### Browser Support

**Fully Supported:**

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

**Partial Support:**

- IE 11: Not supported (end of life)
- Older mobile browsers: Limited testing

---

## Migration & Updates

### Updating Existing Components

When adding responsiveness to existing components:

1. **Audit Current Behavior** - Test component at all breakpoints
2. **Follow Standard Patterns** - Use documented patterns from this guide
3. **Add Mobile Styles** - Start with mobile breakpoint
4. **Test Thoroughly** - Verify at all documented breakpoints
5. **Update Documentation** - Add notes to component README if needed

### Adding New Breakpoints

If new breakpoints are needed:

1. **Document in this guide** - Update breakpoint table
2. **Update layout component** - Modify `checkScreenSize()` logic
3. **Add CSS media queries** - Update SCSS files
4. **Test existing components** - Ensure no regression
5. **Update automated tests** - Add test cases for new breakpoint

---

## Related Documentation

- **[Mobile-Responsive Page Headers Guide](./mobile-responsive-page-headers.md)** - Detailed page header patterns
- **[Modal Form Alignment Guide](./modal-form-alignment-guide.md)** - Form and modal responsiveness
- **[FAB UI Architecture](../.cursor/rules/fabui-architecture.mdc)** - Overall architecture patterns
- **[Testing Requirements](../TESTING-REQUIREMENTS.md)** - Testing standards

---

## Quick Reference Card

### Breakpoints

- Mobile: `≤768px`
- Tablet: `769px - 1200px`
- Desktop: `>1200px`

### Side Nav States

- **Mobile:** Slide-in overlay (250px)
- **Tablet:** Icon-only (60px), can expand to 250px
- **Desktop:** Full width (250px)

### Key Files

- Layout Component: `apps/fabui-design/src/app/layout/fabui-layout.component.ts`
- Layout Styles: `apps/fabui-design/src/app/layout/fabui-layout.component.scss`
- Global Variables: `apps/fabui-design/src/styles/variables.scss`

### Test Devices

- iPhone SE: 375px
- iPad: 768px (breakpoint)
- iPad Pro: 1024px
- Laptop: 1366px
- Desktop: 1920px

---

**Pattern Status:** ✅ Production Ready  
**Last Updated:** November 13, 2025  
**Maintained By:** FAB UI Team  
**Version:** 1.0.0
