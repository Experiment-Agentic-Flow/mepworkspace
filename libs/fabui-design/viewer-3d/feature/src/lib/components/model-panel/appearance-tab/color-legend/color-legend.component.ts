import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ColorLegendItem } from '../appearance.models';

@Component({
  selector: 'fabui-color-legend',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './color-legend.component.html',
  styleUrl: './color-legend.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ColorLegendComponent {
  items = input.required<ColorLegendItem[]>();
}
