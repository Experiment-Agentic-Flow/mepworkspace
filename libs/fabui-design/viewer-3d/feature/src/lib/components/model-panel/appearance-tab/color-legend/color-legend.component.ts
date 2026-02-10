import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ColorLegendItem } from '../appearance.models';

@Component({
  selector: 'fabui-color-legend',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="color-legend">
      @for (item of items(); track item.name) {
        <div class="legend-item">
          <span
            class="legend-swatch"
            [style.background-color]="item.color">
          </span>
          <span class="legend-label">{{ item.name }}</span>
        </div>
      }
    </div>
  `,
  styles: [`
    .color-legend {
      display: flex;
      flex-direction: column;
      gap: 6px;
      max-height: 240px;
      overflow-y: auto;
      padding: 8px 0;
    }

    .legend-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 2px 0;
    }

    .legend-swatch {
      display: inline-block;
      width: 14px;
      height: 14px;
      min-width: 14px;
      border-radius: 50%;
      border: 1px solid var(--modus-wc-color-base-300, #ccc);
    }

    .legend-label {
      font-size: 12px;
      color: var(--modus-wc-color-base-content, #252a2e);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  `],
})
export class ColorLegendComponent {
  items = input.required<ColorLegendItem[]>();
}
