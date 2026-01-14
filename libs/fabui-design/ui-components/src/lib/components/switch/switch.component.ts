import { Component, input, output, signal, computed, forwardRef, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

/**
 * Custom Modus Switch Component
 * Replicates Modus 2.0 switch/toggle functionality
 * 
 * Usage:
 * ```html
 * <modus-wc-switch 
 *   [checked]="isEnabled"
 *   (switchClick)="onToggle($event)"
 *   ariaLabel="Enable feature">
 * </modus-wc-switch>
 * ```
 */
@Component({
  selector: 'modus-wc-switch',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './switch.component.html',
  styleUrls: ['./switch.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ModusWcSwitchComponent),
      multi: true
    }
  ]
})
export class ModusWcSwitchComponent implements ControlValueAccessor {
  // Inputs matching Modus 2.0 API
  checked = input<boolean>(false);
  disabled = input<boolean>(false);
  ariaLabel = input<string>('');
  label = input<string>('');
  
  // Internal state
  internalChecked = signal<boolean>(false);
  // Writable signal for disabled state (can be set by ControlValueAccessor)
  internalDisabled = signal<boolean>(false);
  
  // Track last external value to prevent effect reset
  private lastExternalChecked: boolean | null = null;
  
  // Output matching Modus 2.0 API
  switchClick = output<CustomEvent>();
  
  // ControlValueAccessor callbacks
  private onChange = (value: boolean) => {};
  private onTouched = () => {};
  
  // Computed for disabled state (combines input and internal)
  isDisabled = computed(() => this.disabled() || this.internalDisabled());
  
  // Computed classes
  switchClasses = computed(() => {
    const classes: string[] = ['modus-switch'];
    
    if (this.internalChecked()) {
      classes.push('modus-switch--checked');
    }
    
    if (this.isDisabled()) {
      classes.push('modus-switch--disabled');
    }
    
    return classes.join(' ');
  });
  
  // Handle toggle
  onToggle(): void {
    if (this.isDisabled()) return;
    
    const newValue = !this.internalChecked();
    this.internalChecked.set(newValue);
    this.lastExternalChecked = newValue; // Update to prevent effect reset
    this.onChange(newValue);
    this.onTouched();
    
    // Emit CustomEvent matching Modus 2.0 API
    const customEvent = new CustomEvent('switchClick', {
      bubbles: true,
      cancelable: true,
      detail: { checked: newValue }
    });
    
    this.switchClick.emit(customEvent);
  }
  
  // ControlValueAccessor implementation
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
  }
}
