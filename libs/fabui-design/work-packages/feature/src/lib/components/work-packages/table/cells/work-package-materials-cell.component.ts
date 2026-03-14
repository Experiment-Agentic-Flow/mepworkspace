import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Material, MATERIAL_COLORS } from '@hcworkspace/fabui-design/work-packages/data-access';

@Component({
  selector: 'fabui-work-package-materials-cell',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './work-package-materials-cell.component.html',
  styleUrls: ['./work-package-materials-cell.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackageMaterialsCellComponent {
  materials = input<Material[]>([]);

  readonly maxDisplay = 3;

  get displayMaterials(): Material[] {
    return this.materials().slice(0, this.maxDisplay);
  }

  get overflowCount(): number {
    return Math.max(0, this.materials().length - this.maxDisplay);
  }

  getMaterialColor(material: Material): string {
    return MATERIAL_COLORS[material] || '#6a6e79';
  }
}
