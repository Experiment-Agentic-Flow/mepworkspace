import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-time-formatted-tooltip-cell-template',
  templateUrl: './time-formatted-tooltip-cell-template.component.html',
  styleUrls: ['./time-formatted-tooltip-cell-template.component.scss'],
  standalone: false
})
export class TimeFormattedTooltipCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  getUnitPath(column: any): string {
    // Default path for most grids
    let path = 'laborQuantity';
    // Map of column dataFields to their corresponding unit paths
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
