import { Component, Input } from '@angular/core';
import { DxTreeListComponent } from 'devextreme-angular/ui/tree-list';

@Component({
  selector: 'mep-alt-cell-template',
  template: `
    <div *dxTemplate="let cell of 'altTemplate'">
      @if (cell.data.alt) {
        <dx-button
          id="expandChildAlternate"
          [icon]="getIconName(cell.row.key)"
          (click)="toggleMasterRow(cell.row.key)"
          class="expand-collapse-btn"
        >
        </dx-button>
      }
      <span class="label" id="altCount">
        {{ cell.data.alt }}
      </span>
    </div>
  `,
  standalone: false,
})
export class AltCellTemplateComponent {
  @Input() dataGrid: DxTreeListComponent;

  constructor() {}

  toggleMasterRow(rowKey: number) {
    return this.dataGrid.instance.isRowExpanded(rowKey)
      ? this.dataGrid.instance.collapseRow(rowKey)
      : this.dataGrid.instance.expandRow(rowKey);
  }

  getIconName(rowKey: number) {
    return this.dataGrid.instance.isRowExpanded(rowKey) ? 'spindown' : 'spinright';
  }
}
