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
import { ModusWcTimeInput } from '@trimble-oss/moduswebcomponents-angular';
import { FabuiModusWcLabel } from '../label/fabui-modus-wc-label.component';
import { FabuiModusWcFeedback } from '../feedback/fabui-modus-wc-feedback.component';

/**
 * Thin wrapper around `<modus-wc-time-input>` that implements `ControlValueAccessor`.
 *
 * Form value is always a string in 24-hour format (`HH:mm` or `HH:mm:ss`) or
 * empty string when blank — exactly what the underlying web component emits.
 *
 * Usage with reactive forms:
 * ```html
 * <fabui-modus-wc-time [formControl]="startTimeControl" label="Start time" />
 * ```
 */
@Component({
  selector: 'fabui-modus-wc-time',
  standalone: true,
  imports: [ModusWcTimeInput, FabuiModusWcLabel, FabuiModusWcFeedback],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './fabui-modus-wc-time.component.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => FabuiModusWcTime),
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
    <modus-wc-time-input
      [autoComplete]="autoComplete()"
      [bordered]="bordered()"
      [customClass]="customClass()"
      [datalistId]="datalistId()"
      [datalistOptions]="datalistOptions()"
      [disabled]="isDisabled"
      [feedback]="feedback()"
      [inputId]="inputId()"
      [inputTabIndex]="inputTabIndex()"
      [label]="label()"
      [max]="max()"
      [min]="min()"
      [name]="name()"
      [readOnly]="readOnly()"
      [required]="required()"
      [showSeconds]="showSeconds()"
      [size]="size()"
      [step]="step()"
      [value]="currentValue"
      (inputChange)="onInputChange($event)"
      (inputBlur)="onInputBlur()"
    ></modus-wc-time-input>
    @if (customFeedback()) {
      <fabui-modus-wc-feedback
        [level]="customFeedback()!.level"
        [message]="customFeedback()!.message"
        [size]="size()"
      />
    }
  `,
})
export class FabuiModusWcTime implements ControlValueAccessor {
  // ---- modus-wc-time-input input mirrors ----
  autoComplete = input<'on' | 'off' | undefined>(undefined);
  bordered = input<boolean | undefined>(undefined);
  customClass = input<string | undefined>(undefined);
  datalistId = input<string | undefined>(undefined);
  datalistOptions = input<string[]>([]);
  feedback = input<IInputFeedbackProp | undefined>(undefined);
  inputId = input<string | undefined>(undefined);
  inputTabIndex = input<number | undefined>(undefined);
  label = input<string | undefined>(undefined);
  max = input<string | undefined>(undefined);
  min = input<string | undefined>(undefined);
  name = input<string | undefined>(undefined);
  readOnly = input(false);
  required = input(false);
  showSeconds = input<boolean | undefined>(undefined);
  size = input<ModusSize | undefined>(undefined);
  step = input<number | undefined>(undefined);

  // ---- Angular wrapper label/feedback (uses FabuiModusWcLabel / FabuiModusWcFeedback) ----
  /** Renders a `<fabui-modus-wc-label>` above the time input. */
  customLabel = input<string | undefined>(undefined);
  /** Renders a `<fabui-modus-wc-feedback>` below the time input. */
  customFeedback = input<IInputFeedbackProp | undefined>(undefined);

  // ---- Output ----
  /** Emits the time string (`HH:mm` or `HH:mm:ss`) whenever it changes. */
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

  onInputChange(event: CustomEvent<Event> | Event): void {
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
 * Extracts the time string from a `modus-wc-time-input` `inputChange` event.
 * The web component emits the raw `Event`; `event.target.value` contains the time string.
 */
function extractStringValue(event: CustomEvent<Event> | Event): string {
  if (event instanceof CustomEvent) {
    const detail = event.detail as Event | null | undefined;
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
