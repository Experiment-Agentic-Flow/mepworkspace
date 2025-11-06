import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxButtonModule } from 'devextreme-angular';
import { AngularSvgIconModule } from 'angular-svg-icon';

@Component({
  selector: 'mep-tile',
  imports: [CommonModule, DxButtonModule, AngularSvgIconModule],
  templateUrl: './mep-tile.component.html',
  styleUrl: './mep-tile.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MepTileComponent {
  /** SVG icon path for the tile (e.g., '/assets/images/icon-drawings.svg') */
  icon = input.required<string>();

  /** Title text displayed in the tile */
  title = input.required<string>();

  /** Description text displayed in the tile */
  description = input.required<string>();

  /** Optional list of sub-descriptions (bullet points) */
  subDescriptions = input<string[]>([]);

  /** Button text */
  buttonText = input.required<string>();

  /** Button click event */
  buttonClick = output<void>();

  onButtonClick(): void {
    this.buttonClick.emit();
  }
}
