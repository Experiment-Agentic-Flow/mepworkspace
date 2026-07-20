# FabuiModusWcTextarea — `<fabui-modus-wc-textarea>`

A thin Angular wrapper around the Trimble Modus `<modus-wc-textarea>` web component that implements `ControlValueAccessor`, making it a first-class citizen in Angular reactive and template-driven forms.

## Form value

The control value is always a **string**, or an **empty string** when the field is blank. Matches exactly what the underlying web component emits on `inputChange`.

## Usage

### Reactive forms

```html
<fabui-modus-wc-textarea [formControl]="notesControl" [label]="'Notes'" [bordered]="true" />
```

```ts
readonly notesControl = new FormControl<string>('');
```

### Reactive forms — within a FormGroup

```html
<form [formGroup]="form">
  <fabui-modus-wc-textarea formControlName="description" [label]="'Description'" [rows]="4" />
  <fabui-modus-wc-textarea formControlName="notes" [label]="'Notes'" [rows]="3" />
</form>
```

### Template-driven forms

```html
<fabui-modus-wc-textarea [(ngModel)]="notes" [label]="'Notes'" />
```

### Output-only (no form)

```html
<fabui-modus-wc-textarea [label]="'Comments'" (valueChange)="onCommentsChange($event)" />
```

---

## Inputs

All inputs mirror the underlying `modus-wc-textarea` props. None are required.

| Input           | Type                                                                      | Default     | Description                                                          |
| --------------- | ------------------------------------------------------------------------- | ----------- | -------------------------------------------------------------------- |
| `autoCorrect`   | `'on' \| 'off'`                                                           | `undefined` | Controls automatic correction on mobile keyboards.                   |
| `bordered`      | `boolean`                                                                 | `undefined` | Renders a visible border around the textarea.                        |
| `customClass`   | `string`                                                                  | `undefined` | Additional CSS class applied to the inner element.                   |
| `enterkeyhint`  | `'enter' \| 'done' \| 'go' \| 'next' \| 'previous' \| 'search' \| 'send'` | `undefined` | Hint for which Enter key to display on mobile keyboards.             |
| `feedback`      | `IInputFeedbackProp`                                                      | `undefined` | Inline feedback message shown below the input (`level` + `message`). |
| `inputId`       | `string`                                                                  | `undefined` | `id` attribute on the underlying `<textarea>`.                       |
| `inputTabIndex` | `number`                                                                  | `undefined` | Tab index for sequential focus navigation.                           |
| `label`         | `string`                                                                  | `undefined` | Label text rendered above the textarea.                              |
| `maxLength`     | `number`                                                                  | `undefined` | Maximum number of characters allowed.                                |
| `minLength`     | `number`                                                                  | `undefined` | Minimum number of characters required.                               |
| `name`          | `string`                                                                  | `undefined` | `name` attribute for form submission.                                |
| `placeholder`   | `string`                                                                  | `undefined` | Placeholder text when no value is set.                               |
| `readOnly`      | `boolean`                                                                 | `false`     | Makes the field non-editable.                                        |
| `required`      | `boolean`                                                                 | `false`     | Marks the field as required (add `Validators.required` separately).  |
| `rows`          | `number`                                                                  | `undefined` | Number of visible text lines.                                        |
| `size`          | `'sm' \| 'md' \| 'lg'`                                                    | `undefined` | Controls the font size of the textarea.                              |

---

## Outputs

| Output        | Type     | Description                                                                                    |
| ------------- | -------- | ---------------------------------------------------------------------------------------------- |
| `valueChange` | `string` | Emits the string value on every change. Use this for template bindings without a form control. |

---

## Styling & Customization

The component uses `OnPush` change detection and renders `modus-wc-textarea` to the **light DOM**, so standard CSS overrides are possible.

### Via `::ng-deep` in the host component

```scss
:host {
  ::ng-deep modus-wc-textarea .modus-wc-textarea {
    width: 100%;
    resize: vertical;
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
<fabui-modus-wc-textarea [customClass]="'my-textarea'" />
```

### Key CSS selectors

| Selector                                         | Targets                  |
| ------------------------------------------------ | ------------------------ |
| `modus-wc-textarea .modus-wc-textarea`           | The `<textarea>` element |
| `modus-wc-textarea .modus-wc-textarea:focus`     | Focused state            |
| `modus-wc-textarea .modus-wc-textarea-container` | Outer wrapper            |

---

## Feedback / Validation errors

```ts
import { IInputFeedbackProp } from '@trimble-oss/moduswebcomponents';

feedback: IInputFeedbackProp = { level: 'error', message: 'Description is required.' };
```

```html
<fabui-modus-wc-textarea formControlName="description" [feedback]="feedback" />
```

`level` accepts: `'error' | 'warning' | 'success' | 'info'`

---

## Exported from

```ts
import { FabuiModusWcTextarea } from '@hcworkspace/fabui/shared/common/ui';
```
