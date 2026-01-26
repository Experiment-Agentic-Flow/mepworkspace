import { Component, input, output, signal, computed, forwardRef, effect, inject, ElementRef, OnInit, OnDestroy, HostBinding } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

// Check if Modus 2.0 web components are registered (cached after first check)
let _isModus2Mode: boolean | null = null;
function checkModus2Mode(): boolean {
  if (_isModus2Mode === null) {
    _isModus2Mode = typeof customElements !== 'undefined' && 
      customElements.get('modus-wc-switch') !== undefined;
  }
  return _isModus2Mode;
}

/**
 * Custom Modus Switch Component
 * Replicates Modus 2.0 switch/toggle functionality
 * 
 * When Modus 2.0 web components are registered, this component becomes a passthrough.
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
export class ModusWcSwitchComponent implements ControlValueAccessor, OnInit, OnDestroy {
  private elementRef = inject(ElementRef);
  
  get isModus2Mode(): boolean { return checkModus2Mode(); }
  
  // Bind class for CSS to hide Angular template when in Modus 2.0 mode
  @HostBinding('class.modus2-mode') get modus2Mode() { return this.isModus2Mode; }
  
  // Inputs matching Modus 2.0 API
  checked = input<boolean>(false);
  disabled = input<boolean>(false);
  ariaLabel = input<string>('');
  label = input<string>('');
  
  // Internal state
  internalChecked = signal<boolean>(false);
  // Writable signal for disabled state (can be set by ControlValueAccessor)
  internalDisabled = signal<boolean>(false);
  
  // Forward inputs to host element for Modus 2.0 web component
  private forwardToWebComponent = effect(() => {
    if (this.isModus2Mode) {
      const el = this.elementRef.nativeElement;
      // Modus 2.0 uses 'value' not 'checked'
      el.value = this.internalChecked() || this.checked();
      el.disabled = this.disabled() || this.internalDisabled();
      if (this.ariaLabel()) el.setAttribute('aria-label', this.ariaLabel());
      if (this.label()) el.label = this.label();
    }
  });
  
  // Event listener for Modus 2.0 web component (uses 'inputChange' event)
  private webComponentEventHandler = (event: Event) => {
    const target = event.target as any;
    // Modus 2.0 switch uses 'value' property - try both value and checked
    const rawValue = target?.value ?? target?.checked;
    // Convert to boolean - handle string 'true'/'false' and boolean
    const checked = rawValue === true || rawValue === 'true' || rawValue === 'on';
    
    // Update internal state
    this.internalChecked.set(checked);
    this.lastExternalChecked = checked;
    this.onChange(checked);
    this.onTouched();
    
    // Forward to Angular output (create switchClick event for compatibility)
    const customEvent = new CustomEvent('switchClick', {
      bubbles: true,
      cancelable: true,
      detail: { checked }
    });
    this.switchClick.emit(customEvent);
  };
  
  // Track last external value to prevent effect reset
  private lastExternalChecked: boolean | null = null;
  
  // Output matching Modus 2.0 API
  switchClick = output<CustomEvent>();
  
  ngOnInit(): void {
    // Listen for Modus 2.0 web component events (uses 'inputChange' event)
    if (this.isModus2Mode) {
      this.elementRef.nativeElement.addEventListener('inputChange', this.webComponentEventHandler);
    }
  }
  
  ngOnDestroy(): void {
    // Clean up event listener
    if (this.isModus2Mode) {
      this.elementRef.nativeElement.removeEventListener('inputChange', this.webComponentEventHandler);
    }
  }
  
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
