import { Component, input, output, signal, computed, forwardRef, effect, inject, ElementRef, OnInit, OnDestroy, HostBinding } from '@angular/core';
import { CommonModule, NgTemplateOutlet } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { ModusWcIconComponent } from '../icon/icon.component';
import { ComponentSize } from '../../interfaces/component-interfaces';

// Check if Modus 2.0 web components are registered (cached after first check)
let _isModus2Mode: boolean | null = null;
function checkModus2Mode(): boolean {
  if (_isModus2Mode === null) {
    _isModus2Mode = typeof customElements !== 'undefined' && 
      customElements.get('modus-wc-checkbox') !== undefined;
  }
  return _isModus2Mode;
}

/**
 * Custom Modus Checkbox Component
 */
@Component({
  selector: 'modus-wc-checkbox',
  standalone: true,
  imports: [CommonModule, NgTemplateOutlet, ModusWcIconComponent],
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
export class ModusWcCheckboxComponent implements ControlValueAccessor, OnInit, OnDestroy {
  private elementRef = inject(ElementRef);
  
  get isModus2Mode(): boolean { return checkModus2Mode(); }
  
  @HostBinding('class.modus2-mode')
  get modus2ModeClass(): boolean {
    return this.isModus2Mode;
  }
  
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
  
  // Forward properties to host element for Modus 2.0 web component
  private forwardToWebComponent = effect(() => {
    if (this.isModus2Mode) {
      const el = this.elementRef.nativeElement;
      
      // Modus 2.0 uses 'value' for checked state (not 'checked')
      el.value = this.internalChecked();
      
      if (this.label()) {
        el.setAttribute('label', this.label());
      }
      
      if (this.size()) {
        el.setAttribute('size', this.size());
      }
      
      if (this.isDisabled()) {
        el.setAttribute('disabled', '');
      } else {
        el.removeAttribute('disabled');
      }
      
      if (this.internalIndeterminate()) {
        el.setAttribute('indeterminate', '');
      } else {
        el.removeAttribute('indeterminate');
      }
    }
  });
  
  // Event listener for Modus 2.0 web component (uses 'inputChange' event)
  private webComponentEventHandler = (event: Event) => {
    const target = event.target as any;
    // Modus 2.0 checkbox uses 'value' property for checked state
    const checked = !!target?.value;
    
    // Update internal state
    this.internalChecked.set(checked);
    this.internalIndeterminate.set(false);
    this.lastExternalChecked = checked;
    this.onChange(checked);
    this.onTouched();
    
    // Forward to Angular output (create checkboxClick event for compatibility)
    const customEvent = new CustomEvent('checkboxClick', {
      bubbles: true,
      cancelable: true,
      detail: { checked }
    });
    this.checkboxClick.emit(customEvent);
  };
  
  ngOnInit(): void {
    if (this.isModus2Mode) {
      // Listen for native web component events
      this.elementRef.nativeElement.addEventListener('inputChange', this.webComponentEventHandler);
    }
  }
  
  ngOnDestroy(): void {
    if (this.isModus2Mode) {
      this.elementRef.nativeElement.removeEventListener('inputChange', this.webComponentEventHandler);
    }
  }
}
