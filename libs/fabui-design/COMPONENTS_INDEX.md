# FAB UI Design - Complete Components Index

This document provides a comprehensive index of all components available in the FAB UI Design application.

## Component Libraries

The FAB UI Design application uses two main component libraries:

1. **Modusy UI Components** (`@hcworkspace/fabui-design/ui-components`) - 23 pure Angular components
2. **Shared Feature Components** (`@hcworkspace/fabui-design/shared/feature`) - 7 custom domain components

---

## Modusy UI Components (23 Components)

**Library:** `@hcworkspace/fabui-design/ui-components`  
**Documentation:** [ui-components/README.md](./ui-components/README.md)

### Form Controls (9 components)

| Component        | Selector                | Description                           |
| ---------------- | ----------------------- | ------------------------------------- |
| **Button**       | `modus-wc-button`       | All variants, colors, and sizes       |
| **Text Input**   | `modus-wc-text-input`   | With label, helper text, error states |
| **Textarea**     | `modus-wc-textarea`     | Multi-line text input                 |
| **Number Input** | `modus-wc-number-input` | With increment/decrement buttons      |
| **Select**       | `modus-wc-select`       | Dropdown with keyboard navigation     |
| **Checkbox**     | `modus-wc-checkbox`     | With indeterminate state              |
| **Radio**        | `modus-wc-radio`        | Radio button with group support       |
| **Switch**       | `modus-wc-switch`       | Toggle switch                         |
| **Date**         | `modus-wc-date`         | Date picker input                     |

### Display Components (7 components)

| Component    | Selector            | Description                            |
| ------------ | ------------------- | -------------------------------------- |
| **Badge**    | `modus-wc-badge`    | Status badges with colors and variants |
| **Chip**     | `modus-wc-chip`     | Removable chips with icons             |
| **Icon**     | `modus-wc-icon`     | Icon component with Modus icon set     |
| **Progress** | `modus-wc-progress` | Progress bars and indicators           |
| **Skeleton** | `modus-wc-skeleton` | Loading placeholders                   |
| **Loader**   | `modus-wc-loader`   | Spinner/loading indicator              |
| **Alert**    | `modus-wc-alert`    | Alert messages with types              |

### Navigation & Layout (4 components)

| Component            | Selector                    | Description                                    |
| -------------------- | --------------------------- | ---------------------------------------------- |
| **Tabs**             | `modus-wc-tabs`             | Tab navigation component                       |
| **Accordion**        | `modus-wc-accordion`        | Expandable accordion sections                  |
| **Collapse**         | `modus-wc-collapse`         | Collapsible content sections                   |
| **Floating Toolbar** | `modus-wc-floating-toolbar` | Floating toolbar with customizable positioning |

### Overlays & Modals (2 components)

| Component   | Selector           | Description               |
| ----------- | ------------------ | ------------------------- |
| **Modal**   | `modus-wc-modal`   | Modal dialog component    |
| **Tooltip** | `modus-wc-tooltip` | Tooltip popover component |

**Note:** Modusy components are drop-in replacements for Modus 2.0 Web Components with native Angular `ControlValueAccessor` support.

---

## Shared Feature Components (7 Components)

**Library:** `@hcworkspace/fabui-design/shared/feature`  
**Documentation:** [shared/feature/README.md](./shared/feature/README.md)

| Component             | Selector                  | Description                                                     |
| --------------------- | ------------------------- | --------------------------------------------------------------- |
| **Side Panel Header** | `fabui-side-panel-header` | Reusable header for side panels with title, badge, and actions  |
| **Filter Panel**      | `fabui-filter-panel`      | Configuration-based filter panel with search and active filters |
| **Card**              | `fabui-card`              | Flexible card component (grid/list/table views)                 |
| **Modal**             | `fabui-modal`             | Full-featured modal with CDK Portal (body-level rendering)      |
| **Tag Badge**         | `fabui-tag-badge`         | Automatic tag badge with category-based styling                 |
| **Label Badge**       | `fabui-label-badge`       | Simple badge for text labels                                    |
| **Project Tag Badge** | `fabui-project-tag-badge` | Convenience component for project tags                          |

---

## Quick Import Reference

### Modusy Components

```typescript
import {
  ModusWcButtonComponent,
  ModusWcTextInputComponent,
  ModusWcSelectComponent,
  ModusWcSwitchComponent,
  ModusWcTextareaComponent,
  ModusWcCheckboxComponent,
  ModusWcRadioComponent,
  ModusWcNumberInputComponent,
  ModusWcDateComponent,
  ModusWcBadgeComponent,
  ModusWcProgressComponent,
  ModusWcAlertComponent,
  ModusWcIconComponent,
  ModusWcLoaderComponent,
  ModusWcSkeletonComponent,
  ModusWcTabsComponent,
  ModusWcChipComponent,
  ModusWcTooltipComponent,
  ModusWcModalComponent,
  ModusWcAccordionComponent,
  ModusWcCollapseComponent,
  ModusWcFloatingToolbarComponent,
} from '@hcworkspace/fabui-design/ui-components';
```

### Shared Feature Components

```typescript
import {
  SidePanelHeaderComponent,
  FilterPanelComponent,
  CardComponent,
  ModalComponent,
  TagBadgeComponent,
  LabelBadgeComponent,
  ProjectTagBadgeComponent,
} from '@hcworkspace/fabui-design/shared/feature';
```

---

## Component Usage by Category

### Forms & Inputs

- `modus-wc-text-input` - Single-line text input
- `modus-wc-textarea` - Multi-line text input
- `modus-wc-number-input` - Numeric input with controls
- `modus-wc-date` - Date picker
- `modus-wc-select` - Dropdown selection
- `modus-wc-checkbox` - Checkbox input
- `modus-wc-radio` - Radio button
- `modus-wc-switch` - Toggle switch
- `modus-wc-button` - Action buttons

### Data Display

- `fabui-card` - Card layouts (grid/list/table)
- `modus-wc-badge` - Status badges
- `fabui-tag-badge` - Category-based tag badges
- `fabui-label-badge` - Simple label badges
- `fabui-project-tag-badge` - Project tag badges
- `modus-wc-chip` - Removable chips
- `modus-wc-progress` - Progress indicators
- `modus-wc-skeleton` - Loading placeholders
- `modus-wc-loader` - Spinner/loader
- `modus-wc-alert` - Alert messages

### Navigation & Layout

- `modus-wc-tabs` - Tab navigation
- `modus-wc-accordion` - Accordion sections
- `modus-wc-collapse` - Collapsible content
- `modus-wc-floating-toolbar` - Floating toolbar with customizable positioning
- `fabui-side-panel-header` - Side panel headers

### Overlays & Modals

- `fabui-modal` - Full-featured modal (CDK Portal)
- `modus-wc-modal` - Simple modal (inline)
- `modus-wc-tooltip` - Tooltip popovers

### Filtering & Search

- `fabui-filter-panel` - Comprehensive filter panel

### Icons & Graphics

- `modus-wc-icon` - Icon component

---

## Component Selection Guide

### When to Use Modusy Components

- ✅ Form inputs and controls
- ✅ Simple badges and chips
- ✅ Basic modals and tooltips
- ✅ Navigation elements (tabs, accordion)
- ✅ Loading states (skeleton, loader)
- ✅ Status indicators (badge, alert, progress)
- ✅ Need native `formControlName` support

### When to Use Shared Feature Components

- ✅ Side panel headers
- ✅ Complex filter panels
- ✅ Card layouts with multiple view modes
- ✅ Full-featured modals with body-level rendering
- ✅ Category-based tag badges
- ✅ Domain-specific UI patterns

---

## Component Comparison

### Modal Components

| Component        | Use Case             | Rendering                 |
| ---------------- | -------------------- | ------------------------- |
| `modus-wc-modal` | Simple inline modals | Inline in component tree  |
| `fabui-modal`    | Full-featured modals | Body-level via CDK Portal |

### Badge Components

| Component                 | Use Case            | Styling                     |
| ------------------------- | ------------------- | --------------------------- |
| `modus-wc-badge`          | Generic badges      | Manual color selection      |
| `fabui-tag-badge`         | Category-based tags | Automatic based on category |
| `fabui-label-badge`       | Simple labels       | Manual color/variant        |
| `fabui-project-tag-badge` | Project tags        | Default Custom category     |

---

## Documentation Links

- [Modusy UI Components README](./ui-components/README.md) - Complete Modusy component documentation
- [Shared Feature Components README](./shared/feature/README.md) - Custom feature component documentation
- [Filter Panel README](./shared/feature/src/lib/components/filter-panel/README.md) - Detailed filter panel guide
- [Migration Guide](./ui-components/MIGRATION_GUIDE.md) - Migrating from Modus 2.0

---

## Live Examples

See all components in action at the UI Components Demo page:

- Location: `libs/fabui-design/sandbox/feature/src/lib/components/ui-components-demo/`
- Run: `npx nx serve fabui-design` and navigate to the demo page

---

## Summary

**Total Components:** 30

- **Modusy Components:** 23 (pure Angular, Modus 2.0 API compatible)
- **Shared Feature Components:** 7 (custom domain components)

All components support:

- ✅ Dark mode
- ✅ Accessibility (ARIA attributes, keyboard navigation)
- ✅ TypeScript type safety
- ✅ Responsive design
- ✅ Modus design system styling
