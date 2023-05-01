import { Component, Input } from '@angular/core';
import { DxTreeListComponent } from 'devextreme-angular/ui/tree-list';

@Component({
  selector: 'mep-processed-items-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'ProcessedItemsTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
    <span class="float-left">{{ cell.data.processedItems }}</span>
    <span class="float-right">{{ cell.data.processedPercentage}}%</span>

    </div>
  `,
})
export class ProcessedItemsTemplateComponent {
  @Input() dataGrid: DxTreeListComponent;

  constructor() {}
}
