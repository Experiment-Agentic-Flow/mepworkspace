import { Component, Input } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/model';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  template: `
    <div
      *dxTemplate="let cell of 'sourceTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <div *transloco="let t; read: 'source'">
        {{ t(getCatalog(cell.data)) }}
      </div>
    </div>
  `,
})
export class SourceCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  getCatalog(lineItem: EstimateLineItem) {
    return lineItem.isAssembly && lineItem.catalog === Catalog.Custom ? 'CustomAssembly' : lineItem.catalog;
  }
}
