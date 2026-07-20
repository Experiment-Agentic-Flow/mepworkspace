# FabuiModusWcText — `<fabui-modus-wc-text>`

A thin Angular wrapper around the Trimble Modus `<modus-wc-text-input>` web component that implements `ControlValueAccessor`, making it a first-class citizen in Angular reactive and template-driven forms.

## Form value

The control value is always a **string**, or an **empty string** when the field is blank. Matches exactly what the underlying web component emits on `inputChange`.

## Usage

### Reactive forms

```html
<fabui-modus-wc-text [formControl]="nameControl" [label]="'Name'" [bordered]="true" />
```

```ts
readonly nameControl = new FormControl<string>('');
```

### Reactive forms — within a FormGroup

```html
<form [formGroup]="form">
  <fabui-modus-wc-text formControlName="firstName" [label]="'First name'" />
  <fabui-modus-wc-text formControlName="lastName" [label]="'Last name'" />
</form>
```

### Template-driven forms

```html
<fabui-modus-wc-text [(ngModel)]="name" [label]="'Name'" />
```

### Output-only (no form)

```html
<fabui-modus-wc-text [label]="'Search'" [includeSearch]="true" (valueChange)="onSearch($event)" />
```

---

## Inputs

All inputs mirror the underlying `modus-wc-text-input` props. None are required.

| Input            | Type                                                                      | Default     | Description                                                          |
| ---------------- | ------------------------------------------------------------------------- | ----------- | -------------------------------------------------------------------- |
| `autoCapitalize` | `'off' \| 'none' \| 'on' \| 'sentences' \| 'words' \| 'characters'`       | `undefined` | Controls automatic capitalisation on mobile keyboards.               |
| `autoComplete`   | `AutocompleteTypes`                                                       | `undefined` | Hint for form autofill feature.                                      |
| `autoCorrect`    | `'on' \| 'off'`                                                           | `undefined` | Controls automatic correction on mobile keyboards.                   |
| `bordered`       | `boolean`                                                                 | `undefined` | Renders a visible border around the input.                           |
| `clearAriaLabel` | `string`                                                                  | `undefined` | Accessible label for the clear icon button.                          |
| `customClass`    | `string`                                                                  | `undefined` | Additional CSS class applied to the inner element.                   |
| `enterkeyhint`   | `'enter' \| 'done' \| 'go' \| 'next' \| 'previous' \| 'search' \| 'send'` | `undefined` | Hint for which Enter key to display on mobile keyboards.             |
| `feedback`       | `IInputFeedbackProp`                                                      | `undefined` | Inline feedback message shown below the input (`level` + `message`). |
| `includeClear`   | `boolean`                                                                 | `undefined` | Shows a clear (×) button inside the input.                           |
| `includeSearch`  | `boolean`                                                                 | `undefined` | Shows a search icon inside the input.                                |
| `inputId`        | `string`                                                                  | `undefined` | `id` attribute on the underlying `<input>`.                          |
| `inputTabIndex`  | `number`                                                                  | `undefined` | Tab index for sequential focus navigation.                           |
| `label`          | `string`                                                                  | `undefined` | Label text rendered above the input.                                 |
| `maxLength`      | `number`                                                                  | `undefined` | Maximum number of characters allowed.                                |
| `minLength`      | `number`                                                                  | `undefined` | Minimum number of characters required.                               |
| `name`           | `string`                                                                  | `undefined` | `name` attribute for form submission.                                |
| `pattern`        | `string`                                                                  | `undefined` | Regex pattern the value must match.                                  |
| `placeholder`    | `string`                                                                  | `undefined` | Placeholder text when no value is set.                               |
| `readOnly`       | `boolean`                                                                 | `false`     | Makes the field non-editable.                                        |
| `required`       | `boolean`                                                                 | `false`     | Marks the field as required (add `Validators.required` separately).  |
| `size`           | `'sm' \| 'md' \| 'lg'`                                                    | `undefined` | Controls the height/font size of the input.                          |
| `type`           | `TextFieldTypes`                                                          | `undefined` | Input type. E.g. `'text'`, `'email'`, `'password'`, `'search'`.      |

---

## Outputs

| Output        | Type     | Description                                                                                    |
| ------------- | -------- | ---------------------------------------------------------------------------------------------- |
| `valueChange` | `string` | Emits the string value on every change. Use this for template bindings without a form control. |

---

## Styling & Customization

The component uses `OnPush` change detection and renders `modus-wc-text-input` to the **light DOM**, so standard CSS overrides are possible.

### Via `::ng-deep` in the host component

```scss
:host {
  ::ng-deep modus-wc-text-input .modus-wc-input {
    width: 100%;
  }
}
```

### Via CSS custom properties (Modus design tokens)

```scss
.my-form {
  --modus-wc-color-primary: #005f9e; // focus ring
}
```

### Via `customClass` input

```html
<fabui-modus-wc-text [customClass]="'my-text-field'" />
```

### Key CSS selectors

| Selector                                             | Targets               |
| ---------------------------------------------------- | --------------------- |
| `modus-wc-text-input .modus-wc-input`                | The `<input>` element |
| `modus-wc-text-input .modus-wc-input:focus`          | Focused input state   |
| `modus-wc-text-input .modus-wc-text-input-container` | Outer wrapper         |
| `modus-wc-text-input .modus-wc-clear-btn`            | Clear icon button     |

---

## Feedback / Validation errors

```ts
import { IInputFeedbackProp } from '@trimble-oss/moduswebcomponents';

feedback: IInputFeedbackProp = { level: 'error', message: 'Name is required.' };
```

```html
<fabui-modus-wc-text formControlName="name" [feedback]="feedback" />
```

`level` accepts: `'error' | 'warning' | 'success' | 'info'`

---

## Exported from

```ts
import { FabuiModusWcText } from '@hcworkspace/fabui/shared/common/ui';
```
