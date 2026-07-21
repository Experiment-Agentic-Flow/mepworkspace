import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'mep-summary-drawing-grouping-template',
  template: `
    <div
      *dxTemplate="let cell of 'customGroupCellTemplate'"
      [attr.data-test-group-header]="cell.column.dataField"
      [attr.data-test-group-value]="cell.key"
      style="margin-left:8px"
    >
      {{ getDrawingName(cell) }}
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class SummaryDrawingGroupingTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor(private translocoService: TranslocoService) {
    super();
  }

  getDrawingName = (rowData) => {
    const cellLookupData = super.loadCellLookupData(rowData);

    // Do not check for drawingName === 'No drawing' since drawingName can be a translated value like 'Aucun dessin' (and magic strings are bad practice anyways).
    if (!cellLookupData.drawingName || cellLookupData.estimateId === rowData.data.key) {
      return this.translocoService.translate('summary.grouping.noDrawing');
    } else {
      return cellLookupData.drawingName;
    }
  };
}
