# FabuiModusWcCheckbox — `<fabui-modus-wc-checkbox>`

A thin Angular wrapper around the Trimble Modus `<modus-wc-checkbox>` web component that implements `ControlValueAccessor`, making it a first-class citizen in Angular reactive and template-driven forms.

## Form value

The control value is a **`boolean`** reflecting the checked state of the checkbox (`true` = checked, `false` = unchecked). Matches exactly what the underlying web component emits on `inputChange`.

## Usage

### Reactive forms

```html
<fabui-modus-wc-checkbox [formControl]="activeControl" [label]="'Active'" />
```

```ts
readonly activeControl = new FormControl<boolean>(false);
```

### Reactive forms — within a FormGroup

```html
<form [formGroup]="form">
  <fabui-modus-wc-checkbox formControlName="isActive" [label]="'Active'" />
  <fabui-modus-wc-checkbox formControlName="isRequired" [label]="'Required'" />
</form>
```

### Template-driven forms

```html
<fabui-modus-wc-checkbox [(ngModel)]="isActive" [label]="'Active'" />
```

### Output-only (no form)

```html
<fabui-modus-wc-checkbox [label]="'Active'" (valueChange)="onActiveChange($event)" />
```

---

## Inputs

All inputs mirror the underlying `modus-wc-checkbox` props. None are required.

| Input           | Type                    | Default     | Description                                                                 |
|-----------------|-------------------------|-------------|-----------------------------------------------------------------------------|
| `customClass`   | `string`                | `undefined` | Additional CSS class applied to the inner `modus-wc-checkbox` element.      |
| `indeterminate` | `boolean`               | `false`     | Sets the checkbox to an indeterminate (mixed) state.                        |
| `inputId`       | `string`                | `undefined` | `id` attribute on the underlying `<input>`.                                 |
| `inputTabIndex` | `number`                | `undefined` | Tab index for sequential focus navigation.                                  |
| `label`         | `string`                | `undefined` | Label text rendered next to the checkbox.                                   |
| `name`          | `string`                | `undefined` | `name` attribute for form submission.                                       |
| `required`      | `boolean`               | `false`     | Marks the field as required (add `Validators.requiredTrue` separately).     |
| `size`          | `'sm' \| 'md' \| 'lg'` | `undefined` | Controls the size of the checkbox.                                          |

---

## Outputs

| Output        | Type      | Description                                                               |
|---------------|-----------|---------------------------------------------------------------------------|
| `valueChange` | `boolean` | Emits the checked state (`true`/`false`) on every change. Use this for template bindings without a form control. |

---

## Styling & Customization

The component uses `OnPush` change detection and renders `modus-wc-checkbox` to the **light DOM**, so standard CSS overrides are possible.

### Via `::ng-deep` in the host component

```scss
:host {
  ::ng-deep modus-wc-checkbox input[type='checkbox'] {
    accent-color: #005f9e;
  }
}
```

### Via CSS custom properties (Modus design tokens)

```scss
.my-form {
  --modus-wc-color-primary: #005f9e;  // checked fill and focus ring
}
```

### Via `customClass` input

```html
<fabui-modus-wc-checkbox [customClass]="'my-checkbox'" />
```

### Key CSS selectors

| Selector                                              | Targets                  |
|-------------------------------------------------------|--------------------------|
| `modus-wc-checkbox .modus-wc-checkbox-container`      | Outer wrapper            |
| `modus-wc-checkbox input[type='checkbox']`            | The native `<input>`     |
| `modus-wc-checkbox label`                             | The label element        |

---

## Exported from

```ts
import { FabuiModusWcCheckbox } from '@hcworkspace/fabui/shared/common/ui';
```
