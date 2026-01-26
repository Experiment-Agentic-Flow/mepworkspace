import { Component, input, effect, inject, ElementRef, HostBinding } from '@angular/core';
import { CommonModule } from '@angular/common';

export type BadgeColor = 'primary' | 'secondary' | 'tertiary' | 'success' | 'warning' | 'danger' | 'high-contrast';
export type BadgeSize = 'sm' | 'md' | 'lg';
export type BadgeVariant = 'filled' | 'text' | 'outlined' | 'counter';

// Check if Modus 2.0 web components are registered (cached after first check)
let _isModus2Mode: boolean | null = null;
function checkModus2Mode(): boolean {
  if (_isModus2Mode === null) {
    _isModus2Mode = typeof customElements !== 'undefined' && 
      customElements.get('modus-wc-badge') !== undefined;
  }
  return _isModus2Mode;
}

/**
 * Custom Modus Badge Component
 * Replicates Modus 2.0 badge functionality with additional outlined variant
 * 
 * When Modus 2.0 web components are registered, this component becomes a passthrough.
 * 
 * Usage:
 * ```html
 * <modus-wc-badge color="primary" size="md">Badge Text</modus-wc-badge>
 * <modus-wc-badge color="secondary" size="sm" variant="counter">5</modus-wc-badge>
 * <modus-wc-badge color="primary" variant="outlined">Outlined</modus-wc-badge>
 * ```
 */
@Component({
  selector: 'modus-wc-badge',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './badge.component.html',
  styleUrls: ['./badge.component.scss']
})
export class ModusWcBadgeComponent {
  private elementRef = inject(ElementRef);
  
  get isModus2Mode(): boolean { return checkModus2Mode(); }
  
  // Add class to host when in Modus 2.0 mode for CSS targeting
  @HostBinding('class.modus2-mode') get modus2ModeClass() {
    return this.isModus2Mode;
  }
  
  // Inputs matching Modus 2.0 API
  color = input<BadgeColor>('primary');
  size = input<BadgeSize>('md');
  variant = input<BadgeVariant>('filled');
  
  // Forward inputs to host element for Modus 2.0 web component
  private forwardToWebComponent = effect(() => {
    if (this.isModus2Mode) {
      const el = this.elementRef.nativeElement;
      el.setAttribute('color', this.color());
      el.setAttribute('size', this.size());
      // Map 'outlined' to 'text' for Modus 2.0 (outlined is Modusy-specific)
      const variant = this.variant();
      el.setAttribute('variant', variant === 'outlined' ? 'text' : variant);
    }
  });
}
