import { Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonColor, ComponentSize } from '../../interfaces/component-interfaces';

/**
 * Custom Modus Loader Component
 * Replicates Modus 2.0 loader functionality with pure CSS and Angular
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
  // Inputs matching Modus 2.0 API
  color = input<ButtonColor>('primary');
  size = input<ComponentSize | 'small' | 'medium' | 'large'>('md');
  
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
