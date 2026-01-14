import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type BadgeColor = 'primary' | 'secondary' | 'tertiary' | 'success' | 'warning' | 'danger' | 'high-contrast';
export type BadgeSize = 'sm' | 'md' | 'lg';
export type BadgeVariant = 'filled' | 'text' | 'outlined' | 'counter';

/**
 * Custom Modus Badge Component
 * Replicates Modus 2.0 badge functionality with additional outlined variant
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
  // Inputs matching Modus 2.0 API
  color = input<BadgeColor>('primary');
  size = input<BadgeSize>('md');
  variant = input<BadgeVariant>('filled');
}
