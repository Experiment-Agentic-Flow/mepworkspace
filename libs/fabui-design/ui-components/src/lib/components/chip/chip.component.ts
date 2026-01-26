import { Component, input, output, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComponentSize } from '../../interfaces/component-interfaces';

export type ChipVariant = 'filled' | 'outlined';
export type ChipShape = 'circle' | 'rounded';

// Check if Modus 2.0 web components are registered (cached after first check)
let _isModus2Mode: boolean | null = null;
function checkModus2Mode(): boolean {
  if (_isModus2Mode === null) {
    _isModus2Mode = typeof customElements !== 'undefined' && 
      customElements.get('modus-wc-chip') !== undefined;
  }
  return _isModus2Mode;
}

/**
 * Custom Modus Chip Component
 * Replicates Modus 2.0 chip functionality with pure CSS and Angular
 * 
 * Usage:
 * ```html
 * <modus-wc-chip
 *   label="John Doe"
 *   [showRemove]="true"
 *   size="sm"
 *   variant="filled"
 *   shape="circle"
 *   [active]="true"
 *   (chipClose)="onRemove()">
 *   <modus-wc-icon name="person" size="xs"></modus-wc-icon>
 * </modus-wc-chip>
 * ```
 */
@Component({
  selector: 'modus-wc-chip',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './chip.component.html',
  styleUrls: ['./chip.component.scss']
})
export class ModusWcChipComponent {
  get isModus2Mode(): boolean { return checkModus2Mode(); }
  // Inputs matching Modus 2.0 API
  label = input<string>('');
  value = input<string>(''); // Alternative to label (Modus 2.0 supports both)
  showRemove = input<boolean>(false); // Maps from 'show-remove' attribute
  size = input<ComponentSize>('md');
  variant = input<ChipVariant>('filled');
  shape = input<ChipShape>('rounded');
  active = input<boolean>(false);
  customClass = input<string>('');
  
  // Output matching Modus 2.0 API
  chipClose = output<CustomEvent>();
  
  // Computed display text (use value if provided, otherwise label)
  displayText = computed(() => {
    return this.value() || this.label();
  });
  
  // Computed classes for styling
  chipClasses = computed(() => {
    const classes: string[] = ['modus-chip'];
    classes.push(`modus-chip--${this.variant()}`);
    classes.push(`modus-chip--${this.shape()}`);
    classes.push(`modus-chip--${this.size()}`);
    
    if (this.active()) {
      classes.push('modus-chip--active');
    }
    
    if (this.customClass()) {
      classes.push(this.customClass());
    }
    
    return classes.join(' ');
  });
  
  // Handle remove button click
  onRemoveClick(event: MouseEvent): void {
    event.stopPropagation();
    
    // Emit CustomEvent matching Modus 2.0 API
    const customEvent = new CustomEvent('chipClose', {
      bubbles: true,
      cancelable: true,
      detail: {}
    });
    
    this.chipClose.emit(customEvent);
  }
}
