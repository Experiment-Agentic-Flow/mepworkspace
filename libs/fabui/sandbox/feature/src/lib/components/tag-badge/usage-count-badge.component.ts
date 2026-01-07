import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcBadge } from '@trimble-oss/moduswebcomponents-angular';

/**
 * Automatic usage count badge component
 * Displays "X uses" with correct styling
 * 
 * Usage:
 *   <fabui-usage-count-badge [count]="45"></fabui-usage-count-badge>
 */
@Component({
  selector: 'fabui-usage-count-badge',
  standalone: true,
  imports: [CommonModule, ModusWcBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <modus-wc-badge color="tertiary" size="md" variant="filled">{{ count() }} uses</modus-wc-badge>
  `,
  styles: [`:host { display: inline-flex; }`]
})
export class UsageCountBadgeComponent {
  count = input.required<number>();
}

