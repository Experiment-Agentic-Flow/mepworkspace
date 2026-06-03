import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  forwardRef,
  inject,
  input,
  output,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { ModusSize } from '@trimble-oss/moduswebcomponents';
import { ModusWcSlider } from '@trimble-oss/moduswebcomponents-angular';
import { FabuiModusWcLabel } from '../label/fabui-modus-wc-label.component';

/**
 * Thin wrapper around `<modus-wc-slider>` that implements `ControlValueAccessor`.
 *
 * Form value is a `number` reflecting the current slider position.
 *
 * Usage with reactive forms:
 * ```html
 * <fabui-modus-wc-slider [formControl]="volumeControl" [label]="'Volume'" [min]="0" [max]="100" />
 * ```
 */
@Component({
  selector: 'fabui-modus-wc-slider',
  standalone: true,
  imports: [ModusWcSlider, FabuiModusWcLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './fabui-modus-wc-slider.component.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => FabuiModusWcSlider),
      multi: true,
    },
  ],
  template: `
    @if (customLabel()) {
      <fabui-modus-wc-label
        [labelText]="customLabel()"
        [forId]="inputId()"
        [required]="required()"
        [size]="size()"
      />
    }
    <modus-wc-slider
      [customClass]="customClass()"
      [disabled]="isDisabled"
      [inputId]="inputId()"
      [inputTabIndex]="inputTabIndex()"
      [label]="label()"
      [max]="max()"
      [min]="min()"
      [name]="name()"
      [required]="required()"
      [size]="size()"
      [step]="step()"
      [value]="currentValue"
      (inputChange)="onInputChange($event)"
      (inputBlur)="onInputBlur()"
    ></modus-wc-slider>
  `,
})
export class FabuiModusWcSlider implements ControlValueAccessor {
  // ---- modus-wc-slider input mirrors ----
  customClass = input<string | undefined>(undefined);
  inputId = input<string | undefined>(undefined);
  inputTabIndex = input<number | undefined>(undefined);
  label = input<string | undefined>(undefined);
  max = input<number | undefined>(undefined);
  min = input<number | undefined>(undefined);
  name = input<string | undefined>(undefined);
  required = input(false);
  size = input<ModusSize | undefined>(undefined);
  step = input<number | undefined>(undefined);

  // ---- Angular wrapper label (uses FabuiModusWcLabel) ----
  /** Renders a `<fabui-modus-wc-label>` above the slider. */
  customLabel = input<string | undefined>(undefined);

  // ---- Output ----
  /** Emits the numeric slider value whenever the value changes. */
  valueChange = output<number>();

  // ---- Internal state ----
  currentValue = 0;
  isDisabled = false;

  private readonly cdr = inject(ChangeDetectorRef);
  private onChange: (value: number) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  // ---- ControlValueAccessor ----

  writeValue(value: number | null): void {
    this.currentValue = value ?? 0;
    this.cdr.markForCheck();
  }

  registerOnChange(fn: (value: number) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.isDisabled = isDisabled;
    this.cdr.markForCheck();
  }

  // ---- Event handlers ----

  onInputChange(event: CustomEvent<InputEvent> | Event): void {
    const value = extractNumberValue(event);
    this.currentValue = value;
    this.onChange(value);
    this.valueChange.emit(value);
  }

  onInputBlur(): void {
    this.onTouched();
  }
}

/**
 * Extracts the numeric value from a `modus-wc-slider` `inputChange` event.
 * The underlying `<input type="range">` always exposes its value as a string;
 * we traverse multiple paths defensively and coerce with `Number()`.
 */
function extractNumberValue(event: CustomEvent<InputEvent> | Event): number {
  if (event instanceof CustomEvent) {
    const detail = event.detail as InputEvent | null | undefined;
    if (detail && typeof detail === 'object') {
      const val = (detail as { target?: { value?: unknown } }).target?.value;
      if (val !== undefined && val !== null) {
        const num = Number(val);
        if (!isNaN(num)) return num;
      }
    }
    for (const node of event.composedPath()) {
      const val = (node as { value?: unknown }).value;
      if (typeof val === 'string') {
        const num = Number(val);
        if (!isNaN(num)) return num;
      }
    }
  }
  const targetVal = (event.target as HTMLInputElement | null)?.value;
  if (targetVal !== undefined && targetVal !== null) {
    const num = Number(targetVal);
    if (!isNaN(num)) return num;
  }
  return 0;
}
