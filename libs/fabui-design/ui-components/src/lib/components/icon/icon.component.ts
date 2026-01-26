import { Component, input, computed, effect, ElementRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

// Check if Modus 2.0 web components are registered (cached after first check)
let _isModus2Mode: boolean | null = null;
function checkModus2Mode(): boolean {
  if (_isModus2Mode === null) {
    _isModus2Mode = typeof customElements !== 'undefined' && 
      customElements.get('modus-wc-icon') !== undefined;
  }
  return _isModus2Mode;
}

/**
 * Custom Modus Icon Component
 * Replicates Modus 2.0 icon functionality
 * 
 * Usage:
 * ```html
 * <modus-wc-icon name="home" size="md"></modus-wc-icon>
 * <modus-wc-icon name="check_circle" size="xs" [decorative]="true"></modus-wc-icon>
 * ```
 */
@Component({
  selector: 'modus-wc-icon',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './icon.component.html',
  styleUrls: ['./icon.component.scss']
})
export class ModusWcIconComponent {
  private elementRef = inject(ElementRef);
  
  get isModus2Mode(): boolean { return checkModus2Mode(); }
  
  // Inputs matching Modus 2.0 API
  name = input.required<string>();
  size = input<IconSize | string>('md');
  decorative = input<boolean>(true);
  
  // Forward inputs to web component when in Modus 2.0 mode
  private forwardToWebComponent = effect(() => {
    if (this.isModus2Mode) {
      const el = this.elementRef.nativeElement;
      el.setAttribute('name', this.name());
      el.setAttribute('size', this.size());
      // Set decorative as a property (boolean) for Stencil compatibility
      // Also set as attribute for fallback
      if (this.decorative()) {
        el.setAttribute('decorative', '');
        (el as any).decorative = true;
      } else {
        el.removeAttribute('decorative');
        (el as any).decorative = false;
      }
    }
  });
  
  // Computed size class
  sizeClass = computed(() => {
    const sizeValue = this.size();
    if (typeof sizeValue === 'string' && ['xs', 'sm', 'md', 'lg', 'xl'].includes(sizeValue)) {
      return `modus-icon--${sizeValue}`;
    }
    return '';
  });
  
  // Computed inline style for custom sizes
  sizeStyle = computed(() => {
    const sizeValue = this.size();
    if (typeof sizeValue === 'string' && !['xs', 'sm', 'md', 'lg', 'xl'].includes(sizeValue)) {
      // Assume it's a pixel value like "12" or "12px"
      const pixelValue = sizeValue.includes('px') ? sizeValue : `${sizeValue}px`;
      return { 'font-size': pixelValue };
    }
    return {};
  });
}
