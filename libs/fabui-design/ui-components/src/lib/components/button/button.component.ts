import { Component, input, output, signal, computed, inject, ElementRef, effect, HostBinding } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonColor, ButtonVariant, ComponentSize } from '../../interfaces/component-interfaces';

// Check if Modus 2.0 web components are registered (cached after first check)
let _isModus2Mode: boolean | null = null;
function checkModus2Mode(): boolean {
  if (_isModus2Mode === null) {
    _isModus2Mode = typeof customElements !== 'undefined' && 
      customElements.get('modus-wc-button') !== undefined;
  }
  return _isModus2Mode;
}

/**
 * Custom Modus Button Component
 * Replicates Modus 2.0 button functionality with pure CSS and Angular
 * 
 * When Modus 2.0 web components are registered, this component becomes a passthrough
 * and lets the web component handle rendering.
 * 
 * Usage:
 * ```html
 * <modus-wc-button color="primary" variant="fill" size="md" (buttonClick)="onClick()">
 *   Click Me
 * </modus-wc-button>
 * ```
 */
@Component({
  selector: 'modus-wc-button',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './button.component.html',
  styleUrls: ['./button.component.scss']
})
export class ModusWcButtonComponent {
  private elementRef = inject(ElementRef);
  
  // Flag to check if in Modus 2.0 mode (for template) - checked at runtime
  get isModus2Mode(): boolean {
    return checkModus2Mode();
  }
  
  // Add class to host when in Modus 2.0 mode for CSS targeting
  @HostBinding('class.modus2-mode') get modus2ModeClass() {
    return this.isModus2Mode;
  }
  
  // Inputs matching Modus 2.0 API
  color = input<ButtonColor>('primary');
  variant = input<ButtonVariant | 'icon'>('fill'); // Support 'icon' variant, 'filled' maps to 'fill'
  size = input<ComponentSize | 'xs'>('md'); // Support xs for extra small
  shape = input<'rectangle' | 'square' | 'circle'>('rectangle');
  disabled = input<boolean>(false);
  fullWidth = input<boolean>(false);
  pressed = input<boolean>(false);
  ariaLabel = input<string>('');
  iconOnly = input<boolean>(false);
  buttonStyle = input<string>(''); // Support custom button-style attribute (e.g., 'borderless')
  indicator = input<boolean>(false); // Show a green dot indicator (e.g., for active filters)
  
  // Output matching Modus 2.0 API
  buttonClick = output<CustomEvent>();
  
  // Forward inputs to host element for Modus 2.0 web component
  private forwardToWebComponent = effect(() => {
    if (this.isModus2Mode) {
      const el = this.elementRef.nativeElement;
      // Map 'fill' to 'filled' for Modus 2.0
      const variant = this.variant();
      const isIconVariant = variant === 'icon';
      const mappedVariant = variant === 'fill' ? 'filled' : (isIconVariant ? 'borderless' : variant);
      
      // For icon-only buttons, use square shape if not explicitly set to circle
      const shape = this.shape();
      const mappedShape = isIconVariant && shape === 'rectangle' ? 'square' : shape;
      
      // Set as both attributes and properties for Stencil compatibility
      el.setAttribute('color', this.color());
      el.setAttribute('variant', mappedVariant);
      el.setAttribute('size', this.size());
      el.setAttribute('shape', mappedShape);
      
      if (this.disabled()) {
        el.setAttribute('disabled', '');
      } else {
        el.removeAttribute('disabled');
      }
      
      if (this.pressed()) {
        el.setAttribute('pressed', '');
      } else {
        el.removeAttribute('pressed');
      }
      
      if (this.fullWidth()) {
        el.setAttribute('full-width', '');
      } else {
        el.removeAttribute('full-width');
      }
      
      if (this.ariaLabel()) {
        el.setAttribute('aria-label', this.ariaLabel());
      }
    }
  });
  
  // Computed classes for styling
  buttonClasses = computed(() => {
    const classes: string[] = ['modus-button'];
    
    const variant = this.variant();
    
    // Handle icon variant
    if (variant === 'icon') {
      classes.push('modus-button--icon');
      classes.push(`modus-button--${this.color()}`);
    } else {
      // Map 'filled' to 'fill' for Modus 2.0 compatibility
      const mappedVariant = variant === 'filled' ? 'fill' : variant;
      classes.push(`modus-button--${mappedVariant}`);
      classes.push(`modus-button--${this.color()}`);
    }
    
    classes.push(`modus-button--${this.size()}`);
    classes.push(`modus-button--${this.shape()}`);
    
    if (this.disabled()) {
      classes.push('modus-button--disabled');
    }
    
    if (this.fullWidth()) {
      classes.push('modus-button--full-width');
    }
    
    if (this.pressed()) {
      classes.push('modus-button--pressed');
    }
    
    if (this.iconOnly() || this.variant() === 'icon') {
      classes.push('modus-button--icon-only');
    }
    
    // Add button-style class if provided
    if (this.buttonStyle()) {
      classes.push(`modus-button--${this.buttonStyle()}`);
    }
    
    // Add indicator class if indicator is enabled
    if (this.indicator()) {
      classes.push('modus-button--has-indicator');
    }
    
    return classes.join(' ');
  });
  
  // Handle click event
  onClick(event: MouseEvent): void {
    if (this.disabled()) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    
    // Emit CustomEvent matching Modus 2.0 API
    const customEvent = new CustomEvent('buttonClick', {
      bubbles: true,
      cancelable: true,
      detail: {}
    });
    
    this.buttonClick.emit(customEvent);
  }
  
  // Handle keyboard events for accessibility
  onKeyDown(event: KeyboardEvent): void {
    if (this.disabled()) {
      return;
    }
    
    // Enter or Space triggers click
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.onClick(event as any);
    }
  }
  
  // Note: In Modus 2.0 mode, Angular's (buttonClick) binding automatically catches
  // the native CustomEvent from the web component. We don't need a manual event listener.
}
