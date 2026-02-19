import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcBadgeComponent } from '@hcworkspace/fabui-design/ui-components';

type BadgeColor = 'success' | 'primary' | 'secondary' | 'warning' | 'danger' | 'tertiary';

/**
 * Automatic count badge component
 * Displays a number with correct pill styling
 * 
 * Usage:
 *   <fabui-count-badge [count]="4"></fabui-count-badge>
 *   <fabui-count-badge [count]="12" suffix="items"></fabui-count-badge>
 *   <fabui-count-badge [count]="3" suffix="Models" color="primary"></fabui-count-badge>
 */
@Component({
  selector: 'fabui-count-badge',
  standalone: true,
  imports: [CommonModule, ModusWcBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <modus-wc-badge [color]="color()" size="md" variant="counter">
      {{ count() }}@if (suffix()) { {{ suffix() }}}
    </modus-wc-badge>
  `,
  styles: [`:host { display: inline-flex; }`]
})
export class CountBadgeComponent {
  count = input.required<number>();
  suffix = input<string>('');
  color = input<BadgeColor>('tertiary');
}

