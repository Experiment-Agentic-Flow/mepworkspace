# FAB UI Components Library

Custom Angular component library that replicates Modus 2.0 Web Components functionality using pure CSS and Angular. This library provides drop-in replacements for Modus 2.0 components with improved Angular integration, including native `ControlValueAccessor` support for Reactive Forms.

## Components

### Available Components

- **Button** (`modus-wc-button`) - All variants, colors, and sizes
- **Text Input** (`modus-wc-text-input`) - With label, helper text, error states
- **Select** (`modus-wc-select`) - Dropdown with keyboard navigation
- **Switch** (`modus-wc-switch`) - Toggle switch
- **Textarea** (`modus-wc-textarea`) - Multi-line text input
- **Checkbox** (`modus-wc-checkbox`) - With indeterminate state
- **Radio** (`modus-wc-radio`) - Radio button with group support
- **Number Input** (`modus-wc-number-input`) - With increment/decrement buttons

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
