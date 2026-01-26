import { CommonModule } from '@angular/common';
import { Component, computed, effect, forwardRef, input, output, signal, untracked } from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { DxDateBoxModule } from 'devextreme-angular';
import { ModusWcIconComponent } from '../icon/icon.component';
import { ValueChangedEvent } from 'devextreme/ui/date_box';
import { ComponentSize } from '../../interfaces/component-interfaces';

@Component({
  selector: 'modus-wc-date',
  standalone: true,
  imports: [CommonModule, FormsModule, DxDateBoxModule, ModusWcIconComponent],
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
  // Inputs
  readonly label = input<string>('');
  readonly placeholder = input<string>('');
  readonly helperText = input<string>('');
  readonly errorText = input<string>('');
  readonly size = input<ComponentSize>('md');
  readonly disabled = input<boolean>(false);
  readonly readonly = input<boolean>(false);
  readonly required = input<boolean>(false);
  readonly min = input<Date | string | undefined>(undefined);
  readonly max = input<Date | string | undefined>(undefined);
  readonly showClearButton = input<boolean>(false);
  readonly value = input<string | Date | null>(null);

  // Internal state - use Date for DevExtreme compatibility
  readonly internalValue = signal<Date | null>(null);
  readonly internalDisabled = signal<boolean>(false);

  // Output
  readonly valueChange = output<CustomEvent>();

  // ControlValueAccessor callbacks
  private onChange = (value: string | null) => {};
  private onTouched = () => {};

  // Date display format based on locale
  readonly dateDisplayFormat: string;
  readonly datePlaceholder: string;

  constructor() {
    // Detect locale for date format
    const isUSLocale = typeof navigator !== 'undefined' && navigator.language?.startsWith('en-US');
    this.dateDisplayFormat = isUSLocale ? 'MM/dd/yyyy' : 'dd/MM/yyyy';
    this.datePlaceholder = isUSLocale ? 'MM/DD/YYYY' : 'DD/MM/YYYY';
    
    // Sync value input with internal state (only when value input changes externally)
    effect(() => {
      const valueInput = this.value();
      
      // Parse the input value
      const parsedInput = valueInput !== null && valueInput !== undefined 
        ? this.parseToDate(valueInput) 
        : null;
      
      // Get current internal value time for comparison (untracked to avoid circular updates)
      const currentInternal = untracked(() => this.internalValue());
      const currentTime = currentInternal?.getTime() ?? null;
      const inputTime = parsedInput?.getTime() ?? null;
      
      // Only update if the values are actually different
      if (currentTime !== inputTime) {
        this.internalValue.set(parsedInput);
      }
    });
  }

  // Computed properties
  readonly isDisabled = computed(() => this.disabled() || this.internalDisabled());
  readonly hasError = computed(() => !!this.errorText());

  readonly inputClasses = computed(() => {
    const classes: string[] = ['modus-styled-datebox'];
    classes.push(`modus-date-input--${this.size()}`);
    if (this.isDisabled()) classes.push('modus-date-input--disabled');
    if (this.readonly()) classes.push('modus-date-input--readonly');
    if (this.hasError()) classes.push('modus-date-input--error');
    return classes.join(' ');
  });

  readonly computedMin = computed(() => {
    const min = this.min();
    if (!min) return undefined;
    if (min instanceof Date) return min;
    if (typeof min === 'string') {
      const date = new Date(min);
      return isNaN(date.getTime()) ? undefined : date;
    }
    return undefined;
  });

  readonly computedMax = computed(() => {
    const max = this.max();
    if (!max) return undefined;
    if (max instanceof Date) return max;
    if (typeof max === 'string') {
      const date = new Date(max);
      return isNaN(date.getTime()) ? undefined : date;
    }
    return undefined;
  });

  // Event handler for DevExtreme value changes
  onValueChanged(event: ValueChangedEvent): void {
    const dateValue = event.value as Date | null;
    
    // Update internal state
    this.internalValue.set(dateValue);
    
    // Format as ISO date string for form compatibility
    const dateString = dateValue ? this.formatDateToISO(dateValue) : null;
    
    // Notify form control
    this.onChange(dateString);
    
    // Emit custom event for template binding
    const customEvent = new CustomEvent('valueChange', {
      bubbles: true,
      cancelable: true,
      detail: {
        value: dateString,
        dateValue: dateValue,
        target: { value: dateString },
      },
    });
    this.valueChange.emit(customEvent);
  }

  onBlur(): void {
    this.onTouched();
  }

  // ControlValueAccessor implementation
  writeValue(value: string | Date | null): void {
    const dateValue = this.parseToDate(value);
    // Only update if different to avoid triggering unnecessary updates
    const currentTime = this.internalValue()?.getTime() ?? null;
    const newTime = dateValue?.getTime() ?? null;
    if (currentTime !== newTime) {
      this.internalValue.set(dateValue);
    }
  }

  registerOnChange(fn: (value: string | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.internalDisabled.set(isDisabled);
  }

  // Helper: Parse input value to Date
  private parseToDate(value: string | Date | null): Date | null {
    if (!value) return null;
    if (value instanceof Date) return value;
    if (typeof value === 'string') {
      const date = new Date(value);
      return isNaN(date.getTime()) ? null : date;
    }
    return null;
  }

  // Helper: Format Date to ISO string (yyyy-mm-dd)
  private formatDateToISO(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
