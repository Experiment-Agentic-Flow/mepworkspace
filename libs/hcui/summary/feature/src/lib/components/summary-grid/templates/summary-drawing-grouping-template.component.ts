import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-summary-drawing-grouping-template',
  template: `
    <div
      *dxTemplate="let cell of 'customGroupCellTemplate'"
      [attr.data-test-group-header]="cell.column.dataField"
      [attr.data-test-group-value]="cell.key"
    >
      {{ getDrawingName(cell) }}
    </div>
  `,
})
export class SummaryDrawingGroupingTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor(private translocoService: TranslocoService) {
    super();
  }

  loadCellInfo(cell) {
    return super.loadCellLookupData(cell);
  }

  getDrawingName = (rowData) => {
    const cellInfo = this.loadCellInfo(rowData);

    // Do not check for drawingName === 'No drawing' since drawingName can be a translated value like 'Aucun dessin' (and magic strings are bad practice anyways).
    if (!cellInfo.drawingName || cellInfo.estimateId === rowData.data.key) {
      return this.translocoService.translate('estimateTakeoff.grid.noDrawing');
    } else {
      return cellInfo.drawingName;
    }
  };
}
