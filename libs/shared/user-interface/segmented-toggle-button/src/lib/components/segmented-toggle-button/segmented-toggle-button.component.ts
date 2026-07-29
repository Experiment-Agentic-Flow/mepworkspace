import { Component, input, output } from '@angular/core';
import { DxTooltipComponent } from 'devextreme-angular';

@Component({
  selector: 'mep-segmented-toggle-button',
  templateUrl: './segmented-toggle-button.component.html',
  styleUrls: ['./segmented-toggle-button.component.scss'],
  standalone: true,
  imports: [DxTooltipComponent],
})
export class SegmentedToggleButtonComponent {
  readonly isActive = input<boolean>(false);
  readonly leftIcon = input.required<string>();
  readonly rightIcon = input.required<string>();
  readonly activeTooltip = input.required<string>();
  readonly inactiveTooltip = input<string>('');
  readonly toggleChange = output<boolean>();

  get tooltipText(): string {
    return this.isActive() ? this.activeTooltip() : this.inactiveTooltip();
  }

  onToggleClick(): void {
    this.toggleChange.emit(!this.isActive());
  }
}
