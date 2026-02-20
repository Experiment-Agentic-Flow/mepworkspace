import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcBadgeComponent } from '@hcworkspace/fabui-design/ui-components';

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
  imports: [CommonModule, ModusWcBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './usage-count-badge.component.html',
  styleUrls: ['./usage-count-badge.component.scss']
})
export class UsageCountBadgeComponent {
  count = input.required<number>();
}

