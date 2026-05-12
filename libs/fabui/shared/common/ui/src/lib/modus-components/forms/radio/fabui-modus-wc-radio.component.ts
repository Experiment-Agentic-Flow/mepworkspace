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
import { ModusWcRadio } from '@trimble-oss/moduswebcomponents-angular';

/**
 * Thin wrapper around `<modus-wc-radio>` that implements `ControlValueAccessor`.
 *
 * Form value is a `boolean` reflecting the checked state of this individual radio button.
 * For a radio group where multiple buttons share a selection, use `name` to group them
 * and manage the selected value at the form-group level.
 *
 * Usage with reactive forms:
 * ```html
 * <fabui-modus-wc-radio [formControl]="selectedControl" label="Option A" name="group" />
 * ```
 */
@Component({
  selector: 'fabui-modus-wc-radio',
  standalone: true,
  imports: [ModusWcRadio],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './fabui-modus-wc-radio.component.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => FabuiModusWcRadio),
      multi: true,
    },
  ],
  template: `
    <modus-wc-radio
      [customClass]="customClass()"
      [disabled]="isDisabled"
      [inputId]="inputId()"
      [inputTabIndex]="inputTabIndex()"
      [label]="label()"
      [name]="name()"
      [required]="required()"
      [size]="size()"
      [value]="currentValue"
      (inputChange)="onInputChange($event)"
      (inputBlur)="onInputBlur()"
    ></modus-wc-radio>
  `,
})
export class FabuiModusWcRadio implements ControlValueAccessor {
  // ---- modus-wc-radio input mirrors ----
  customClass = input<string | undefined>(undefined);
  inputId = input<string | undefined>(undefined);
  inputTabIndex = input<number | undefined>(undefined);
  label = input<string | undefined>(undefined);
  name = input<string | undefined>(undefined);
  required = input(false);
  size = input<ModusSize | undefined>(undefined);

  // ---- Output ----
  /** Emits the boolean checked state whenever the value changes. */
  valueChange = output<boolean>();

  // ---- Internal state ----
  currentValue = false;
  isDisabled = false;

  private readonly cdr = inject(ChangeDetectorRef);
  private onChange: (value: boolean) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  // ---- ControlValueAccessor ----

  writeValue(value: boolean | null): void {
    this.currentValue = value ?? false;
    this.cdr.markForCheck();
  }

  registerOnChange(fn: (value: boolean) => void): void {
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
    const value = extractCheckedValue(event);
    this.currentValue = value;
    this.onChange(value);
    this.valueChange.emit(value);
  }

  onInputBlur(): void {
    this.onTouched();
  }
}

/**
 * Extracts the boolean `checked` state from a `modus-wc-radio` `inputChange` event.
 * The web component emits the raw `InputEvent`; we traverse multiple paths defensively.
 */
function extractCheckedValue(event: CustomEvent<InputEvent> | Event): boolean {
  if (event instanceof CustomEvent) {
    const detail = event.detail as InputEvent | null | undefined;
    if (detail && typeof detail === 'object') {
      const checked = (detail as { target?: { checked?: unknown } }).target?.checked;
      if (typeof checked === 'boolean') {
        return checked;
      }
    }
    for (const node of event.composedPath()) {
      const checked = (node as { checked?: unknown }).checked;
      if (typeof checked === 'boolean') {
        return checked;
      }
    }
  }
  return (event.target as HTMLInputElement | null)?.checked ?? false;
}
