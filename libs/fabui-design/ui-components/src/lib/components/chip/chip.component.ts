import { Component, input, output, computed, HostBinding, inject, ElementRef, effect, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcIconComponent } from '../icon/icon.component';
import { ComponentSize } from '../../interfaces/component-interfaces';

export type ChipVariant = 'filled' | 'outlined';
export type ChipShape = 'circle' | 'rounded';

// Check if Modus 2.0 web components are registered (cached after first check)
let _isModus2Mode: boolean | null = null;
function checkModus2Mode(): boolean {
  if (_isModus2Mode === null) {
    _isModus2Mode = typeof customElements !== 'undefined' && 
      customElements.get('modus-wc-chip') !== undefined;
  }
  return _isModus2Mode;
}

/**
 * Custom Modus Chip Component
 * Replicates Modus 2.0 chip functionality with pure CSS and Angular
 * 
 * Usage:
 * ```html
 * <modus-wc-chip
 *   label="John Doe"
 *   [showRemove]="true"
 *   size="sm"
 *   variant="filled"
 *   shape="circle"
 *   [active]="true"
 *   (chipClose)="onRemove()">
 *   <modus-wc-icon name="person" size="xs"></modus-wc-icon>
 * </modus-wc-chip>
 * ```
 */
@Component({
  selector: 'modus-wc-chip',
  standalone: true,
  imports: [CommonModule, ModusWcIconComponent],
  templateUrl: './chip.component.html',
  styleUrls: ['./chip.component.scss']
})
export class ModusWcChipComponent implements OnInit, OnDestroy {
  private elementRef = inject(ElementRef);
  
  get isModus2Mode(): boolean { return checkModus2Mode(); }
  
  // Bind class for CSS to hide Angular template when in Modus 2.0 mode
  @HostBinding('class.modus2-mode') get modus2Mode() { return this.isModus2Mode; }
  
  // Inputs matching Modus 2.0 API
  label = input<string>('');
  value = input<string>(''); // Alternative to label (Modus 2.0 supports both)
  showRemove = input<boolean>(false); // Maps from 'show-remove' attribute
  size = input<ComponentSize>('md');
  variant = input<ChipVariant>('filled');
  shape = input<ChipShape>('rounded'); // Note: Modus 2.0 doesn't have shape, used only in Modusy
  active = input<boolean>(false);
  disabled = input<boolean>(false);
  hasError = input<boolean>(false);
  customClass = input<string>('');
  
  // Outputs matching Modus 2.0 API
  chipClose = output<CustomEvent>();
  chipClick = output<CustomEvent>();
  
  // Forward inputs to host element for Modus 2.0 web component
  private forwardToWebComponent = effect(() => {
    if (this.isModus2Mode) {
      const el = this.elementRef.nativeElement;
      
      // Set label
      el.setAttribute('label', this.label());
      
      // Set size
      el.setAttribute('size', this.size());
      
      // Map variant: Modusy uses 'outlined', Modus 2.0 uses 'outline'
      const variantValue = this.variant();
      const mappedVariant = variantValue === 'outlined' ? 'outline' : variantValue;
      el.setAttribute('variant', mappedVariant);
      
      // Set show-remove
      if (this.showRemove()) {
        el.setAttribute('show-remove', '');
      } else {
        el.removeAttribute('show-remove');
      }
      
      // Set active
      if (this.active()) {
        el.setAttribute('active', '');
      } else {
        el.removeAttribute('active');
      }
      
      // Set disabled
      if (this.disabled()) {
        el.setAttribute('disabled', '');
      } else {
        el.removeAttribute('disabled');
      }
      
      // Set has-error
      if (this.hasError()) {
        el.setAttribute('has-error', '');
      } else {
        el.removeAttribute('has-error');
      }
      
      // Set custom-class
      if (this.customClass()) {
        el.setAttribute('custom-class', this.customClass());
      }
    }
  });
  
  // Event listeners for Modus 2.0 web component
  private chipRemoveHandler = (event: Event) => {
    const customEvent = event as CustomEvent;
    this.chipClose.emit(customEvent);
  };
  
  private chipClickHandler = (event: Event) => {
    const customEvent = event as CustomEvent;
    this.chipClick.emit(customEvent);
  };
  
  ngOnInit(): void {
    if (this.isModus2Mode) {
      this.elementRef.nativeElement.addEventListener('chipRemove', this.chipRemoveHandler);
      this.elementRef.nativeElement.addEventListener('chipClick', this.chipClickHandler);
    }
  }
  
  ngOnDestroy(): void {
    if (this.isModus2Mode) {
      this.elementRef.nativeElement.removeEventListener('chipRemove', this.chipRemoveHandler);
      this.elementRef.nativeElement.removeEventListener('chipClick', this.chipClickHandler);
    }
  }
  
  // Computed display text (use value if provided, otherwise label)
  displayText = computed(() => {
    return this.value() || this.label();
  });
  
  // Computed classes for styling
  chipClasses = computed(() => {
    const classes: string[] = ['modus-chip'];
    classes.push(`modus-chip--${this.variant()}`);
    classes.push(`modus-chip--${this.shape()}`);
    classes.push(`modus-chip--${this.size()}`);
    
    if (this.active()) {
      classes.push('modus-chip--active');
    }
    
    if (this.disabled()) {
      classes.push('modus-chip--disabled');
    }
    
    if (this.hasError()) {
      classes.push('modus-chip--error');
    }
    
    if (this.customClass()) {
      classes.push(this.customClass());
    }
    
    return classes.join(' ');
  });
  
  // Handle remove button click
  onRemoveClick(event: MouseEvent): void {
    event.stopPropagation();
    
    // Emit CustomEvent matching Modus 2.0 API
    const customEvent = new CustomEvent('chipClose', {
      bubbles: true,
      cancelable: true,
      detail: {}
    });
    
    this.chipClose.emit(customEvent);
  }
}
