import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-time-formatted-tooltip-cell-template',
  template: `
  <div
    *dxTemplate="let cell of 'mepTimeFormattedTooltip'"
    [attr.data-test-row]="cell.rowIndex"
    [attr.data-test-field]="cell.column.dataField"
    [ngClass]="{
      'cell-value-manually-changed': isCellManuallyChanged(cell)
    }"
    mepTimeFormattedTooltip
    mepCellNotification
    [cellValue]="cell.value"
    [gridRowData]="cell.data"
    [unitPropertyPath]="getUnitPath(cell.column)"
    [notificationOption]="showCellNotification(cell)"
  >
    {{ cell.text | translocoDecimal: { minimumFractionDigits: 3, maximumFractionDigits: 3 } }}
  </div>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class TimeFormattedTooltipCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  getUnitPath(column): string {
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

    if (column?.dataField && pathMap[column.dataField]) {
      path = pathMap[column.dataField];
    }

    return path;
  }
}
