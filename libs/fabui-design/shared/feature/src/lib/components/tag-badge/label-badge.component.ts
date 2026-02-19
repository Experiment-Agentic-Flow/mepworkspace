import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcBadgeComponent } from '@hcworkspace/fabui-design/ui-components';

type BadgeColor = 'success' | 'primary' | 'secondary' | 'warning' | 'danger' | 'tertiary';
type BadgeVariant = 'filled' | 'counter' | 'outlined';

/**
 * Automatic label badge component
 * Displays a text label with correct badge styling
 * 
 * Usage:
 *   <fabui-label-badge label="PDF"></fabui-label-badge>
 *   <fabui-label-badge label="IFC" color="secondary"></fabui-label-badge>
 *   <fabui-label-badge label="Active" color="success"></fabui-label-badge>
 */
@Component({
  selector: 'fabui-label-badge',
  standalone: true,
  imports: [CommonModule, ModusWcBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (variant()) {
      <modus-wc-badge [color]="color()" size="md" [variant]="variant()">{{ label() }}</modus-wc-badge>
    } @else {
      <modus-wc-badge [color]="color()" size="md">{{ label() }}</modus-wc-badge>
    }
  `,
  styles: [`:host { display: inline-flex; }`]
})
export class LabelBadgeComponent {
  label = input.required<string>();
  color = input<BadgeColor>('primary');
  variant = input<BadgeVariant | undefined>();
}

