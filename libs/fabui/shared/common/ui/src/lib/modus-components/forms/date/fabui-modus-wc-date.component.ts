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
import { dateStringToUTC } from '@hcworkspace/fabui/shared/common/util';
import { IInputFeedbackProp, ModusSize, WeekStartDay } from '@trimble-oss/moduswebcomponents';
import { ModusWcDate } from '@trimble-oss/moduswebcomponents-angular';
import { FabuiModusWcFeedback } from '../feedback/fabui-modus-wc-feedback.component';
import { FabuiModusWcLabel } from '../label/fabui-modus-wc-label.component';

type ModusDateFormat =
  | 'yyyy-mm-dd'
  | 'dd-mm-yyyy'
  | 'mm-dd-yyyy'
  | 'yyyy/mm/dd'
  | 'dd/mm/yyyy'
  | 'mm/dd/yyyy'
  | 'MMM DD, YYYY';

/**
 * Thin wrapper around `<modus-wc-date>` that implements `ControlValueAccessor`.
 *
 * Form value is an ISO 8601 UTC datetime string (`YYYY-MM-DDTHH:mm:ss.sssZ`) or an empty
 * string when the field is blank or contains an incomplete date. The underlying web component
 * emits local date strings (`YYYY-MM-DD`), which this wrapper converts to UTC midnight to
 * account for timezone offsets.
 *
 * Usage with reactive forms:
 * ```html
 * <fab-modus-date [formControl]="dateControl" label="Start date" />
 * ```
 */
@Component({
  selector: 'fabui-modus-wc-date',
  standalone: true,
  imports: [ModusWcDate, FabuiModusWcLabel, FabuiModusWcFeedback],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './fabui-modus-wc-date.component.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => FabuiModusWcDate),
      multi: true,
    },
  ],
  template: `
    @if (customLabel()) {
      <fabui-modus-wc-label [labelText]="customLabel()" [forId]="inputId()" [required]="required()" [size]="size()" />
    }
    <modus-wc-date
      [bordered]="bordered()"
      [customClass]="customClass()"
      [disabled]="isDisabled"
      [feedback]="feedback()"
      [format]="resolvedFormat()"
      [inputId]="inputId()"
      [inputTabIndex]="inputTabIndex()"
      [label]="label()"
      [max]="max()"
      [min]="min()"
      [name]="name()"
      [readOnly]="readOnly()"
      [required]="required()"
      [showWeekNumbers]="showWeekNumbers()"
      [size]="size()"
      [value]="currentValue"
      [weekStartDay]="weekStartDay()"
      (inputChange)="onInputChange($event)"
      (inputBlur)="onInputBlur($event)"
      (keydown)="onInputKeydown($event)"
    ></modus-wc-date>
    @if (customFeedback()) {
      <fabui-modus-wc-feedback
        [level]="customFeedback()!.level"
        [message]="customFeedback()!.message"
        [size]="size()"
      />
    }
  `,
})
export class FabuiModusWcDate implements ControlValueAccessor {
  // ---- modus-wc-date input mirrors ----
  bordered = input<boolean | undefined>(undefined);
  customClass = input<string | undefined>(undefined);
  feedback = input<IInputFeedbackProp | undefined>(undefined);
  format = input<ModusDateFormat | undefined>(undefined);
  inputId = input<string | undefined>(undefined);
  inputTabIndex = input<number | undefined>(undefined);
  label = input<string | undefined>(undefined);
  max = input<string | undefined>(undefined);
  min = input<string | undefined>(undefined);
  name = input<string | undefined>(undefined);
  readOnly = input(false);
  required = input(false);
  showWeekNumbers = input<boolean | undefined>(undefined);
  size = input<ModusSize | undefined>(undefined);
  weekStartDay = input<WeekStartDay | undefined>(undefined);

  // ---- Angular wrapper label/feedback (uses FabuiModusWcLabel / FabuiModusWcFeedback) ----
  /** Renders a `<fabui-modus-wc-label>` above the date input. */
  customLabel = input<string | undefined>(undefined);
  /** Renders a `<fabui-modus-wc-feedback>` below the date input. */
  customFeedback = input<IInputFeedbackProp | undefined>(undefined);

  // ---- Output ----
  /** Emits the ISO 8601 date string (or empty string) whenever the value changes. */
  valueChange = output<string>();

  // ---- Internal state ----
  currentValue = '';
  isDisabled = false;
  private pendingValue: string | null = null;
  private pendingInputType: string | null = null;
  private hasPendingInput = false;

  private readonly cdr = inject(ChangeDetectorRef);
  private onChange: (value: string) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  // ---- ControlValueAccessor ----

  writeValue(value: string | null): void {
    this.currentValue = value ?? '';
    this.pendingValue = null;
    this.pendingInputType = null;
    this.hasPendingInput = false;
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
    const value = extractIsoValue(event);
    this.pendingValue = value;
    this.pendingInputType = extractInputType(event);
    this.hasPendingInput = true;
  }

  onInputBlur(_event?: FocusEvent | Event): void {
    if (this.hasPendingInput) {
      const pendingValue = this.pendingValue;
      const shouldCommitEmpty = pendingValue === '' && isExplicitClear(this.pendingInputType);

      if (pendingValue !== null && (pendingValue !== '' || shouldCommitEmpty)) {
        this.commitValue(pendingValue);
      }

      this.pendingValue = null;
      this.pendingInputType = null;
      this.hasPendingInput = false;
    }

    this.onTouched();
  }

  onInputKeydown(event: KeyboardEvent): void {
    // Commit the pending value when Enter is pressed, treating it like a blur
    if (event.key === 'Enter') {
      event.preventDefault();
      this.onInputBlur(event);
    }
  }

  private commitValue(value: string): void {
    // Convert local date string (YYYY-MM-DD) to UTC datetime string
    // This ensures timezone-aware storage on the backend
    const utcValue = value ? dateStringToUTC(value) : '';
    this.currentValue = utcValue || value; // Fall back to original for display if conversion fails
    this.onChange(utcValue || value);
    this.valueChange.emit(utcValue || value);
    this.cdr.markForCheck();
  }

  resolvedFormat(): ModusDateFormat {
    const configuredFormat = this.format();
    if (configuredFormat !== undefined) {
      return configuredFormat;
    }

    const browserLanguage = typeof navigator !== 'undefined' ? navigator.language : undefined;
    return browserLanguage === 'en-US' ? 'mm/dd/yyyy' : 'dd/mm/yyyy';
  }
}

/**
 * Extracts the ISO 8601 date string from a `modus-wc-date` `inputChange` event.
 * The web component guarantees `target.value` is always ISO 8601 or empty string,
 * but we traverse multiple paths defensively.
 */
function extractIsoValue(event: CustomEvent<InputEvent> | Event): string {
  if (event instanceof CustomEvent) {
    const detail = event.detail as InputEvent | string | null | undefined;

    if (typeof detail === 'string') {
      return detail;
    }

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
  if (typeof targetValue === 'string') {
    return targetValue;
  }

  return '';
}

function extractInputType(event: CustomEvent<InputEvent> | Event): string | null {
  if (!(event instanceof CustomEvent)) {
    return null;
  }

  const detail = event.detail as InputEvent | null | undefined;
  if (!detail || typeof detail !== 'object') {
    return null;
  }

  const inputType = (detail as { inputType?: unknown }).inputType;
  return typeof inputType === 'string' ? inputType : null;
}

function isExplicitClear(inputType: string | null): boolean {
  return typeof inputType === 'string' && inputType.startsWith('delete');
}
