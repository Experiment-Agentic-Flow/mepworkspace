import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import {
  BaseCellTemplateComponent,
  MepGridCellComponent,
  MEPExtensionMethods,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { DxTemplateModule } from 'devextreme-angular';
import { SharedEstimatingUserInterfaceDirectivesModule } from '@hcworkspace/shared/estimating/user-interface/directives';
import { LaborOrigin } from '@hcworkspace/takeoff/estimate/model';
import dxDataGrid, { Column } from 'devextreme/ui/data_grid';

@Component({
  selector: 'mep-labor-hours-cell-template',
  template: `
    <div *dxTemplate="let cell of 'mepLaborHoursCell'">
      <mep-grid-cell
        [cellType]="'number'"
        [cellText]="cell.text"
        [rowData]="getRowDataForGridCell(cell)"
        [rowIndex]="cell.rowIndex"
        [column]="cell.column"
        [minFractionDigits]="3"
        [maxFractionDigits]="3"
        [extensions]="extensionMethods"
        [showTooltip]="false"
        mepTimeFormattedTooltip
        [cellValue]="cell.value"
        [unitPropertyPath]="computeLaborUnitPath(cell.column.dataField)"
        [useUnit]="true"
        [gridRowData]="cell.data"
      ></mep-grid-cell>
    </div>
  `,
  standalone: true,
  imports: [DxTemplateModule, MepGridCellComponent, SharedEstimatingUserInterfaceDirectivesModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LaborHoursCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;

  getRowDataForGridCell(cell: { data?: any; component?: dxDataGrid; column?: Column }) {
    const dataField = cell?.column?.dataField;
    if (!cell?.data || !dataField) {
      return cell?.data;
    }

    const manuallyChangedField = `${dataField}ManuallyChanged`;
    return {
      ...cell.data,
      [manuallyChangedField]: this.isCellManuallyChanged(cell),
    };
  }

  computeLaborUnitPath(dataField) {
    let columnDataField = dataField ?? '';
    var path = columnDataField.startsWith('itemProps.') ? 'itemProps.laborQuantity' : 'laborQuantity';
    return path;
  }

  override isCellManuallyChanged(cell: { data?: any; component?: dxDataGrid; column?: Column }) {
    return cell.data.laborOrigin === LaborOrigin.UserDefined;
  }
}
