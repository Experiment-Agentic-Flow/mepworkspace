import { Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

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
  // Inputs matching Modus 2.0 API
  name = input.required<string>();
  size = input<IconSize | string>('md');
  decorative = input<boolean>(true);
  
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
