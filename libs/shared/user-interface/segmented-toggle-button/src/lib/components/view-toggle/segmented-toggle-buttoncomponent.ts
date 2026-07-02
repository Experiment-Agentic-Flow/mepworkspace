import { Component, input, output } from '@angular/core';
import { DxTooltipComponent } from 'devextreme-angular';

@Component({
  selector: 'app-view-toggle',
  templateUrl: './view-toggle.component.html',
  styleUrls: ['./view-toggle.component.scss'],
  standalone: true,
  imports: [DxTooltipComponent]
})
export class ViewToggleComponent {
  readonly isActive = input<boolean>(false);
  readonly leftIcon = input.required<string>();
  readonly leftTooltip = input.required<string>();
  readonly rightIcon = input.required<string>();
  readonly rightTooltip = input.required<string>();

  readonly toggleChange = output<boolean>();

  onToggleClick(): void {
    this.toggleChange.emit(!this.isActive());
  }
}