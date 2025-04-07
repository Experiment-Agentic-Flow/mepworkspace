import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { MEPExtensionMethods } from '../../extensions/extension-methods';
import { BaseCellTemplateComponent } from './base-cell-template.component';

export type MEPCellTemplate = 'defaultCell' | 'precisionOneCell' | 'precisionTwoCell' | 'precisionThreeCell' | 'imageCell' | 'mepLaborCustomTooltipCell';

@Component({
  selector: 'mep-common-cell-templates',
  templateUrl: './common-cell-templates.component.html',
  styleUrls: ['./common-cell-templates.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class CommonCellTemplatesComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  getLaborUnitPath(column: any): string {
    // Default path for most grids
    let path = 'laborQuantity';
    // Map of column dataFields to their corresponding labor unit paths
    const pathMap = {
      'customLabor': 'laborQuantity',
      'laborHours': 'laborQuantity',
      'itemProps.laborHours': 'itemProps.laborQuantity',
      'itemProps.labor2Hours': 'itemProps.laborQuantity',
      'itemProps.labor3Hours': 'itemProps.laborQuantity',
      'itemProps.necaNormal': 'itemProps.laborQuantity',
      'itemProps.necaDifficult': 'itemProps.laborQuantity',
      'itemProps.necaVeryDifficult': 'itemProps.laborQuantity',
    };

    if (column && column.dataField && pathMap[column.dataField]) {
      path = pathMap[column.dataField];
    }

    return path;
  }
}
