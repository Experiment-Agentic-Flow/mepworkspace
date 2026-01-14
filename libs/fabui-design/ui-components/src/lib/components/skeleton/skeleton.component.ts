import { Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Custom Modus Skeleton Component
 * Replicates Modus 2.0 skeleton functionality with pure CSS and Angular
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
  // Inputs matching Modus 2.0 API
  height = input<string>('var(--modus-wc-line-height-md, 1rem)');
  width = input<string>('100%');
  shape = input<'circle' | 'rectangle'>('rectangle');
  customClass = input<string>('');
  ariaLabel = input<string>('');
  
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
