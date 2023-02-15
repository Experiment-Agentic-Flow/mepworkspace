import { Component } from '@angular/core';

@Component({
  selector: 'mep-map-status-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'mapStatusTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
      >
      <div class="row status" *ngIf="cell.data.mapStatus === 'User Input'">
        <i class="modus-icons status-user">check</i>
        <span class="status-text">{{cell.data.mapStatus}}</span>
      </div>
      <div class="row status" *ngIf="cell.data.mapStatus === 'Suggested Map'">
          <i class="modus-icons status-check">check</i>
          <span class="status-text">{{cell.data.mapStatus}}</span>
      </div>
      <div class="row status" *ngIf="cell.data.mapStatus === 'User Created'">
          <i class="modus-icons status-flag">flag</i>
          <span class="status-text">{{cell.data.mapStatus}}</span>
      </div>
    </div>
  `,
})
export class MapStatusCellTemplateComponent {
  constructor() {}
}