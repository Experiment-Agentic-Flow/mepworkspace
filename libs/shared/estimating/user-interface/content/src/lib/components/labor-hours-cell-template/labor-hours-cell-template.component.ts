import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import {
  BaseCellTemplateComponent,
  MepGridCellComponent,
  MEPExtensionMethods,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { DxTemplateModule } from 'devextreme-angular';
import { SharedEstimatingUserInterfaceDirectivesModule } from '@hcworkspace/shared/estimating/user-interface/directives';

@Component({
  selector: 'mep-labor-hours-cell-template',
  template: `
    <div *dxTemplate="let cell of 'mepLaborHoursCell'">
      <mep-grid-cell
        [cellType]="'number'"
        [cellText]="cell.text"
        [rowData]="cell.data"
        [rowIndex]="cell.rowIndex"
        [column]="cell.column"
        [minFractionDigits]="3"
        [maxFractionDigits]="3"
        [extensions]="extensionMethods"
        [showTooltip]="false",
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
  computeLaborUnitPath(dataField) {
    let columnDataField = dataField ?? '';
    var path = columnDataField.startsWith('itemProps.') ? 'itemProps.laborQuantity' : 'laborQuantity';
    return path;
  }
}
