import { Component, Input } from '@angular/core';
import {
  BaseCellTemplateComponent,
  MepGridCellComponent,
  MEPExtensionMethods,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { DxTemplateModule } from 'devextreme-angular';
import { SharedEstimatingUserInterfaceDirectivesModule } from '@hcworkspace/shared/estimating/user-interface/directives';

@Component({
  template: `
    <div
      *dxTemplate="let cell of 'mepLaborHoursCell'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <mep-grid-cell
        cellType="number"
        [cellText]="cell.text"
        [rowData]="cell.data"
        [column]="cell.column"
        [minFractionDigits]="3"
        [maxFractionDigits]="3"
        [extensions]="extensionMethods"
        mepTimeFormattedTooltip
        [cellValue]="cell.value"
        [unitPropertyPath]="this.computeLaborUnitPath(cell)"
        [gridRowData]="cell.data"
      ></mep-grid-cell>
    </div>
  `,
  standalone: true,
  imports: [DxTemplateModule, MepGridCellComponent, SharedEstimatingUserInterfaceDirectivesModule],
})
export class LaborHoursCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  laborUnitPath: string;

  computeLaborUnitPath(cell) {
    if (this.laborUnitPath) return this.laborUnitPath;
    const dataField = cell.column?.dataField ?? '';
    this.laborUnitPath = dataField.startsWith('itemProps.') ? 'itemProps.laborQuantity' : 'laborQuantity';
  }
}
