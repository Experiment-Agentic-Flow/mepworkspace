import { Component, input, computed, inject, ElementRef, effect, HostBinding } from '@angular/core';
import { CommonModule } from '@angular/common';

// Check if Modus 2.0 web components are registered (cached after first check)
let _isModus2Mode: boolean | null = null;
function checkModus2Mode(): boolean {
  if (_isModus2Mode === null) {
    _isModus2Mode = typeof customElements !== 'undefined' && 
      customElements.get('modus-wc-skeleton') !== undefined;
  }
  return _isModus2Mode;
}

/**
 * Custom Modus Skeleton Component
 * Replicates Modus 2.0 skeleton functionality with pure CSS and Angular
 * 
 * When Modus 2.0 web components are registered, this component becomes a passthrough
 * and lets the web component handle rendering.
 * 
 * Usage:
 * ```html
 * <modus-wc-skeleton height="50px" width="200px" aria-label="Loading content"></modus-wc-skeleton>
 * <modus-wc-skeleton shape="circle" height="4rem" width="4rem"></modus-wc-skeleton>
 * ```
 */
@Component({
  selector: 'modus-wc-skeleton',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './skeleton.component.html',
  styleUrls: ['./skeleton.component.scss']
})
export class ModusWcSkeletonComponent {
  private elementRef = inject(ElementRef);
  
  // Flag to check if in Modus 2.0 mode
  get isModus2Mode(): boolean { return checkModus2Mode(); }
  
  // Bind class for CSS to hide Angular template when in Modus 2.0 mode
  @HostBinding('class.modus2-mode') get modus2Mode() { return this.isModus2Mode; }
  
  // Inputs matching Modus 2.0 API
  height = input<string>('var(--modus-wc-line-height-md, 1rem)');
  width = input<string>('100%');
  shape = input<'circle' | 'rectangle'>('rectangle');
  customClass = input<string>('');
  ariaLabel = input<string>('');
  
  // Forward inputs to host element for Modus 2.0 web component
  private forwardToWebComponent = effect(() => {
    if (this.isModus2Mode) {
      const el = this.elementRef.nativeElement;
      el.setAttribute('height', this.height());
      el.setAttribute('width', this.width());
      el.setAttribute('shape', this.shape());
      if (this.customClass()) {
        el.setAttribute('custom-class', this.customClass());
      }
      if (this.ariaLabel()) {
        el.setAttribute('aria-label', this.ariaLabel());
      }
    }
  });
  
  // Computed classes for styling
  skeletonClasses = computed(() => {
    const classes: string[] = ['modus-skeleton'];
    classes.push(`modus-skeleton--${this.shape()}`);
    
    if (this.customClass()) {
      classes.push(this.customClass());
    }
    
    return classes.join(' ');
  });
  
  // Computed styles for dynamic sizing
  skeletonStyles = computed(() => {
    return {
      height: this.height(),
      width: this.width()
    };
  });
}
