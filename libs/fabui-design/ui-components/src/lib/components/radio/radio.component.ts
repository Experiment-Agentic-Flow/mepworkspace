import { Component, input, output, signal, computed, forwardRef, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

/**
 * Custom Modus Radio Component
 */
@Component({
  selector: 'modus-wc-radio',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './radio.component.html',
  styleUrls: ['./radio.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ModusWcRadioComponent),
      multi: true
    }
  ]
})
export class ModusWcRadioComponent implements ControlValueAccessor {
  checked = input<boolean>(false);
  label = input<string>('');
  name = input<string>('');
  value = input<string>('');
  disabled = input<boolean>(false);
  
  internalChecked = signal<boolean>(false);
  // Writable signal for disabled state (can be set by ControlValueAccessor)
  internalDisabled = signal<boolean>(false);
  
  // Track last external value to prevent effect reset
  private lastExternalValue: string | null = null;
  
  radioClick = output<CustomEvent>();
  
  private onChange = (value: string) => {};
  private onTouched = () => {};
  
  // Computed for disabled state (combines input and internal)
  isDisabled = computed(() => this.disabled() || this.internalDisabled());
  
  radioClasses = computed(() => {
    const classes: string[] = ['modus-radio'];
    if (this.internalChecked()) classes.push('modus-radio--checked');
    if (this.isDisabled()) classes.push('modus-radio--disabled');
    return classes.join(' ');
  });
  
  onToggle(): void {
    if (this.isDisabled()) return;
    
    const radioValue = this.value();
    this.internalChecked.set(true);
    this.lastExternalValue = radioValue; // Update to prevent effect reset
    this.onChange(radioValue);
    this.onTouched();
    
    const customEvent = new CustomEvent('radioClick', {
      bubbles: true,
      cancelable: true,
      detail: { value: radioValue }
    });
    this.radioClick.emit(customEvent);
  }
  
  writeValue(value: string): void {
    this.lastExternalValue = value || '';
    this.internalChecked.set(value === this.value());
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
    // Sync checked input to internal state (only when value input changes externally from parent)
    // Note: When used with reactive forms, checked() input is not used, so this effect won't interfere
    effect(() => {
      const inputChecked = this.checked();
      // Only update if checked input is explicitly set and different from current state
      // Skip if we're tracking a form control value (lastExternalValue is set)
      if (this.lastExternalValue === null && inputChecked !== this.internalChecked()) {
        this.internalChecked.set(inputChecked);
      }
    });
  }
}
