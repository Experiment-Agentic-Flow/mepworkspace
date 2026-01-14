import { Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

export type ProgressColor = 'primary' | 'secondary' | 'tertiary' | 'success' | 'warning' | 'danger';
export type ProgressSize = 'default' | 'small';

/**
 * Custom Modus Progress Component
 * Replicates Modus 2.0 progress bar functionality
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
  // Inputs matching Modus 2.0 API
  value = input<number>(0);
  maxValue = input<number>(100);
  max = input<number | undefined>(undefined); // Support both max and maxValue
  minValue = input<number>(0);
  color = input<ProgressColor>('primary');
  size = input<ProgressSize>('default');
  text = input<string>('');
  indeterminate = input<boolean>(false);
  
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
