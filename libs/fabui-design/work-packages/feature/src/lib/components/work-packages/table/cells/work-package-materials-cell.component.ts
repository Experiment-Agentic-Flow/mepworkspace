import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  Material,
  MATERIAL_COLORS,
  getDisplayMaterialsForWorkArea,
} from '@hcworkspace/fabui-design/work-packages/data-access';
import { WorkPackageMaterialOverflowComponent } from '../../shared/work-package-material-overflow.component';

@Component({
  selector: 'fabui-work-package-materials-cell',
  standalone: true,
  imports: [CommonModule, WorkPackageMaterialOverflowComponent],
  templateUrl: './work-package-materials-cell.component.html',
  styleUrls: ['./work-package-materials-cell.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackageMaterialsCellComponent {
  materials = input<Material[]>([]);
  workAreaSlug = input<string | undefined>(undefined);

  readonly maxDisplay = 2;

  get displayMaterials(): Material[] {
    return getDisplayMaterialsForWorkArea(this.materials(), this.workAreaSlug(), this.maxDisplay).display;
  }

  get overflowCount(): number {
    return getDisplayMaterialsForWorkArea(this.materials(), this.workAreaSlug(), this.maxDisplay).overflow;
  }

  get overflowMaterials(): Material[] {
    return getDisplayMaterialsForWorkArea(this.materials(), this.workAreaSlug(), this.maxDisplay).overflowMaterials;
  }

  getMaterialColor(material: Material): string {
    return MATERIAL_COLORS[material] || '#6a6e79';
  }
}
