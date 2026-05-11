# FabuiModusWcNumber — `<fabui-modus-wc-number>`

A thin Angular wrapper around the Trimble Modus `<modus-wc-number-input>` web component that implements `ControlValueAccessor`, making it a first-class citizen in Angular reactive and template-driven forms.

## Form value

The control value is always a **string** (matching the web component's `value` property), or an **empty string** when blank. `writeValue` also accepts a **`number`** for convenience when used with `FormControl<number>` — it is coerced to string internally.

## Usage

### Reactive forms

```html
<fabui-modus-wc-number [formControl]="qtyControl" [label]="'Quantity'" [bordered]="true" />
```

```ts
readonly qtyControl = new FormControl<string>('');
```

### Reactive forms — within a FormGroup

```html
<form [formGroup]="form">
  <fabui-modus-wc-number formControlName="quantity" [label]="'Quantity'" [min]="0" [max]="999" />
  <fabui-modus-wc-number formControlName="price" [label]="'Unit price'" [currencySymbol]="'$'" />
</form>
```

### Template-driven forms

```html
<fabui-modus-wc-number [(ngModel)]="quantity" [label]="'Quantity'" />
```

### Output-only (no form)

```html
<fabui-modus-wc-number [label]="'Amount'" (valueChange)="onAmountChange($event)" />
```

---

## Inputs

All inputs mirror the underlying `modus-wc-number-input` props. None are required.

| Input           | Type                    | Default     | Description                                                                 |
|-----------------|-------------------------|-------------|-----------------------------------------------------------------------------|
| `autoComplete`  | `'on' \| 'off'`         | `undefined` | Hint for form autofill feature.                                             |
| `bordered`      | `boolean`               | `undefined` | Renders a visible border around the input.                                  |
| `currencySymbol`| `string`                | `undefined` | Currency symbol displayed inside the input.                                 |
| `customClass`   | `string`                | `undefined` | Additional CSS class applied to the inner element.                          |
| `feedback`      | `IInputFeedbackProp`    | `undefined` | Inline feedback message shown below the input (`level` + `message`).        |
| `inputId`       | `string`                | `undefined` | `id` attribute on the underlying `<input>`.                                 |
| `inputTabIndex` | `number`                | `undefined` | Tab index for sequential focus navigation.                                  |
| `label`         | `string`                | `undefined` | Label text rendered above the input.                                        |
| `max`           | `number`                | `undefined` | Maximum allowed value.                                                      |
| `min`           | `number`                | `undefined` | Minimum allowed value.                                                      |
| `name`          | `string`                | `undefined` | `name` attribute for form submission.                                       |
| `placeholder`   | `string`                | `undefined` | Placeholder text when no value is set.                                      |
| `readOnly`      | `boolean`               | `false`     | Makes the field non-editable.                                               |
| `required`      | `boolean`               | `false`     | Marks the field as required (add `Validators.required` separately).         |
| `size`          | `'sm' \| 'md' \| 'lg'` | `undefined` | Controls the height/font size of the input.                                 |
| `step`          | `number`                | `undefined` | Granularity of the value. E.g. `0.01` for currency, `1` for integers.      |
| `type`          | `'number' \| 'range'`   | `undefined` | Renders as a standard number input or a range slider.                       |

---

## Outputs

| Output        | Type     | Description                                                                |
|---------------|----------|----------------------------------------------------------------------------|
| `valueChange` | `string` | Emits the string value on every change. Use this for template bindings without a form control. |

---

## Styling & Customization

The component uses `OnPush` change detection and renders `modus-wc-number-input` to the **light DOM**, so standard CSS overrides are possible.

### Via `::ng-deep` in the host component

```scss
:host {
  ::ng-deep modus-wc-number-input .modus-wc-input {
    width: 100%;
  }
}
```

### Via CSS custom properties (Modus design tokens)

```scss
.my-form {
  --modus-wc-color-primary: #005f9e;  // focus ring
}
```

### Via `customClass` input

```html
<fabui-modus-wc-number [customClass]="'my-number-field'" />
```

### Key CSS selectors

| Selector                                                    | Targets                        |
|-------------------------------------------------------------|--------------------------------|
| `modus-wc-number-input .modus-wc-input`                     | The `<input>` element          |
| `modus-wc-number-input .modus-wc-input:focus`               | Focused input state            |
| `modus-wc-number-input .modus-wc-number-input-container`    | Outer wrapper                  |

---

## Feedback / Validation errors

```ts
import { IInputFeedbackProp } from '@trimble-oss/moduswebcomponents';

feedback: IInputFeedbackProp = { level: 'error', message: 'Quantity is required.' };
```

```html
<fabui-modus-wc-number formControlName="quantity" [feedback]="feedback" />
```

`level` accepts: `'error' | 'warning' | 'success' | 'info'`

---

## Exported from

```ts
import { FabuiModusWcNumber } from '@hcworkspace/fabui/shared/common/ui';
```
