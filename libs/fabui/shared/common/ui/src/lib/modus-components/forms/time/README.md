# FabuiModusWcTime — `<fabui-modus-wc-time>`

A thin Angular wrapper around the Trimble Modus `<modus-wc-time-input>` web component that implements `ControlValueAccessor`, making it a first-class citizen in Angular reactive and template-driven forms.

## Form value

The control value is always a **string in 24-hour format** (`HH:mm` or `HH:mm:ss` when `showSeconds` is true), or an **empty string** when the field is blank. This mirrors exactly what the underlying web component emits on `inputChange`.

## Usage

### Reactive forms

```html
<fabui-modus-wc-time [formControl]="startTimeControl" [label]="'Start time'" [bordered]="true" />
```

```ts
readonly startTimeControl = new FormControl<string>('');
```

### Reactive forms — within a FormGroup

```html
<form [formGroup]="form">
  <fabui-modus-wc-time formControlName="startTime" [label]="'Start time'" />
  <fabui-modus-wc-time
    formControlName="endTime"
    [label]="'End time'"
    [min]="form.controls.startTime.value ?? undefined"
  />
</form>
```

### Template-driven forms

```html
<fabui-modus-wc-time [(ngModel)]="startTime" [label]="'Start time'" />
```

### Output-only (no form)

```html
<fabui-modus-wc-time [label]="'Time'" (valueChange)="onTimeChange($event)" />
```

---

## Inputs

All inputs mirror the underlying `modus-wc-time-input` props. None are required.

| Input             | Type                    | Default     | Description                                                                       |
|-------------------|-------------------------|-------------|-----------------------------------------------------------------------------------|
| `autoComplete`    | `'on' \| 'off'`         | `undefined` | Hint for form autofill feature.                                                   |
| `bordered`        | `boolean`               | `undefined` | Renders a visible border around the input.                                        |
| `customClass`     | `string`                | `undefined` | Additional CSS class applied to the inner element.                                |
| `datalistId`      | `string`                | `undefined` | ID of an external `<datalist>` element providing pre-defined time options.        |
| `datalistOptions` | `string[]`              | `[]`        | Inline time options in `HH:mm` or `HH:mm:ss` format for the dropdown.            |
| `feedback`        | `IInputFeedbackProp`    | `undefined` | Inline feedback message shown below the input (`level` + `message`).              |
| `inputId`         | `string`                | `undefined` | `id` attribute on the underlying `<input>`.                                       |
| `inputTabIndex`   | `number`                | `undefined` | Tab index for sequential focus navigation.                                        |
| `label`           | `string`                | `undefined` | Label text rendered above the input.                                              |
| `max`             | `string`                | `undefined` | Maximum time value in `HH:mm` or `HH:mm:ss` format.                              |
| `min`             | `string`                | `undefined` | Minimum time value in `HH:mm` or `HH:mm:ss` format.                              |
| `name`            | `string`                | `undefined` | `name` attribute for form submission.                                             |
| `readOnly`        | `boolean`               | `false`     | Makes the field non-editable.                                                     |
| `required`        | `boolean`               | `false`     | Marks the field as required (add `Validators.required` separately).               |
| `showSeconds`     | `boolean`               | `undefined` | Displays seconds in the time input (`HH:mm:ss`). Sets `step` to 1 internally.    |
| `size`            | `'sm' \| 'md' \| 'lg'` | `undefined` | Controls the height/font size of the input.                                       |
| `step`            | `number`                | `undefined` | Granularity in seconds. Default is 60. Overrides `showSeconds` if both are set.   |

---

## Outputs

| Output        | Type     | Description                                                                    |
|---------------|----------|--------------------------------------------------------------------------------|
| `valueChange` | `string` | Emits the time string (`HH:mm` or `HH:mm:ss`) on every change. Use this for template bindings without a form control. |

---

## Styling & Customization

The component uses `OnPush` change detection and renders `modus-wc-time-input` to the **light DOM**, so standard CSS overrides are possible.

### Via `::ng-deep` in the host component

```scss
:host {
  ::ng-deep modus-wc-time-input .modus-wc-input {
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
<fabui-modus-wc-time [customClass]="'my-time-field'" />
```

### Key CSS selectors

| Selector                                                   | Targets                   |
|------------------------------------------------------------|---------------------------|
| `modus-wc-time-input .modus-wc-input`                      | The `<input type="time">` |
| `modus-wc-time-input .modus-wc-input:focus`                | Focused input state       |
| `modus-wc-time-input .modus-wc-time-input-container`       | Outer wrapper             |

---

## Feedback / Validation errors

```ts
import { IInputFeedbackProp } from '@trimble-oss/moduswebcomponents';

feedback: IInputFeedbackProp = { level: 'error', message: 'Start time is required.' };
```

```html
<fabui-modus-wc-time formControlName="startTime" [feedback]="feedback" />
```

`level` accepts: `'error' | 'warning' | 'success' | 'info'`

---

## Exported from

```ts
import { FabuiModusWcTime } from '@hcworkspace/fabui/shared/common/ui';
```
