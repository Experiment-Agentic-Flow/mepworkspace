# FAB UI Components Library

Custom Angular component library that replicates Modus 2.0 Web Components functionality using pure CSS and Angular. This library provides drop-in replacements for Modus 2.0 components with improved Angular integration, including native `ControlValueAccessor` support for Reactive Forms.

## Components

### Available Components (23 Total)

#### Form Controls
- **Button** (`modus-wc-button`) - All variants, colors, and sizes
- **Text Input** (`modus-wc-text-input`) - With label, helper text, error states
- **Textarea** (`modus-wc-textarea`) - Multi-line text input
- **Number Input** (`modus-wc-number-input`) - With increment/decrement buttons
- **Select** (`modus-wc-select`) - Dropdown with keyboard navigation
- **Checkbox** (`modus-wc-checkbox`) - With indeterminate state
- **Radio** (`modus-wc-radio`) - Radio button with group support
- **Switch** (`modus-wc-switch`) - Toggle switch
- **Date** (`modus-wc-date`) - Date picker input

#### Display Components
- **Badge** (`modus-wc-badge`) - Status badges with colors and variants
- **Chip** (`modus-wc-chip`) - Removable chips with icons
- **Icon** (`modus-wc-icon`) - Icon component with Modus icon set
- **Progress** (`modus-wc-progress`) - Progress bars and indicators
- **Skeleton** (`modus-wc-skeleton`) - Loading placeholders
- **Loader** (`modus-wc-loader`) - Spinner/loading indicator
- **Alert** (`modus-wc-alert`) - Alert messages with types

#### Navigation & Layout
- **Tabs** (`modus-wc-tabs`) - Tab navigation component
- **Accordion** (`modus-wc-accordion`) - Expandable accordion sections
- **Collapse** (`modus-wc-collapse`) - Collapsible content sections
- **Floating Panel** (`modus-wc-floating-panel`) - Resizable, draggable panel with floating or docked modes

#### Overlays & Modals
- **Modal** (`modus-wc-modal`) - Modal dialog component
- **Tooltip** (`modus-wc-tooltip`) - Tooltip popover component

## Installation

The library is part of the FAB UI workspace. Import components from:

```typescript
import { ModusWcButton, ModusWcTextInput } from '@hcworkspace/fabui-design/ui-components';
```

## Usage

### Button

```html
<modus-wc-button 
  color="primary" 
  variant="fill" 
  size="md"
  (buttonClick)="onClick()">
  Click Me
</modus-wc-button>
```

### Text Input with Reactive Forms

```typescript
// Component TypeScript
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ModusWcTextInput } from '@hcworkspace/fabui-design/ui-components';

export class MyComponent {
  form = this.fb.group({
    name: ['', Validators.required]
  });
}
```

```html
<!-- Component Template -->
<form [formGroup]="form">
  <modus-wc-text-input 
    formControlName="name"
    label="Name"
    placeholder="Enter your name"
    [required]="true">
  </modus-wc-text-input>
</form>
```

### Select

```html
<modus-wc-select
  [options]="[
    { value: '1', label: 'Option 1' },
    { value: '2', label: 'Option 2' }
  ]"
  [value]="selectedValue"
  (valueChange)="onValueChange($event)"
  label="Choose option">
</modus-wc-select>
```

### Switch

```html
<modus-wc-switch
  [checked]="isEnabled"
  (switchClick)="onToggle($event)"
  ariaLabel="Enable feature">
</modus-wc-switch>
```

### Date

```html
<modus-wc-date
  [value]="selectedDate"
  (valueChange)="onDateChange($event)"
  label="Select date"
  placeholder="MM/DD/YYYY">
</modus-wc-date>
```

### Badge

```html
<modus-wc-badge color="success" size="md">Active</modus-wc-badge>
<modus-wc-badge color="primary" size="md" variant="counter">1,234</modus-wc-badge>
```

### Chip

```html
<modus-wc-chip
  [value]="chipValue"
  (chipClick)="onChipClick($event)"
  (remove)="onRemove($event)">
  Label Text
</modus-wc-chip>
```

### Icon

```html
<modus-wc-icon name="home" size="24"></modus-wc-icon>
```

### Progress

```html
<modus-wc-progress [max]="100" [value]="progressValue"></modus-wc-progress>
```

### Skeleton

```html
<modus-wc-skeleton width="200px" height="20px"></modus-wc-skeleton>
```

### Loader

```html
<modus-wc-loader size="large"></modus-wc-loader>
```

### Alert

```html
<modus-wc-alert type="info" dismissible="true">
  This is an informational message
</modus-wc-alert>
```

### Tabs

```html
<modus-wc-tabs
  [tabs]="[
    { id: 'tab1', label: 'Tab 1' },
    { id: 'tab2', label: 'Tab 2' }
  ]"
  [activeTabId]="activeTab"
  (tabChange)="onTabChange($event)">
</modus-wc-tabs>
```

### Accordion

```html
<modus-wc-accordion>
  <modus-wc-accordion-item header="Section 1" expanded="true">
    Content for section 1
  </modus-wc-accordion-item>
  <modus-wc-accordion-item header="Section 2">
    Content for section 2
  </modus-wc-accordion-item>
</modus-wc-accordion>
```

### Collapse

```html
<modus-wc-collapse [expanded]="isExpanded">
  <div slot="header">Click to expand</div>
  <div slot="body">Collapsible content here</div>
</modus-wc-collapse>
```

### Modal

```html
<modus-wc-modal
  [visible]="showModal"
  (close)="onModalClose()"
  header-text="Modal Title">
  <div slot="body">Modal content</div>
  <div slot="footer">
    <modus-wc-button (buttonClick)="onModalClose()">Close</modus-wc-button>
  </div>
</modus-wc-modal>
```

### Tooltip

```html
<modus-wc-tooltip text="Tooltip message" position="top">
  <modus-wc-button>Hover me</modus-wc-button>
</modus-wc-tooltip>
```

### Floating Panel

```html
<!-- Floating panel over content -->
<modus-wc-floating-panel
  mode="floating"
  position="left"
  [isOpen]="panelOpen"
  title="Project Data"
  [resizable]="true"
  [draggable]="true"
  [collapsible]="true"
  (panelClose)="onClose()">
  <div>Panel content here</div>
</modus-wc-floating-panel>

<!-- Docked panel at edge (replaces ResizableSidePanel) -->
<modus-wc-floating-panel
  mode="docked"
  position="right"
  [isOpen]="bomOpen"
  title="Bill of Materials"
  [draggable]="false"
  [allowDetach]="true"
  detachedUrl="/panel-detached"
  (panelClose)="onClose()"
  (layoutChanged)="onLayoutChange($event)"
  (resizeChanged)="onResizeChange($event)"
  (panelDetached)="onDetached()"
  (panelAttached)="onAttached()">
  <div>BOM content here</div>
</modus-wc-floating-panel>
```

**Migration from ResizableSidePanel:**

The Floating Panel component is a drop-in replacement for `ResizableSidePanelComponent`. Simply change:
- `fabui-resizable-side-panel` → `modus-wc-floating-panel`
- `panelLayout` → `position`
- Add `mode="docked"` (default for docked behavior)
- `[isOpen]` remains the same (WritableSignal)

All ResizableSidePanel outputs (`layoutChanged`, `resizeChanged`, `panelDetached`, `panelAttached`) are supported.

## Features

### ControlValueAccessor Support

All form components implement `ControlValueAccessor`, allowing direct use with `formControlName`:

```html
<modus-wc-text-input formControlName="email"></modus-wc-text-input>
<modus-wc-select formControlName="category"></modus-wc-select>
<modus-wc-checkbox formControlName="agree"></modus-wc-checkbox>
```

### Dark Mode Support

All components automatically support dark mode via CSS variables and `:host-context([data-theme='modus-modern-dark'])` selectors.

### Accessibility

- ARIA attributes (aria-label, aria-required, aria-invalid, etc.)
- Keyboard navigation support
- Focus states with visible outlines
- Screen reader support

### Modus 2.0 API Compatibility

Components match Modus 2.0 API exactly:
- Same input/output names
- Same CustomEvent structure
- Same HTML tag names (`modus-wc-*`)
- Drop-in replacement (no template changes needed)

## Migration from Modus 2.0

To migrate from Modus 2.0 Web Components:

1. Update imports:
   ```typescript
   import { ModusWcButton } from '@hcworkspace/fabui-design/ui-components';
   ```

2. No template changes needed - components use the same HTML tags and API

3. Remove `defineCustomElements()` call from `main.ts` after migrating all components

## Component API Reference

See individual component files for detailed API documentation:
- `src/lib/components/button/button.component.ts`
- `src/lib/components/text-input/text-input.component.ts`
- etc.

## Styling

Components use Modus CSS variables for theming. All colors, spacing, and typography are controlled via CSS custom properties defined in `src/lib/styles/_variables.scss`.

Dark mode is automatically applied when `[data-theme='modus-modern-dark']` is set on a parent element.
