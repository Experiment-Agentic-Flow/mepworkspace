# FabuiModusWcSlider — `<fabui-modus-wc-slider>`

A thin Angular wrapper around the Trimble Modus `<modus-wc-slider>` web component that implements `ControlValueAccessor`, making it a first-class citizen in Angular reactive and template-driven forms.

## Form value

The control value is always a **number** reflecting the current position of the slider thumb, or `0` when no value has been set. Matches exactly what the underlying `<input type="range">` emits on `inputChange` (coerced from the DOM string via `Number()`).

## Usage

### Reactive forms

```html
<fabui-modus-wc-slider [formControl]="volumeControl" [label]="'Volume'" [min]="0" [max]="100" />
```

```ts
readonly volumeControl = new FormControl<number>(50);
```

### Reactive forms — within a FormGroup

```html
<form [formGroup]="form">
  <fabui-modus-wc-slider formControlName="brightness" [label]="'Brightness'" [min]="0" [max]="100" [step]="5" />
  <fabui-modus-wc-slider formControlName="contrast"   [label]="'Contrast'"   [min]="0" [max]="100" [step]="5" />
</form>
```

### Template-driven forms

```html
<fabui-modus-wc-slider [(ngModel)]="level" [label]="'Level'" [min]="1" [max]="10" />
```

### Output-only (no form)

```html
<fabui-modus-wc-slider [label]="'Zoom'" [min]="1" [max]="5" (valueChange)="onZoomChange($event)" />
```

---

## Inputs

All inputs mirror the underlying `modus-wc-slider` props. None are required.

| Input           | Type                    | Default     | Description                                                                  |
|-----------------|-------------------------|-------------|------------------------------------------------------------------------------|
| `customClass`   | `string`                | `undefined` | Additional CSS class applied to the inner element.                           |
| `inputId`       | `string`                | `undefined` | `id` attribute on the underlying `<input type="range">`.                     |
| `inputTabIndex` | `number`                | `undefined` | Tab index for sequential focus navigation.                                   |
| `label`         | `string`                | `undefined` | Label text rendered above the slider.                                        |
| `max`           | `number`                | `undefined` | Maximum selectable value. Defaults to 100 in the browser.                   |
| `min`           | `number`                | `undefined` | Minimum selectable value. Defaults to 0 in the browser.                     |
| `name`          | `string`                | `undefined` | `name` attribute for form submission.                                        |
| `required`      | `boolean`               | `false`     | Marks the field as required.                                                 |
| `size`          | `'sm' \| 'md' \| 'lg'` | `undefined` | Controls the height/visual size of the slider.                               |
| `step`          | `number`                | `undefined` | Granularity of the slider. Defaults to 1 in the browser.                    |

---

## Outputs

| Output        | Type     | Description                                                                    |
|---------------|----------|--------------------------------------------------------------------------------|
| `valueChange` | `number` | Emits the numeric slider value on every change. Use this for template bindings without a form control. |

---

## Styling & Customization

The component uses `OnPush` change detection and renders `modus-wc-slider` to the **light DOM**, so standard CSS overrides are possible.

### Via `::ng-deep` in the host component

```scss
:host {
  ::ng-deep modus-wc-slider .modus-wc-slider {
    width: 100%;
  }
}
```

### Via CSS custom properties (Modus design tokens)

```scss
.my-form {
  --modus-wc-color-primary: #005f9e;  // thumb and filled track color
}
```

### Via `customClass` input

```html
<fabui-modus-wc-slider [customClass]="'my-slider'" />
```

### Key CSS selectors

| Selector                                                    | Targets                      |
|-------------------------------------------------------------|------------------------------|
| `modus-wc-slider .modus-wc-slider`                          | The `<input type="range">`   |
| `modus-wc-slider .modus-wc-slider-container`                | Outer wrapper                |
| `modus-wc-slider .modus-wc-slider-label`                    | The label text               |

---

## Exported from

```ts
import { FabuiModusWcSlider } from '@hcworkspace/fabui/shared/common/ui';
```
