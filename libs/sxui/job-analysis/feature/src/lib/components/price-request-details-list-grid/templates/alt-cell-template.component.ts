import { Component, Input } from '@angular/core';
import { DxTreeListComponent } from 'devextreme-angular/ui/tree-list';

@Component({
  selector: 'mep-alt-cell-template',
  template: `
    <div *dxTemplate="let cell of 'altTemplate'">
      <dx-button
        [icon]="getIconName(cell.row.key)"
        (click)="toggleMasterRow(cell.row.key)"
        class="expand-collapse-btn"
        *ngIf="cell.data.alt"
      >
      </dx-button>
      <span class="label">
        {{ cell.data.alt }}
      </span>
    </div>
  `,
})
export class AltCellTemplateComponent {
  @Input() dataGrid: DxTreeListComponent;

  constructor() {}

  toggleMasterRow(rowKey: number) {
    if (this.dataGrid.instance.isRowExpanded(rowKey)) {
      this.dataGrid.instance.collapseRow(rowKey);
    } else {
      this.dataGrid.instance.expandRow(rowKey);
    }
  }

  getIconName(rowKey: number) {
    if (this.dataGrid.instance.isRowExpanded(rowKey)) {
      return 'spindown';
    }
    return 'spinright';
  }
}
