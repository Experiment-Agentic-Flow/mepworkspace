# FabuiModusWcRadio — `<fabui-modus-wc-radio>`

A thin Angular wrapper around the Trimble Modus `<modus-wc-radio>` web component that implements `ControlValueAccessor`, making it a first-class citizen in Angular reactive and template-driven forms.

## Form value

The control value is a **`boolean`** reflecting the checked state of this individual radio button (`true` = selected, `false` = not selected). For a group of radio buttons sharing a single selection, use the `name` attribute to group them and manage the selected value at the `FormGroup` level.

## Usage

### Reactive forms — single

```html
<fabui-modus-wc-radio [formControl]="optionControl" [label]="'Option A'" />
```

```ts
readonly optionControl = new FormControl<boolean>(false);
```

### Reactive forms — radio group within a FormGroup

```html
<form [formGroup]="form">
  <fabui-modus-wc-radio formControlName="optionA" [label]="'Option A'" name="group" />
  <fabui-modus-wc-radio formControlName="optionB" [label]="'Option B'" name="group" />
</form>
```

### Template-driven forms

```html
<fabui-modus-wc-radio [(ngModel)]="isSelected" [label]="'Option A'" name="group" />
```

### Output-only (no form)

```html
<fabui-modus-wc-radio [label]="'Option A'" name="group" (valueChange)="onSelect($event)" />
```

---

## Inputs

All inputs mirror the underlying `modus-wc-radio` props. None are required.

| Input           | Type                    | Default     | Description                                                                 |
|-----------------|-------------------------|-------------|-----------------------------------------------------------------------------|
| `customClass`   | `string`                | `undefined` | Additional CSS class applied to the inner `modus-wc-radio` element.         |
| `inputId`       | `string`                | `undefined` | `id` attribute on the underlying `<input>`.                                 |
| `inputTabIndex` | `number`                | `undefined` | Tab index for sequential focus navigation.                                  |
| `label`         | `string`                | `undefined` | Label text rendered next to the radio button.                               |
| `name`          | `string`                | `undefined` | Groups radio buttons together (native HTML `name` attribute).               |
| `radioDisabled` | `boolean`               | `false`     | Disables the radio button.                                                  |
| `required`      | `boolean`               | `false`     | Marks the field as required.                                                |
| `size`          | `'sm' \| 'md' \| 'lg'` | `undefined` | Controls the size of the radio button.                                      |

---

## Outputs

| Output        | Type      | Description                                                               |
|---------------|-----------|---------------------------------------------------------------------------|
| `valueChange` | `boolean` | Emits the checked state (`true`/`false`) on every change. Use this for template bindings without a form control. |

---

## Styling & Customization

The component uses `OnPush` change detection and renders `modus-wc-radio` to the **light DOM**, so standard CSS overrides are possible.

### Via `::ng-deep` in the host component

```scss
:host {
  ::ng-deep modus-wc-radio input[type='radio'] {
    accent-color: #005f9e;
  }
}
```

### Via CSS custom properties (Modus design tokens)

```scss
.my-form {
  --modus-wc-color-primary: #005f9e;  // selected dot and focus ring
}
```

### Via `customClass` input

```html
<fabui-modus-wc-radio [customClass]="'my-radio'" />
```

### Key CSS selectors

| Selector                                            | Targets                  |
|-----------------------------------------------------|--------------------------|
| `modus-wc-radio .modus-wc-radio-container`          | Outer wrapper            |
| `modus-wc-radio input[type='radio']`                | The native `<input>`     |
| `modus-wc-radio label`                              | The label element        |

---

## Exported from

```ts
import { FabuiModusWcRadio } from '@hcworkspace/fabui/shared/common/ui';
```
