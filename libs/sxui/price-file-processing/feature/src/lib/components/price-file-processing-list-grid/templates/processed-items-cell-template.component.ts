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
      <span class="float-left" [attr.data-test-field]="'processedItemsCount'">{{ cell.data.processedItems }}</span>
      <span class="float-right" [attr.data-test-field]="'processedPercentage'"
        >{{ cell.data.processedPercentage | number }}%</span
      >
    </div>
  `,
  standalone: false,
})
export class ProcessedItemsTemplateComponent {
  @Input() dataGrid: DxTreeListComponent;

  constructor() {}
}
