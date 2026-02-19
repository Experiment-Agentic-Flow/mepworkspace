import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  Material,
  MATERIAL_COLORS,
} from '@hcworkspace/fabui-design/work-packages/data-access';

@Component({
  selector: 'fabui-work-package-materials-cell',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="materials-cell">
      @for (material of displayMaterials; track material) {
        <span
          class="material-chip"
          [style.background-color]="getMaterialColor(material)"
        >
          {{ material }}
        </span>
      }
      @if (overflowCount > 0) {
        <span class="overflow-chip">+{{ overflowCount }}</span>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }

      .materials-cell {
        display: flex;
        flex-wrap: wrap;
        gap: 0.25rem;
      }

      .material-chip {
        display: inline-flex;
        align-items: center;
        padding: 0.125rem 0.375rem;
        border-radius: 2px;
        font-size: 0.6875rem;
        font-weight: 500;
        color: #fff;
        white-space: nowrap;
      }

      .overflow-chip {
        display: inline-flex;
        align-items: center;
        padding: 0.125rem 0.375rem;
        border-radius: 2px;
        font-size: 0.6875rem;
        font-weight: 500;
        background-color: var(--modus-wc-color-base-300, #e0e1e9);
        color: var(--modus-wc-color-base-content-secondary, #6a6e79);
      }
    `,
  ],
})
export class WorkPackageMaterialsCellComponent {
  @Input() materials: Material[] = [];

  readonly maxDisplay = 3;

  get displayMaterials(): Material[] {
    return this.materials.slice(0, this.maxDisplay);
  }

  get overflowCount(): number {
    return Math.max(0, this.materials.length - this.maxDisplay);
  }

  getMaterialColor(material: Material): string {
    return MATERIAL_COLORS[material] || '#6a6e79';
  }
}
