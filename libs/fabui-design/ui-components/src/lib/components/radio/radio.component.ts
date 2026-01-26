import { Component, input, output, signal, computed, forwardRef, effect, inject, ElementRef, OnInit, OnDestroy, HostBinding } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

// Check if Modus 2.0 web components are registered (cached after first check)
let _isModus2Mode: boolean | null = null;
function checkModus2Mode(): boolean {
  if (_isModus2Mode === null) {
    _isModus2Mode = typeof customElements !== 'undefined' && 
      customElements.get('modus-wc-radio') !== undefined;
  }
  return _isModus2Mode;
}

/**
 * Custom Modus Radio Component
 * 
 * When Modus 2.0 web components are registered, this component becomes a passthrough
 * and lets the web component handle rendering.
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
export class ModusWcRadioComponent implements ControlValueAccessor, OnInit, OnDestroy {
  private elementRef = inject(ElementRef);
  
  // Flag to check if in Modus 2.0 mode
  get isModus2Mode(): boolean { return checkModus2Mode(); }
  
  // Bind class for CSS to hide Angular template when in Modus 2.0 mode
  @HostBinding('class.modus2-mode') get modus2Mode() { return this.isModus2Mode; }
  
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
  
  // Forward inputs to host element for Modus 2.0 web component
  private forwardToWebComponent = effect(() => {
    if (this.isModus2Mode) {
      const el = this.elementRef.nativeElement;
      if (this.internalChecked() || this.checked()) {
        el.setAttribute('checked', '');
      } else {
        el.removeAttribute('checked');
      }
      el.setAttribute('label', this.label());
      el.setAttribute('name', this.name());
      el.setAttribute('value', this.value());
      if (this.isDisabled()) {
        el.setAttribute('disabled', '');
      } else {
        el.removeAttribute('disabled');
      }
    }
  });
  
  // Event listener for Modus 2.0 web component
  private webComponentEventHandler = (event: Event) => {
    const customEvent = event as CustomEvent;
    const radioValue = customEvent.detail?.value ?? this.value();
    
    this.internalChecked.set(true);
    this.lastExternalValue = radioValue;
    this.onChange(radioValue);
    this.onTouched();
    
    // Forward to Angular output
    const outputEvent = new CustomEvent('radioClick', {
      bubbles: true,
      cancelable: true,
      detail: { value: radioValue }
    });
    this.radioClick.emit(outputEvent);
  };
  
  ngOnInit(): void {
    if (this.isModus2Mode) {
      this.elementRef.nativeElement.addEventListener('inputChange', this.webComponentEventHandler);
    }
  }
  
  ngOnDestroy(): void {
    if (this.isModus2Mode) {
      this.elementRef.nativeElement.removeEventListener('inputChange', this.webComponentEventHandler);
    }
  }
  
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
