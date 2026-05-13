# FabuiModusWcSwitch — `<fabui-modus-wc-switch>`

A thin Angular wrapper around the Trimble Modus `<modus-wc-switch>` web component that implements `ControlValueAccessor`, making it a first-class citizen in Angular reactive and template-driven forms.

## Form value

The control value is always a **boolean** (`true` when toggled on, `false` when off), or `false` when no value has been set. Matches exactly what the underlying web component emits on `inputChange`.

## Usage

### Reactive forms

```html
<fabui-modus-wc-switch [formControl]="enabledControl" [label]="'Enable notifications'" />
```

```ts
readonly enabledControl = new FormControl<boolean>(false);
```

### Reactive forms — within a FormGroup

```html
<form [formGroup]="form">
  <fabui-modus-wc-switch formControlName="darkMode"      [label]="'Dark mode'" />
  <fabui-modus-wc-switch formControlName="notifications" [label]="'Notifications'" />
</form>
```

### Template-driven forms

```html
<fabui-modus-wc-switch [(ngModel)]="isEnabled" [label]="'Enable feature'" />
```

### Output-only (no form)

```html
<fabui-modus-wc-switch [label]="'Feature flag'" (valueChange)="onToggle($event)" />
```

---

## Inputs

All inputs mirror the underlying `modus-wc-switch` props. None are required.

| Input           | Type                              | Default     | Description                                                                  |
|-----------------|-----------------------------------|-------------|------------------------------------------------------------------------------|
| `customClass`   | `string`                          | `undefined` | Additional CSS class applied to the inner element.                           |
| `indeterminate` | `boolean`                         | `false`     | Displays the switch in an indeterminate (mixed) state.                       |
| `inputId`       | `string`                          | `undefined` | `id` attribute on the underlying `<input>`.                                  |
| `inputTabIndex` | `number`                          | `undefined` | Tab index for sequential focus navigation.                                   |
| `label`         | `string`                          | `undefined` | Label text rendered next to the switch.                                      |
| `name`          | `string`                          | `undefined` | `name` attribute for form submission.                                        |
| `required`      | `boolean`                         | `false`     | Marks the field as required (add `Validators.requiredTrue` separately).      |
| `size`          | `'xs' \| 'sm' \| 'md' \| 'lg'`  | `undefined` | Controls the size of the switch. Includes extra `xs` size vs other inputs.   |

---

## Outputs

| Output        | Type      | Description                                                                 |
|---------------|-----------|-----------------------------------------------------------------------------|
| `valueChange` | `boolean` | Emits the toggled boolean state on every change. Use this for template bindings without a form control. |

---

## Styling & Customization

The component uses `OnPush` change detection and renders `modus-wc-switch` to the **light DOM**, so standard CSS overrides are possible.

### Via `::ng-deep` in the host component

```scss
:host {
  ::ng-deep modus-wc-switch .modus-wc-switch {
    // custom track styles
  }
}
```

### Via CSS custom properties (Modus design tokens)

```scss
.my-form {
  --modus-wc-color-primary: #005f9e;  // checked track fill
}
```

### Via `customClass` input

```html
<fabui-modus-wc-switch [customClass]="'my-switch'" />
```

### Key CSS selectors

| Selector                                                  | Targets                          |
|-----------------------------------------------------------|----------------------------------|
| `modus-wc-switch .modus-wc-switch`                        | The toggle track element         |
| `modus-wc-switch .modus-wc-switch-label`                  | The label text                   |
| `modus-wc-switch input[type="checkbox"]`                  | The underlying checkbox          |

---

## Exported from

```ts
import { FabuiModusWcSwitch } from '@hcworkspace/fabui/shared/common/ui';
```
