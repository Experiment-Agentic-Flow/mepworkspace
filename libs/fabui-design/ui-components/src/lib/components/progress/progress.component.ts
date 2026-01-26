import { Component, input, computed, inject, ElementRef, effect, HostBinding } from '@angular/core';
import { CommonModule } from '@angular/common';

export type ProgressColor = 'primary' | 'secondary' | 'tertiary' | 'success' | 'warning' | 'danger';
export type ProgressSize = 'default' | 'small';

// Check if Modus 2.0 web components are registered (cached after first check)
let _isModus2Mode: boolean | null = null;
function checkModus2Mode(): boolean {
  if (_isModus2Mode === null) {
    _isModus2Mode = typeof customElements !== 'undefined' && 
      customElements.get('modus-wc-progress') !== undefined;
  }
  return _isModus2Mode;
}

/**
 * Custom Modus Progress Component
 * Replicates Modus 2.0 progress bar functionality
 * 
 * When Modus 2.0 web components are registered, this component becomes a passthrough
 * and lets the web component handle rendering.
 * 
 * Usage:
 * ```html
 * <modus-wc-progress [value]="75" [maxValue]="100" color="primary"></modus-wc-progress>
 * <modus-wc-progress [value]="50" [indeterminate]="true"></modus-wc-progress>
 * ```
 */
@Component({
  selector: 'modus-wc-progress',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './progress.component.html',
  styleUrls: ['./progress.component.scss']
})
export class ModusWcProgressComponent {
  private elementRef = inject(ElementRef);
  
  // Flag to check if in Modus 2.0 mode
  get isModus2Mode(): boolean { return checkModus2Mode(); }
  
  // Add class to host when in Modus 2.0 mode for CSS targeting
  @HostBinding('class.modus2-mode') get modus2ModeClass() {
    return this.isModus2Mode;
  }
  
  // Inputs matching Modus 2.0 API
  value = input<number>(0);
  maxValue = input<number>(100);
  max = input<number | undefined>(undefined); // Support both max and maxValue
  minValue = input<number>(0);
  color = input<ProgressColor>('primary');
  size = input<ProgressSize>('default');
  text = input<string>('');
  label = input<string>(''); // Modus 2.0 uses 'label' instead of 'text'
  indeterminate = input<boolean>(false);
  
  // Forward inputs to host element for Modus 2.0 web component
  private forwardToWebComponent = effect(() => {
    if (this.isModus2Mode) {
      const el = this.elementRef.nativeElement;
      el.setAttribute('value', this.value().toString());
      el.setAttribute('max', this.computedMax().toString()); // Modus 2.0 uses 'max' not 'max-value'
      
      // Modus 2.0 uses 'label' for text
      const labelText = this.label() || this.text();
      if (labelText) {
        el.setAttribute('label', labelText);
      } else {
        el.removeAttribute('label');
      }
      
      if (this.indeterminate()) {
        el.setAttribute('indeterminate', '');
      } else {
        el.removeAttribute('indeterminate');
      }
    }
  });
  
  // Computed max value (support both max and maxValue)
  computedMax = computed(() => this.max() ?? this.maxValue());
  
  // Computed percentage
  percentage = computed(() => {
    const val = this.value();
    const min = this.minValue();
    const maxVal = this.computedMax();
    if (maxVal === min) return 0;
    const percent = ((val - min) / (maxVal - min)) * 100;
    return Math.max(0, Math.min(100, percent));
  });
  
  // Computed display text
  displayText = computed(() => {
    if (this.text()) return this.text();
    if (this.indeterminate()) return '';
    return `${Math.round(this.percentage())}%`;
  });
}
