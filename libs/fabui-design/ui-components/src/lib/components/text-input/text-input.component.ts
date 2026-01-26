import { Component, input, output, signal, computed, forwardRef, effect, ElementRef, ViewChild, AfterViewInit, HostBinding, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';
import { ModusWcIconComponent } from '../icon/icon.component';
import { ComponentSize } from '../../interfaces/component-interfaces';

// Check if Modus 2.0 web components are registered (cached after first check)
let _isModus2Mode: boolean | null = null;
function checkModus2Mode(): boolean {
  if (_isModus2Mode === null) {
    _isModus2Mode = typeof customElements !== 'undefined' && 
      customElements.get('modus-wc-text-input') !== undefined;
  }
  return _isModus2Mode;
}

export interface InputFeedback {
  level: 'error' | 'info' | 'success' | 'warning';
  message?: string;
}

/**
 * Custom Modus Text Input Component
 * Replicates Modus 2.0 text input functionality with ControlValueAccessor support
 * 
 * When Modus 2.0 web components are registered, this component becomes a passthrough.
 * 
 * Usage:
 * ```html
 * <modus-wc-text-input 
 *   [value]="myValue"
 *   (valueChange)="onValueChange($event)"
 *   label="Name"
 *   placeholder="Enter name"
 *   size="md">
 * </modus-wc-text-input>
 * ```
 * 
 * With Reactive Forms:
 * ```html
 * <modus-wc-text-input formControlName="name"></modus-wc-text-input>
 * ```
 */
@Component({
  selector: 'modus-wc-text-input',
  standalone: true,
  imports: [CommonModule, FormsModule, ModusWcIconComponent],
  templateUrl: './text-input.component.html',
  styleUrls: ['./text-input.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ModusWcTextInputComponent),
      multi: true
    }
  ]
})
export class ModusWcTextInputComponent implements ControlValueAccessor, AfterViewInit {
  private elementRef = inject(ElementRef);
  
  get isModus2Mode(): boolean { return checkModus2Mode(); }
  
  // Inputs matching Modus 2.0 API
  value = input<string>('');
  placeholder = input<string>('');
  label = input<string>('');
  helperText = input<string>('');
  errorText = input<string>('');
  feedback = input<InputFeedback | undefined>(undefined);
  size = input<ComponentSize>('md');
  disabled = input<boolean>(false);
  readonly = input<boolean>(false);
  required = input<boolean>(false);
  maxLength = input<number | undefined>(undefined);
  includeSearchIcon = input<boolean>(false);
  includeClear = input<boolean>(false);
  bordered = input<boolean>(true);
  
  // Internal value for two-way binding
  internalValue = signal<string>('');
  // Writable signal for disabled state (can be set by ControlValueAccessor)
  internalDisabled = signal<boolean>(false);
  // Track last value we emitted to avoid resetting user input
  private lastEmittedValue: string | null = null;
  // Track last external value to avoid syncing on internal changes
  private lastExternalValue: string | null = null;
  
  // Reference to the native input element
  @ViewChild('inputElement', { static: false }) inputElementRef?: ElementRef<HTMLInputElement>;
  
  @HostBinding('class.modus2-mode')
  get modus2ModeClass(): boolean {
    return this.isModus2Mode;
  }
  
  // Forward inputs to host element for Modus 2.0 web component
  private forwardToWebComponent = effect(() => {
    if (this.isModus2Mode) {
      const el = this.elementRef.nativeElement;
      // Forward all inputs as properties on the host element
      el.value = this.internalValue() || this.value();
      el.placeholder = this.placeholder();
      el.label = this.label();
      el.size = this.size();
      el.disabled = this.disabled() || this.internalDisabled();
      el.readOnly = this.readonly(); // Note: Modus 2.0 uses 'readOnly' (camelCase)
      el.required = this.required();
      if (this.maxLength()) el.maxLength = this.maxLength();
      if (this.includeSearchIcon()) el.includeSearch = true;
      if (this.includeClear()) el.includeClear = true;
      el.bordered = this.bordered();
      
      // Forward feedback/error - Modus 2.0 uses 'feedback' object
      const feedbackInput = this.feedback();
      const errorText = this.errorText();
      const helperText = this.helperText();
      
      if (feedbackInput) {
        // Use provided feedback object
        el.feedback = feedbackInput;
      } else if (errorText) {
        // Convert errorText to feedback object
        el.feedback = { level: 'error', message: errorText };
      } else if (helperText) {
        // Convert helperText to info feedback
        el.feedback = { level: 'info', message: helperText };
      } else {
        el.feedback = undefined;
      }
    }
  });
  
  // Output matching Modus 2.0 API
  valueChange = output<CustomEvent>();
  
  // ControlValueAccessor callbacks
  private onChange = (value: string) => {};
  private onTouched = () => {};
  
  // Computed for disabled state (combines input and internal)
  isDisabled = computed(() => this.disabled() || this.internalDisabled());
  
  // Computed classes for styling
  inputClasses = computed(() => {
    const classes: string[] = ['modus-text-input'];
    classes.push(`modus-text-input--${this.size()}`);
    
    if (this.isDisabled()) {
      classes.push('modus-text-input--disabled');
    }
    
    if (this.readonly()) {
      classes.push('modus-text-input--readonly');
    }
    
    if (this.errorText()) {
      classes.push('modus-text-input--error');
    }
    
    if (this.includeSearchIcon()) {
      classes.push('modus-text-input--with-icon');
    }
    
    if (!this.bordered()) {
      classes.push('modus-text-input--borderless');
    }
    
    return classes.join(' ');
  });
  
  // Computed for showing error state (from errorText or feedback)
  hasError = computed(() => {
    const errorText = this.errorText();
    const feedback = this.feedback();
    return !!errorText || (feedback?.level === 'error' && !!feedback.message);
  });
  
  // Computed feedback message (from errorText or feedback object)
  feedbackMessage = computed(() => {
    const errorText = this.errorText();
    if (errorText) return errorText;
    const feedback = this.feedback();
    return feedback?.message || '';
  });
  
  // Computed feedback level
  feedbackLevel = computed(() => {
    const errorText = this.errorText();
    if (errorText) return 'error';
    const feedback = this.feedback();
    return feedback?.level || null;
  });
  
  // Handle clear button click
  onClear(): void {
    if (this.isDisabled() || this.readonly()) return;
    this.updateValue('');
    // Focus the input after clearing
    if (this.inputElementRef?.nativeElement) {
      this.inputElementRef.nativeElement.focus();
    }
  }
  
  // Handle ngModelChange (primary handler)
  onModelChange(value: string): void {
    this.updateValue(value);
  }
  
  // Handle input changes (fallback)
  onInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    const value = target.value || '';
    this.updateValue(value);
  }
  
  // Helper method to update value and prevent effect reset
  private updateValue(value: string): void {
    this.internalValue.set(value);
    this.lastEmittedValue = value;
    this.lastExternalValue = value; // Update this so effect doesn't reset
    
    // Call ControlValueAccessor callback
    this.onChange(value);
    
    // Emit CustomEvent matching Modus 2.0 API
    const customEvent = new CustomEvent('valueChange', {
      bubbles: true,
      cancelable: true,
      detail: { value, target: { value } }
    });
    
    this.valueChange.emit(customEvent);
  }
  
  ngAfterViewInit(): void {
    // Set initial value from signal
    if (this.inputElementRef?.nativeElement) {
      this.inputElementRef.nativeElement.value = this.internalValue();
      // Set up native input event listener as fallback
      this.inputElementRef.nativeElement.addEventListener('input', (event: Event) => {
        this.onInput(event);
      }, { capture: true });
    }
  }
  
  // Handle blur
  onBlur(): void {
    this.onTouched();
  }
  
  // Handle focus
  onFocus(event?: FocusEvent): void {
    // Focus handler for future use if needed
  }
  
  // Handle keydown - manually update DOM value since browser isn't processing keystrokes
  onKeydown(event: KeyboardEvent): void {
    const target = event.target as HTMLInputElement;
    if (!target) return;
    
    const domValue = target.value || '';
    const isReadonly = target.readOnly || false;
    const isDisabled = target.disabled || false;
    const defaultPrevented = event.defaultPrevented;
    const isComposing = (event as any).isComposing || false;
    
    // Manually handle printable characters if browser isn't processing them
    if (!defaultPrevented && !isReadonly && !isDisabled && !isComposing) {
      const selectionStart = target.selectionStart || 0;
      const selectionEnd = target.selectionEnd || 0;
      
      if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
        // Printable character - manually update DOM value
        const newValue = domValue.slice(0, selectionStart) + event.key + domValue.slice(selectionEnd);
        target.value = newValue;
        // Update cursor position
        const newCursorPos = selectionStart + 1;
        target.setSelectionRange(newCursorPos, newCursorPos);
        // Trigger input event manually
        const inputEvent = new Event('input', { bubbles: true, cancelable: true });
        target.dispatchEvent(inputEvent);
      } else if (event.key === 'Backspace') {
        // Handle backspace
        if (selectionStart === selectionEnd && selectionStart > 0) {
          const newValue = domValue.slice(0, selectionStart - 1) + domValue.slice(selectionStart);
          target.value = newValue;
          target.setSelectionRange(selectionStart - 1, selectionStart - 1);
          const inputEvent = new Event('input', { bubbles: true, cancelable: true });
          target.dispatchEvent(inputEvent);
        } else if (selectionStart !== selectionEnd) {
          const newValue = domValue.slice(0, selectionStart) + domValue.slice(selectionEnd);
          target.value = newValue;
          target.setSelectionRange(selectionStart, selectionStart);
          const inputEvent = new Event('input', { bubbles: true, cancelable: true });
          target.dispatchEvent(inputEvent);
        }
      } else if (event.key === 'Delete') {
        // Handle delete
        if (selectionStart === selectionEnd && selectionStart < domValue.length) {
          const newValue = domValue.slice(0, selectionStart) + domValue.slice(selectionStart + 1);
          target.value = newValue;
          target.setSelectionRange(selectionStart, selectionStart);
          const inputEvent = new Event('input', { bubbles: true, cancelable: true });
          target.dispatchEvent(inputEvent);
        } else if (selectionStart !== selectionEnd) {
          const newValue = domValue.slice(0, selectionStart) + domValue.slice(selectionEnd);
          target.value = newValue;
          target.setSelectionRange(selectionStart, selectionStart);
          const inputEvent = new Event('input', { bubbles: true, cancelable: true });
          target.dispatchEvent(inputEvent);
        }
      }
    }
  }
  
  // ControlValueAccessor implementation
  writeValue(value: string): void {
    const stringValue = value || '';
    this.internalValue.set(stringValue);
    this.lastEmittedValue = stringValue;
    this.lastExternalValue = stringValue;
    // Update DOM directly if element exists
    if (this.inputElementRef?.nativeElement) {
      this.inputElementRef.nativeElement.value = stringValue;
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
    // Sync value input to internal state (only when value input changes externally from parent)
    effect(() => {
      const inputValue = this.value() || '';
      if (inputValue !== this.lastExternalValue) {
        // Only update DOM if user isn't actively typing (DOM value matches internal)
        const currentDomValue = this.inputElementRef?.nativeElement?.value || '';
        const userIsTyping = currentDomValue !== this.internalValue() && currentDomValue !== '';
        
        if (!userIsTyping) {
          this.internalValue.set(inputValue);
          this.lastEmittedValue = inputValue;
          this.lastExternalValue = inputValue;
          // Update DOM only if it's different and element exists
          if (this.inputElementRef?.nativeElement && this.inputElementRef.nativeElement.value !== inputValue) {
            this.inputElementRef.nativeElement.value = inputValue;
          }
        }
      }
    });
  }
}
