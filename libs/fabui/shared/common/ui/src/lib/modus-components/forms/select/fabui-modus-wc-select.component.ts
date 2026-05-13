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
import { IInputFeedbackProp, ModusSize } from '@trimble-oss/moduswebcomponents';
import { ISelectOption } from '@trimble-oss/moduswebcomponents';
import { ModusWcSelect } from '@trimble-oss/moduswebcomponents-angular';

export type { ISelectOption };

/**
 * Thin wrapper around `<modus-wc-select>` that implements `ControlValueAccessor`.
 *
 * Form value is a `string` matching the `value` of the selected option.
 *
 * Usage with reactive forms:
 * ```html
 * <fabui-modus-wc-select [formControl]="statusControl" label="Status" [options]="statusOptions" />
 * ```
 */
@Component({
  selector: 'fabui-modus-wc-select',
  standalone: true,
  imports: [ModusWcSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './fabui-modus-wc-select.component.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => FabuiModusWcSelect),
      multi: true,
    },
  ],
  template: `
    <modus-wc-select
      [bordered]="bordered()"
      [customClass]="customClass()"
      [disabled]="isDisabled"
      [feedback]="feedback()"
      [inputId]="inputId()"
      [inputTabIndex]="inputTabIndex()"
      [label]="label()"
      [name]="name()"
      [options]="options()"
      [required]="required()"
      [size]="size()"
      [value]="currentValue"
      (inputChange)="onInputChange($event)"
      (inputBlur)="onInputBlur()"
    ></modus-wc-select>
  `,
})
export class FabuiModusWcSelect implements ControlValueAccessor {
  // ---- modus-wc-select input mirrors ----
  bordered = input<boolean | undefined>(undefined);
  customClass = input<string | undefined>(undefined);
  feedback = input<IInputFeedbackProp | undefined>(undefined);
  inputId = input<string | undefined>(undefined);
  inputTabIndex = input<number | undefined>(undefined);
  label = input<string | undefined>(undefined);
  name = input<string | undefined>(undefined);
  options = input<ISelectOption[]>([]);
  required = input(false);
  size = input<ModusSize | undefined>(undefined);

  // ---- Output ----
  /** Emits the selected option value string whenever the selection changes. */
  valueChange = output<string>();

  // ---- Internal state ----
  currentValue = '';
  isDisabled = false;

  private readonly cdr = inject(ChangeDetectorRef);
  private onChange: (value: string) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  // ---- ControlValueAccessor ----

  writeValue(value: string | null): void {
    this.currentValue = value ?? '';
    this.cdr.markForCheck();
  }

  registerOnChange(fn: (value: string) => void): void {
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
    const value = extractStringValue(event);
    this.currentValue = value;
    this.onChange(value);
    this.valueChange.emit(value);
  }

  onInputBlur(): void {
    this.onTouched();
  }
}

/**
 * Extracts the string value from a `modus-wc-select` `inputChange` event.
 * The web component sets `target.value` before emitting, so `event.target.value` is reliable.
 */
function extractStringValue(event: CustomEvent<InputEvent> | Event): string {
  if (event instanceof CustomEvent) {
    const detail = event.detail as InputEvent | null | undefined;
    if (detail && typeof detail === 'object') {
      const targetValue = (detail as { target?: { value?: string } }).target?.value;
      if (typeof targetValue === 'string') {
        return targetValue;
      }
    }
    for (const node of event.composedPath()) {
      const nodeValue = (node as { value?: unknown }).value;
      if (typeof nodeValue === 'string') {
        return nodeValue;
      }
    }
  }
  const targetValue = (event.target as { value?: string } | null)?.value;
  return typeof targetValue === 'string' ? targetValue : '';
}
