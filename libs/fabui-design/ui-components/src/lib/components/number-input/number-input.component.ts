import { Component, input, output, signal, computed, forwardRef, effect, ViewChild, ElementRef, inject, OnInit, OnDestroy, HostBinding } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';
import { ModusWcIconComponent } from '../icon/icon.component';
import { ComponentSize } from '../../interfaces/component-interfaces';

// Check if Modus 2.0 web components are registered (cached after first check)
let _isModus2Mode: boolean | null = null;
function checkModus2Mode(): boolean {
  if (_isModus2Mode === null) {
    _isModus2Mode = typeof customElements !== 'undefined' && 
      customElements.get('modus-wc-number-input') !== undefined;
  }
  return _isModus2Mode;
}

/**
 * Custom Modus Number Input Component
 * 
 * When Modus 2.0 web components are registered, this component becomes a passthrough
 * and lets the web component handle rendering.
 */
@Component({
  selector: 'modus-wc-number-input',
  standalone: true,
  imports: [CommonModule, FormsModule, ModusWcIconComponent],
  templateUrl: './number-input.component.html',
  styleUrls: ['./number-input.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ModusWcNumberInputComponent),
      multi: true
    }
  ]
})
export class ModusWcNumberInputComponent implements ControlValueAccessor, OnInit, OnDestroy {
  private hostElementRef = inject(ElementRef);
  
  // Flag to check if in Modus 2.0 mode
  get isModus2Mode(): boolean { return checkModus2Mode(); }
  
  // Bind class for CSS to hide Angular template when in Modus 2.0 mode
  @HostBinding('class.modus2-mode') get modus2Mode() { return this.isModus2Mode; }
  
  value = input<number | null>(null);
  min = input<number | undefined>(undefined);
  max = input<number | undefined>(undefined);
  step = input<number>(1);
  label = input<string>('');
  helperText = input<string>('');
  errorText = input<string>('');
  size = input<ComponentSize>('md');
  disabled = input<boolean>(false);
  readonly = input<boolean>(false);
  
  internalValue = signal<number | null>(null);
  // Raw input value (string) - allows intermediate invalid values while typing
  private rawInputValue = signal<string>('');
  // Reference to the native input element
  @ViewChild('inputElement', { static: false }) inputElementRef?: ElementRef<HTMLInputElement>;
  // Writable signal for disabled state (can be set by ControlValueAccessor)
  internalDisabled = signal<boolean>(false);
  
  valueChange = output<CustomEvent>();
  
  private onChange = (value: number | null) => {};
  private onTouched = () => {};
  
  // Forward inputs to host element for Modus 2.0 web component
  private forwardToWebComponent = effect(() => {
    if (this.isModus2Mode) {
      const el = this.hostElementRef.nativeElement;
      if (this.internalValue() !== null) {
        el.setAttribute('value', this.internalValue()!.toString());
      } else {
        el.removeAttribute('value');
      }
      if (this.min() !== undefined) {
        el.setAttribute('min', this.min()!.toString());
      }
      if (this.max() !== undefined) {
        el.setAttribute('max', this.max()!.toString());
      }
      el.setAttribute('step', this.step().toString());
      el.setAttribute('label', this.label());
      if (this.helperText()) {
        el.setAttribute('helper-text', this.helperText());
      }
      if (this.errorText()) {
        el.setAttribute('error-text', this.errorText());
      }
      el.setAttribute('size', this.size());
      if (this.isDisabled()) {
        el.setAttribute('disabled', '');
      } else {
        el.removeAttribute('disabled');
      }
      if (this.readonly()) {
        el.setAttribute('readonly', '');
      } else {
        el.removeAttribute('readonly');
      }
    }
  });
  
  // Event listener for Modus 2.0 web component
  private webComponentEventHandler = (event: Event) => {
    const customEvent = event as CustomEvent;
    const newValue = customEvent.detail?.value ?? null;
    const parsedValue = newValue !== null ? parseFloat(newValue) : null;
    
    this.internalValue.set(parsedValue);
    this.onChange(parsedValue);
    this.onTouched();
    
    // Forward to Angular output
    const outputEvent = new CustomEvent('valueChange', {
      bubbles: true,
      cancelable: true,
      detail: { value: parsedValue }
    });
    this.valueChange.emit(outputEvent);
  };
  
  ngOnInit(): void {
    if (this.isModus2Mode) {
      this.hostElementRef.nativeElement.addEventListener('valueChange', this.webComponentEventHandler);
    }
  }
  
  ngOnDestroy(): void {
    if (this.isModus2Mode) {
      this.hostElementRef.nativeElement.removeEventListener('valueChange', this.webComponentEventHandler);
    }
  }
  
  // Computed for disabled state (combines input and internal)
  isDisabled = computed(() => this.disabled() || this.internalDisabled());
  
  inputClasses = computed(() => {
    const classes: string[] = ['modus-number-input'];
    classes.push(`modus-number-input--${this.size()}`);
    if (this.isDisabled()) classes.push('modus-number-input--disabled');
    if (this.readonly()) classes.push('modus-number-input--readonly');
    if (this.errorText()) classes.push('modus-number-input--error');
    return classes.join(' ');
  });
  
  hasError = computed(() => !!this.errorText());
  
  onInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    const inputValue = target.value;
    
    // Store raw input value (allows typing intermediate values like "1234" when max is 100)
    this.rawInputValue.set(inputValue);
    
    // Parse the value but don't clamp yet - allow intermediate invalid values
    const parsedValue = inputValue === '' ? null : parseFloat(inputValue);
    
    if (parsedValue !== null && !isNaN(parsedValue)) {
      // Update internal value without clamping (user can type invalid values temporarily)
      this.internalValue.set(parsedValue);
      this.onChange(parsedValue);
      
      const customEvent = new CustomEvent('valueChange', {
        bubbles: true,
        cancelable: true,
        detail: { value: parsedValue }
      });
      this.valueChange.emit(customEvent);
    } else {
      // Empty or invalid input
      this.internalValue.set(null);
      this.onChange(null);
      
      const customEvent = new CustomEvent('valueChange', {
        bubbles: true,
        cancelable: true,
        detail: { value: null }
      });
      this.valueChange.emit(customEvent);
    }
  }
  
  onBlur(): void {
    // On blur, clamp the value to min/max if needed
    const currentValue = this.internalValue();
    if (currentValue !== null) {
      let clampedValue = currentValue;
      if (this.min() !== undefined && clampedValue < this.min()!) {
        clampedValue = this.min()!;
      }
      if (this.max() !== undefined && clampedValue > this.max()!) {
        clampedValue = this.max()!;
      }
      
      // Only update if value changed
      if (clampedValue !== currentValue) {
        this.internalValue.set(clampedValue);
        this.rawInputValue.set(clampedValue.toString());
        this.onChange(clampedValue);
        
        const customEvent = new CustomEvent('valueChange', {
          bubbles: true,
          cancelable: true,
          detail: { value: clampedValue }
        });
        this.valueChange.emit(customEvent);
        
        // Update the DOM input value to reflect clamped value
        if (this.inputElementRef?.nativeElement) {
          this.inputElementRef.nativeElement.value = clampedValue.toString();
        }
      }
    }
    
    this.onTouched();
  }
  
  increment(): void {
    if (this.isDisabled() || this.readonly()) return;
    const current = this.internalValue() ?? 0;
    const newValue = current + this.step();
    const clampedValue = this.max() !== undefined ? Math.min(newValue, this.max()!) : newValue;
    this.internalValue.set(clampedValue);
    this.onChange(clampedValue);
    
    const customEvent = new CustomEvent('valueChange', {
      bubbles: true,
      cancelable: true,
      detail: { value: clampedValue }
    });
    this.valueChange.emit(customEvent);
  }
  
  decrement(): void {
    if (this.isDisabled() || this.readonly()) return;
    const current = this.internalValue() ?? 0;
    const newValue = current - this.step();
    const clampedValue = this.min() !== undefined ? Math.max(newValue, this.min()!) : newValue;
    this.internalValue.set(clampedValue);
    this.onChange(clampedValue);
    
    const customEvent = new CustomEvent('valueChange', {
      bubbles: true,
      cancelable: true,
      detail: { value: clampedValue }
    });
    this.valueChange.emit(customEvent);
  }
  
  writeValue(value: number | null): void {
    this.internalValue.set(value ?? null);
  }
  
  registerOnChange(fn: (value: number | null) => void): void {
    this.onChange = fn;
  }
  
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  
  setDisabledState(isDisabled: boolean): void {
    this.internalDisabled.set(isDisabled);
  }
  
  constructor() {
    // Sync value input to internal state
    effect(() => {
      const inputValue = this.value();
      if (inputValue !== this.internalValue()) {
        this.internalValue.set(inputValue ?? null);
      }
    });
  }
}
