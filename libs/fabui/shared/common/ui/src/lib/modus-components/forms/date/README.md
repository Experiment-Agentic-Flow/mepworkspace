# FabuiModusWcDate — `<fabui-modus-wc-date>`

A thin Angular wrapper around the Trimble Modus `<modus-wc-date>` web component that implements `ControlValueAccessor`, making it a first-class citizen in Angular reactive and template-driven forms.

## Form value

The control value is always an **ISO 8601 date string** (`YYYY-MM-DD`), or an **empty string** when the field is blank or contains an incomplete/invalid date. This mirrors exactly what the underlying web component emits on `inputChange`.

## Usage

### Reactive forms

```html
<fabui-modus-wc-date [formControl]="dateControl" [label]="'Start date'" [bordered]="true" />
```

```ts
readonly dateControl = new FormControl<string>('');
```

### Reactive forms — within a FormGroup

```html
<form [formGroup]="form">
  <fabui-modus-wc-date formControlName="startDate" [label]="'Start date'" [bordered]="true" />
  <fabui-modus-wc-date
    formControlName="estimatedCompletion"
    [label]="'Est. completion'"
    [bordered]="true"
    [min]="form.controls.startDate.value ?? undefined"
  />
</form>
```

### Template-driven forms

```html
<fabui-modus-wc-date [(ngModel)]="dateString" [label]="'Start date'" />
```

### Output-only (no form)

```html
<fabui-modus-wc-date [label]="'Date'" (valueChange)="onDateChange($event)" />
```

---

## Inputs

All inputs mirror the underlying `modus-wc-date` props. None are required.

| Input             | Type                   | Default     | Description                                                                                                                                              |
| ----------------- | ---------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bordered`        | `boolean`              | `undefined` | Renders a visible border around the input.                                                                                                               |
| `customClass`     | `string`               | `undefined` | Additional CSS class applied to the inner `modus-wc-date` element.                                                                                       |
| `feedback`        | `IInputFeedbackProp`   | `undefined` | Inline feedback message shown below the input (`level` + `message`).                                                                                     |
| `format`          | `ModusDateFormat`      | `undefined` | Display format. When omitted, the format is resolved from the document `lang` attribute or `navigator.language`. See [Format & Locale](#format--locale). |
| `inputId`         | `string`               | `undefined` | `id` attribute on the underlying `<input>`.                                                                                                              |
| `inputTabIndex`   | `number`               | `undefined` | Tab index for sequential focus navigation.                                                                                                               |
| `label`           | `string`               | `undefined` | Label text rendered above the input.                                                                                                                     |
| `max`             | `string`               | `undefined` | Maximum selectable date in `YYYY-MM-DD` format.                                                                                                          |
| `min`             | `string`               | `undefined` | Minimum selectable date in `YYYY-MM-DD` format.                                                                                                          |
| `name`            | `string`               | `undefined` | `name` attribute for form submission.                                                                                                                    |
| `readOnly`        | `boolean`              | `false`     | Makes the field non-editable.                                                                                                                            |
| `required`        | `boolean`              | `false`     | Marks the field as required (visual indicator only — add `Validators.required` separately).                                                              |
| `showWeekNumbers` | `boolean`              | `undefined` | Shows ISO 8601 week numbers in the calendar dropdown.                                                                                                    |
| `size`            | `'sm' \| 'md' \| 'lg'` | `undefined` | Controls the height/font size of the input.                                                                                                              |
| `weekStartDay`    | `WeekStartDay`         | `undefined` | First day of the week in the calendar. E.g. `'monday'`, `'sunday'`.                                                                                      |

### `ModusDateFormat` values

```
'yyyy-mm-dd' | 'dd-mm-yyyy' | 'mm-dd-yyyy'
'yyyy/mm/dd' | 'dd/mm/yyyy' | 'mm/dd/yyyy'
'MMM DD, YYYY'
```

> **Note:** `format` controls the _display_ format only. The form value and `min`/`max` are always ISO `YYYY-MM-DD`.

---

## Outputs

| Output        | Type     | Description                                                                                                              |
| ------------- | -------- | ------------------------------------------------------------------------------------------------------------------------ |
| `valueChange` | `string` | Emits the ISO 8601 date string (or empty string) on every change. Use this for template bindings without a form control. |

---

## Format & Locale

When `format` is not provided, `modus-wc-date` resolves the display format automatically using this priority order:

1. `document.documentElement.lang` (the `lang` attribute on `<html>`)
2. `navigator.language` (browser/OS locale)
3. Fallback: `'en-US'` → `mm/dd/yyyy`

**Important:** The `lang` attribute takes precedence over the browser locale. If your `index.html` has `lang="en"`, the component will always display `mm/dd/yyyy` regardless of the user's OS settings. To match the user's locale, either:

- Set `lang` on `<html>` to the actual app locale (e.g. `lang="de"` for German users), or
- Pass `format` explicitly to lock the format regardless of locale.

---

## Styling & Customization

The component uses `OnPush` change detection and renders `modus-wc-date` to the **light DOM**, so standard CSS overrides are possible.

### Via `::ng-deep` in the host component

```scss
:host {
  ::ng-deep modus-wc-date .modus-wc-date-input.modus-wc-input {
    border-color: #444444;
  }
}
```

### Via CSS custom properties (Modus design tokens)

The underlying component respects Modus CSS variables. Override them on a parent element:

```scss
.my-form {
  --modus-wc-color-primary: #005f9e; // calendar header, focus ring, selected day
}
```

### Via `customClass` input

Pass an additional CSS class to the inner `modus-wc-date` element for targeted overrides:

```html
<fabui-modus-wc-date [customClass]="'my-date-field'" />
```

```scss
modus-wc-date.my-date-field .modus-wc-date-input {
  border-radius: 0;
}
```

### Key CSS selectors

| Selector                                                  | Targets                |
| --------------------------------------------------------- | ---------------------- |
| `modus-wc-date .modus-wc-date-input.modus-wc-input`       | The `<input>` element  |
| `modus-wc-date .modus-wc-date-input.modus-wc-input:focus` | Focused input state    |
| `modus-wc-date .calendar-container`                       | The calendar dropdown  |
| `modus-wc-date .calendar-container .calendar-header`      | Calendar header bar    |
| `modus-wc-date .calendar-day.selected`                    | Selected day button    |
| `modus-wc-date .calendar-day.current-day`                 | Today's date indicator |

---

## Feedback / Validation errors

Pass validation feedback via the `feedback` input using `IInputFeedbackProp`:

```ts
import { IInputFeedbackProp } from '@trimble-oss/moduswebcomponents';

feedback: IInputFeedbackProp = { level: 'error', message: 'Start date is required.' };
```

```html
<fabui-modus-wc-date formControlName="startDate" [feedback]="feedback" />
```

`level` accepts: `'error' | 'warning' | 'success' | 'info'`

---

## Exported from

```ts
import { FabuiModusWcDate } from '@hcworkspace/fabui/shared/common/ui';
```
