import { Component, input, output, signal, computed, forwardRef, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { ComponentSize } from '../../interfaces/component-interfaces';

/**
 * Custom Modus Checkbox Component
 */
@Component({
  selector: 'modus-wc-checkbox',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './checkbox.component.html',
  styleUrls: ['./checkbox.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ModusWcCheckboxComponent),
      multi: true
    }
  ]
})
export class ModusWcCheckboxComponent implements ControlValueAccessor {
  checked = input<boolean>(false);
  label = input<string>('');
  size = input<ComponentSize>('md');
  disabled = input<boolean>(false);
  indeterminate = input<boolean>(false);
  errorText = input<string>('');
  
  internalChecked = signal<boolean>(false);
  internalIndeterminate = signal<boolean>(false);
  // Writable signal for disabled state (can be set by ControlValueAccessor)
  internalDisabled = signal<boolean>(false);
  
  // Track last external value to prevent effect reset
  private lastExternalChecked: boolean | null = null;
  
  checkboxClick = output<CustomEvent>();
  
  private onChange = (value: boolean) => {};
  private onTouched = () => {};
  
  // Computed for disabled state (combines input and internal)
  isDisabled = computed(() => this.disabled() || this.internalDisabled());
  
  checkboxClasses = computed(() => {
    const classes: string[] = ['modus-checkbox'];
    classes.push(`modus-checkbox--${this.size()}`);
    if (this.internalChecked()) classes.push('modus-checkbox--checked');
    if (this.internalIndeterminate()) classes.push('modus-checkbox--indeterminate');
    if (this.isDisabled()) classes.push('modus-checkbox--disabled');
    return classes.join(' ');
  });
  
  onToggle(): void {
    if (this.isDisabled()) return;
    
    const newValue = !this.internalChecked();
    this.internalChecked.set(newValue);
    this.internalIndeterminate.set(false);
    this.lastExternalChecked = newValue; // Update to prevent effect reset
    this.onChange(newValue);
    this.onTouched();
    
    const customEvent = new CustomEvent('checkboxClick', {
      bubbles: true,
      cancelable: true,
      detail: { checked: newValue }
    });
    this.checkboxClick.emit(customEvent);
  }
  
  writeValue(value: boolean): void {
    const boolValue = !!value;
    this.lastExternalChecked = boolValue;
    this.internalChecked.set(boolValue);
  }
  
  registerOnChange(fn: (value: boolean) => void): void {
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
    effect(() => {
      const inputChecked = this.checked();
      // Only update if it's different and not from our own change
      if (inputChecked !== this.lastExternalChecked && inputChecked !== this.internalChecked()) {
        this.lastExternalChecked = inputChecked;
        this.internalChecked.set(inputChecked);
      }
    });
    
    // Sync indeterminate input
    effect(() => {
      const inputIndeterminate = this.indeterminate();
      if (inputIndeterminate !== this.internalIndeterminate()) {
        this.internalIndeterminate.set(inputIndeterminate);
      }
    });
  }
}
