import { Component, input, computed, inject, ElementRef, effect, HostBinding } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonColor, ComponentSize } from '../../interfaces/component-interfaces';

// Check if Modus 2.0 web components are registered (cached after first check)
let _isModus2Mode: boolean | null = null;
function checkModus2Mode(): boolean {
  if (_isModus2Mode === null) {
    _isModus2Mode = typeof customElements !== 'undefined' && 
      customElements.get('modus-wc-spinner') !== undefined;
  }
  return _isModus2Mode;
}

/**
 * Custom Modus Loader Component
 * Replicates Modus 2.0 loader functionality with pure CSS and Angular
 * 
 * When Modus 2.0 web components are registered, this component becomes a passthrough
 * and lets the web component handle rendering.
 * 
 * Usage:
 * ```html
 * <modus-wc-loader color="primary" size="md"></modus-wc-loader>
 * ```
 */
@Component({
  selector: 'modus-wc-loader',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './loader.component.html',
  styleUrls: ['./loader.component.scss']
})
export class ModusWcLoaderComponent {
  private elementRef = inject(ElementRef);
  
  // Flag to check if in Modus 2.0 mode
  get isModus2Mode(): boolean { return checkModus2Mode(); }
  
  // Bind class for CSS to hide Angular template when in Modus 2.0 mode
  @HostBinding('class.modus2-mode') get modus2Mode() { return this.isModus2Mode; }
  
  // Inputs matching Modus 2.0 API
  color = input<ButtonColor>('primary');
  size = input<ComponentSize | 'small' | 'medium' | 'large'>('md');
  
  // Forward inputs to host element for Modus 2.0 web component
  private forwardToWebComponent = effect(() => {
    if (this.isModus2Mode) {
      const el = this.elementRef.nativeElement;
      el.setAttribute('color', this.color());
      el.setAttribute('size', this.normalizedSize());
    }
  });
  
  // Computed size (normalize 'small'/'medium'/'large' to 'sm'/'md'/'lg')
  normalizedSize = computed(() => {
    const sizeValue = this.size();
    if (sizeValue === 'small') return 'sm';
    if (sizeValue === 'medium') return 'md';
    if (sizeValue === 'large') return 'lg';
    return sizeValue;
  });
  
  // Computed classes for styling
  loaderClasses = computed(() => {
    const classes: string[] = ['modus-loader'];
    classes.push(`modus-loader--${this.color()}`);
    classes.push(`modus-loader--${this.normalizedSize()}`);
    return classes.join(' ');
  });
}
