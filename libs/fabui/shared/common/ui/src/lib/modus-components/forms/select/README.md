# FabuiModusWcSelect — `<fabui-modus-wc-select>`

A thin Angular wrapper around the Trimble Modus `<modus-wc-select>` web component that implements `ControlValueAccessor`, making it a first-class citizen in Angular reactive and template-driven forms.

## Form value

The control value is always a **string** matching the `value` field of the selected `ISelectOption`, or an **empty string** when nothing is selected.

## Usage

### Reactive forms

```html
<fabui-modus-wc-select
  [formControl]="statusControl"
  [label]="'Status'"
  [options]="statusOptions"
  [bordered]="true"
/>
```

```ts
import { ISelectOption } from '@hcworkspace/fabui/shared/common/ui';

readonly statusOptions: ISelectOption[] = [
  { label: 'Active',   value: 'active' },
  { label: 'Inactive', value: 'inactive' },
  { label: 'Pending',  value: 'pending' },
];

readonly statusControl = new FormControl<string>('');
```

### Reactive forms — within a FormGroup

```html
<form [formGroup]="form">
  <fabui-modus-wc-select formControlName="status" [label]="'Status'" [options]="statusOptions" />
</form>
```

### Template-driven forms

```html
<fabui-modus-wc-select [(ngModel)]="selectedStatus" [label]="'Status'" [options]="statusOptions" />
```

### Output-only (no form)

```html
<fabui-modus-wc-select
  [label]="'Status'"
  [options]="statusOptions"
  (valueChange)="onStatusChange($event)"
/>
```

---

## Inputs

All inputs mirror the underlying `modus-wc-select` props. None are required.

| Input           | Type                    | Default     | Description                                                                 |
|-----------------|-------------------------|-------------|-----------------------------------------------------------------------------|
| `bordered`      | `boolean`               | `undefined` | Renders a visible border around the select.                                 |
| `customClass`   | `string`                | `undefined` | Additional CSS class applied to the inner element.                          |
| `feedback`      | `IInputFeedbackProp`    | `undefined` | Inline feedback message shown below the input (`level` + `message`).        |
| `inputId`       | `string`                | `undefined` | `id` attribute on the underlying `<select>`.                                |
| `inputTabIndex` | `number`                | `undefined` | Tab index for sequential focus navigation.                                  |
| `label`         | `string`                | `undefined` | Label text rendered above the select.                                       |
| `name`          | `string`                | `undefined` | `name` attribute for form submission.                                       |
| `options`       | `ISelectOption[]`       | `[]`        | The list of options to display in the dropdown.                             |
| `required`      | `boolean`               | `false`     | Marks the field as required (add `Validators.required` separately).         |
| `size`          | `'sm' \| 'md' \| 'lg'` | `undefined` | Controls the height/font size of the select.                                |

### `ISelectOption` shape

```ts
interface ISelectOption {
  label: string;     // Display text
  value: string;     // Value sent to the form control
  disabled?: boolean; // Whether this option is disabled
}
```

---

## Outputs

| Output        | Type     | Description                                                                  |
|---------------|----------|------------------------------------------------------------------------------|
| `valueChange` | `string` | Emits the selected option's `value` string on every change. Use this for template bindings without a form control. |

---

## Styling & Customization

The component uses `OnPush` change detection and renders `modus-wc-select` to the **light DOM**, so standard CSS overrides are possible.

### Via `::ng-deep` in the host component

```scss
:host {
  ::ng-deep modus-wc-select .modus-wc-select {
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
<fabui-modus-wc-select [customClass]="'my-select'" />
```

### Key CSS selectors

| Selector                                          | Targets                    |
|---------------------------------------------------|----------------------------|
| `modus-wc-select .modus-wc-select`                | The native `<select>`      |
| `modus-wc-select .modus-wc-select:focus`          | Focused select state       |
| `modus-wc-select .modus-wc-select-container`      | Outer wrapper              |

---

## Feedback / Validation errors

```ts
import { IInputFeedbackProp } from '@trimble-oss/moduswebcomponents';

feedback: IInputFeedbackProp = { level: 'error', message: 'Please select a status.' };
```

```html
<fabui-modus-wc-select formControlName="status" [feedback]="feedback" />
```

`level` accepts: `'error' | 'warning' | 'success' | 'info'`

---

## Exported from

```ts
import { FabuiModusWcSelect } from '@hcworkspace/fabui/shared/common/ui';
import type { ISelectOption } from '@hcworkspace/fabui/shared/common/ui';
```
