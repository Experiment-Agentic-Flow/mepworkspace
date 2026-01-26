import { Component, input, output, signal, computed, forwardRef, effect, ViewChild, ElementRef, AfterViewInit, inject, HostBinding } from '@angular/core';
import { CommonModule, NgTemplateOutlet } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';
import { ComponentSize } from '../../interfaces/component-interfaces';

// Check if Modus 2.0 web components are registered (cached after first check)
let _isModus2Mode: boolean | null = null;
function checkModus2Mode(): boolean {
  if (_isModus2Mode === null) {
    _isModus2Mode = typeof customElements !== 'undefined' && 
      customElements.get('modus-wc-textarea') !== undefined;
  }
  return _isModus2Mode;
}

export interface TextareaFeedback {
  level: 'error' | 'info' | 'success' | 'warning';
  message?: string;
}

/**
 * Custom Modus Textarea Component
 */
@Component({
  selector: 'modus-wc-textarea',
  standalone: true,
  imports: [CommonModule, FormsModule, NgTemplateOutlet],
  templateUrl: './textarea.component.html',
  styleUrls: ['./textarea.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ModusWcTextareaComponent),
      multi: true
    }
  ]
})
export class ModusWcTextareaComponent implements ControlValueAccessor, AfterViewInit {
  private hostElementRef = inject(ElementRef);
  
  get isModus2Mode(): boolean { return checkModus2Mode(); }
  
  @HostBinding('class.modus2-mode')
  get modus2ModeClass(): boolean {
    return this.isModus2Mode;
  }
  
  value = input<string>('');
  placeholder = input<string>('');
  label = input<string>('');
  helperText = input<string>('');
  errorText = input<string>('');
  rows = input<number>(3);
  disabled = input<boolean>(false);
  readonly = input<boolean>(false);
  required = input<boolean>(false);
  maxLength = input<number | undefined>(undefined);
  
  internalValue = signal<string>('');
  // Writable signal for disabled state (can be set by ControlValueAccessor)
  internalDisabled = signal<boolean>(false);
  
  // Track last values to prevent effect loops
  private lastEmittedValue: string | null = null;
  private lastExternalValue: string | null = null;
  
  // Reference to the native textarea element
  @ViewChild('textareaElement', { static: false }) textareaElementRef?: ElementRef<HTMLTextAreaElement>;
  
  valueChange = output<CustomEvent>();
  
  private onChange = (value: string) => {};
  private onTouched = () => {};
  
  // Computed for disabled state (combines input and internal)
  isDisabled = computed(() => this.disabled() || this.internalDisabled());
  
  inputClasses = computed(() => {
    const classes: string[] = ['modus-textarea'];
    if (this.isDisabled()) classes.push('modus-textarea--disabled');
    if (this.readonly()) classes.push('modus-textarea--readonly');
    if (this.errorText()) classes.push('modus-textarea--error');
    return classes.join(' ');
  });
  
  characterCount = computed(() => this.internalValue().length);
  hasError = computed(() => !!this.errorText());
  
  // Handle ngModelChange (primary handler)
  onModelChange(value: string): void {
    this.updateValue(value);
  }
  
  // Handle input changes (fallback)
  onInput(event: Event): void {
    const target = event.target as HTMLTextAreaElement;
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
    if (this.textareaElementRef?.nativeElement) {
      this.textareaElementRef.nativeElement.value = this.internalValue();
      // Set up native input event listener as fallback
      this.textareaElementRef.nativeElement.addEventListener('input', (event: Event) => {
        this.onInput(event);
      }, { capture: true });
    }
  }
  
  onBlur(): void {
    this.onTouched();
  }
  
  // Handle focus
  onFocus(event?: FocusEvent): void {
    // Focus handler for future use if needed
  }
  
  // Handle keydown - manually update DOM value since browser isn't processing keystrokes
  onKeydown(event: KeyboardEvent): void {
    const target = event.target as HTMLTextAreaElement;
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
      } else if (event.key === 'Enter' && !event.shiftKey) {
        // Handle Enter key (new line)
        const newValue = domValue.slice(0, selectionStart) + '\n' + domValue.slice(selectionEnd);
        target.value = newValue;
        const newCursorPos = selectionStart + 1;
        target.setSelectionRange(newCursorPos, newCursorPos);
        const inputEvent = new Event('input', { bubbles: true, cancelable: true });
        target.dispatchEvent(inputEvent);
      }
    }
  }
  
  writeValue(value: string): void {
    const stringValue = value || '';
    this.internalValue.set(stringValue);
    this.lastEmittedValue = stringValue;
    this.lastExternalValue = stringValue;
    // Update DOM directly if element exists
    if (this.textareaElementRef?.nativeElement) {
      this.textareaElementRef.nativeElement.value = stringValue;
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
  
  // Forward properties to host element for Modus 2.0 web component
  private forwardToWebComponent = effect(() => {
    if (this.isModus2Mode) {
      const el = this.hostElementRef.nativeElement;
      // Forward all inputs as properties on the host element
      el.value = this.internalValue() || this.value();
      el.placeholder = this.placeholder();
      el.label = this.label();
      el.rows = this.rows();
      el.disabled = this.disabled() || this.internalDisabled();
      el.readOnly = this.readonly();
      el.required = this.required();
      if (this.maxLength()) el.maxLength = this.maxLength();
      
      // Forward feedback/error - Modus 2.0 uses 'feedback' object
      const errorText = this.errorText();
      const helperText = this.helperText();
      
      if (errorText) {
        el.feedback = { level: 'error', message: errorText };
      } else if (helperText) {
        el.feedback = { level: 'info', message: helperText };
      } else {
        el.feedback = undefined;
      }
    }
  });

  constructor() {
    // Sync value input to internal state (only when value input changes externally from parent)
    effect(() => {
      const inputValue = this.value() || '';
      if (inputValue !== this.lastExternalValue) {
        // Only update DOM if user isn't actively typing (DOM value matches internal)
        const currentDomValue = this.textareaElementRef?.nativeElement?.value || '';
        const userIsTyping = currentDomValue !== this.internalValue() && currentDomValue !== '';
        
        if (!userIsTyping) {
          this.internalValue.set(inputValue);
          this.lastEmittedValue = inputValue;
          this.lastExternalValue = inputValue;
          // Update DOM only if it's different and element exists
          if (this.textareaElementRef?.nativeElement && this.textareaElementRef.nativeElement.value !== inputValue) {
            this.textareaElementRef.nativeElement.value = inputValue;
          }
        }
      }
    });
  }
}
