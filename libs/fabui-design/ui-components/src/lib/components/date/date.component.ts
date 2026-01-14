import { CommonModule } from '@angular/common';
import { Component, computed, effect, forwardRef, input, output, signal } from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { ModusWcDateFormatPipe } from '@hcworkspace/fabui-design/shared/util';
import { ComponentSize } from '../../interfaces/component-interfaces';

type DateFormat =
  | 'dd-mm-yyyy'
  | 'dd/mm/yyyy'
  | 'mm-dd-yyyy'
  | 'mm/dd/yyyy'
  | 'yyyy-mm-dd'
  | 'yyyy/mm/dd';

@Component({
  selector: 'modus-wc-date',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './date.component.html',
  styleUrls: ['./date.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ModusWcDateComponent),
      multi: true,
    },
  ],
})
export class ModusWcDateComponent implements ControlValueAccessor {
  value = input<string | Date | null>('');
  label = input<string>('');
  placeholder = input<string>('');
  helperText = input<string>('');
  errorText = input<string>('');
  size = input<ComponentSize>('md');
  disabled = input<boolean>(false);
  readonly = input<boolean>(false);
  required = input<boolean>(false);
  min = input<string | undefined>(undefined);
  max = input<string | undefined>(undefined);
  format = input<DateFormat>('yyyy-mm-dd');

  internalValue = signal<string>('');
  internalDisabled = signal<boolean>(false);
  private lastEmittedValue: string | null = null;
  private readonly dateFormatPipe = new ModusWcDateFormatPipe();

  valueChange = output<CustomEvent>();

  private onChange = (value: string) => {};
  private onTouched = () => {};

  isDisabled = computed(() => this.disabled() || this.internalDisabled());

  inputClasses = computed(() => {
    const classes: string[] = ['modus-date-input', 'modus-wc-date-input'];
    classes.push(`modus-date-input--${this.size()}`);
    if (this.isDisabled()) classes.push('modus-date-input--disabled');
    if (this.readonly()) classes.push('modus-date-input--readonly');
    if (this.errorText()) classes.push('modus-date-input--error');
    return classes.join(' ');
  });

  hasError = computed(() => !!this.errorText());

  onInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    const value = target.value ?? '';
    this.internalValue.set(value);
    this.lastEmittedValue = value;
    this.onChange(value);

    const customEvent = new CustomEvent('valueChange', {
      bubbles: true,
      cancelable: true,
      detail: { value, target: { value } },
    });

    this.valueChange.emit(customEvent);
  }

  onBlur(): void {
    this.onTouched();
  }

  writeValue(value: string | Date | null): void {
    const displayValue = this.toDisplayValue(value);
    if (displayValue !== this.lastEmittedValue) {
      this.internalValue.set(displayValue);
      this.lastEmittedValue = displayValue;
    }
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.internalDisabled.set(isDisabled);
  }

  constructor() {
    effect(() => {
      const inputValue = this.value();
      const displayValue = this.toDisplayValue(inputValue);
      const currentValue = this.internalValue();
      if (displayValue !== currentValue && displayValue !== this.lastEmittedValue) {
        this.internalValue.set(displayValue);
        this.lastEmittedValue = displayValue;
      }
    });
  }

  private toDisplayValue(value: string | Date | null): string {
    if (!value) {
      return '';
    }

    const formatted = this.dateFormatPipe.transform(value, this.format(), 'datepicker');
    if (formatted) {
      return formatted;
    }

    return typeof value === 'string' ? value : '';
  }
}
