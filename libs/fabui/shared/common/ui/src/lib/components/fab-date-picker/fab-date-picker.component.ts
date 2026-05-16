import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  forwardRef,
  inject,
  input,
  output,
} from '@angular/core';
import { ControlValueAccessor, FormControl, NG_VALUE_ACCESSOR } from '@angular/forms';

import { ModusWcDate } from '@trimble-oss/moduswebcomponents-angular';

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'fab-date-picker',
  standalone: true,
  imports: [ModusWcDate],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => FabDatePickerComponent),
      multi: true,
    },
  ],
  template: `
    <modus-wc-date
      [label]="label()"
      [name]="name()"
      [inputId]="inputId()"
      [value]="displayValue"
      [format]="resolvedFormat()"
      [min]="toPickerValue(minDate())"
      [max]="toPickerValue(maxDate())"
      [required]="required()"
      [disabled]="disabled"
      [readOnly]="readOnly()"
      (inputChange)="onInputChange($event)"
      (inputBlur)="onInputBlur()"
    ></modus-wc-date>
  `,
})
export class FabDatePickerComponent implements ControlValueAccessor {
  label = input<string>('');
  name = input<string>('');
  inputId = input<string>('');
  format = input<string | null>(null);
  minDate = input<Date | null>(null);
  maxDate = input<Date | null>(null);
  required = input(false);
  readOnly = input(false);

  // Additional reactive-forms hook requested by FAB-243.
  formControl = input<FormControl<Date | null> | null>(null);

  // Date-only output API.
  valueChange = output<Date | null>();

  displayValue = '';
  disabled = false;
  private hasInvalidTypedInput = false;
  private readonly changeDetectorRef = inject(ChangeDetectorRef);

  private onChange: (value: Date | null) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  writeValue(value: Date | null): void {
    this.displayValue = toPickerValue(value, this.resolvedFormat());
    this.hasInvalidTypedInput = false;
    this.changeDetectorRef.markForCheck();
  }

  registerOnChange(fn: (value: Date | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  onInputChange(event: CustomEvent<InputEvent> | Event): void {
    const rawValue = extractModusDateValue(event);
    const parsedDate = parsePickerInputToDate(rawValue, 'yyyy-mm-dd'); // onInputChange always receives ISO format from modus date component
    if (rawValue.trim() && !parsedDate) {
      this.hasInvalidTypedInput = true;
      return;
    }

    this.hasInvalidTypedInput = false;
    this.commitDateValue(parsedDate);
  }

  onInputBlur(): void {
    if (this.hasInvalidTypedInput) {
      this.commitDateValue(null);
      this.hasInvalidTypedInput = false;
    }

    this.onTouched();
    this.formControl()?.markAsTouched();
  }

  private commitDateValue(value: Date | null): void {
    this.displayValue = toPickerValue(value, this.resolvedFormat());

    this.onChange(value);
    this.valueChange.emit(value);

    const control = this.formControl();
    if (control) {
      control.setValue(value, { emitEvent: false });
      control.markAsDirty();
    }
  }

  toPickerValue(date: Date | null): string | undefined {
    const value = toPickerValue(date, this.resolvedFormat());
    return value || undefined;
  }

  resolvedFormat(): string {
    const inputFormat = this.format();
    if (inputFormat) {
      return inputFormat;
    }

    const locale: string = (navigator.language || 'en-us').toLowerCase();
    return locale.startsWith('en-us') ? 'mm-dd-yyyy' : 'dd-mm-yyyy';
  }
}

function parsePickerInputToDate(rawInput: string, format: string | null): Date | null {
  const rawValue = rawInput.trim();
  if (!rawValue) {
    return null;
  }

  const normalizedFormat = (format ?? '').toLowerCase();
  if (normalizedFormat === 'yyyy-mm-dd' || normalizedFormat === 'yyyy/mm/dd') {
    const match = /^(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})$/.exec(rawValue);
    if (!match) {
      return null;
    }

    return createDate(Number(match[1]), Number(match[2]), Number(match[3]));
  }

  if (normalizedFormat === 'mm/dd/yyyy' || normalizedFormat === 'mm-dd-yyyy') {
    const match = /^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/.exec(rawValue);
    if (!match) {
      return null;
    }

    return createDate(Number(match[3]), Number(match[1]), Number(match[2]));
  }

  if (normalizedFormat === 'dd/mm/yyyy' || normalizedFormat === 'dd-mm-yyyy') {
    const match = /^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/.exec(rawValue);
    if (!match) {
      return null;
    }

    return createDate(Number(match[3]), Number(match[2]), Number(match[1]));
  }

  if (normalizedFormat === 'mmm dd, yyyy') {
    const parsed = new Date(rawValue);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  if (normalizedFormat) {
    return null;
  }

  const parsed = new Date(rawValue);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function extractModusDateValue(event: CustomEvent<InputEvent> | Event): string {
  if (event instanceof CustomEvent) {
    const detail = event.detail as InputEvent | string | null | undefined;

    if (typeof detail === 'string') {
      return detail;
    }

    if (detail && typeof detail === 'object') {
      const detailTargetValue = (detail as { target?: { value?: string } }).target?.value;
      if (typeof detailTargetValue === 'string') {
        return detailTargetValue;
      }

      const detailCurrentTargetValue = (detail as { currentTarget?: { value?: string } }).currentTarget?.value;
      if (typeof detailCurrentTargetValue === 'string') {
        return detailCurrentTargetValue;
      }

      const detailComposedPath = (detail as Event).composedPath?.();
      if (Array.isArray(detailComposedPath)) {
        for (const node of detailComposedPath) {
          const nodeValue = (node as { value?: unknown }).value;
          if (typeof nodeValue === 'string') {
            return nodeValue;
          }
        }
      }
    }

    const path = event.composedPath();
    for (const node of path) {
      const nodeValue = (node as { value?: unknown }).value;
      if (typeof nodeValue === 'string') {
        return nodeValue;
      }
    }
  }

  const path = event.composedPath();
  for (const node of path) {
    const nodeValue = (node as { value?: unknown }).value;
    if (typeof nodeValue === 'string') {
      return nodeValue;
    }
  }

  const eventTargetValue = (event.target as { value?: string } | null)?.value;
  if (typeof eventTargetValue === 'string') {
    return eventTargetValue;
  }

  const eventCurrentTargetValue = (event.currentTarget as { value?: string } | null)?.value;
  if (typeof eventCurrentTargetValue === 'string') {
    return eventCurrentTargetValue;
  }

  return '';
}

function toPickerValue(date: Date | null, format: string | null = null): string {
  if (!date) {
    return '';
  }

  const iso = toIsoDate(date);
  if (!format) {
    return iso;
  }

  const [year, month, day] = iso.split('-');
  return format.toLowerCase().replace('yyyy', year).replace('mm', month).replace('dd', day);
}

function createDate(year: number, month: number, day: number): Date | null {
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  const candidate = new Date(year, month - 1, day);
  if (candidate.getFullYear() !== year || candidate.getMonth() !== month - 1 || candidate.getDate() !== day) {
    return null;
  }

  return candidate;
}

function toIsoDate(date: Date): string {
  const year = date.getFullYear().toString().padStart(4, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function fromIsoDate(value: string): Date | null {
  const [year, month, day] = value.split('-').map(Number);
  if (!year || !month || !day) {
    return null;
  }

  return createDate(year, month, day);
}
