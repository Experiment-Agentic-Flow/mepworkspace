import { Component } from '@angular/core';
import { MapStatusEnum } from '@hcworkspace/construction-content-portal/job-management/model';

@Component({
  selector: 'mep-map-status-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'mapStatusTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
      >
      <div class="row status" *ngIf="cell.data.mapStatus === mapStatusEum.UserInput">
        <i class="modus-icons status-user">check</i>
        <span class="status-text">{{cell.data.mapStatus}}</span>
      </div>
      <div class="row status" *ngIf="cell.data.mapStatus === mapStatusEum.SuggestedMap">
          <i class="modus-icons status-check">check</i>
          <span class="status-text">{{cell.data.mapStatus}}</span>
      </div>
      <div class="row status" *ngIf="cell.data.mapStatus === mapStatusEum.UserCreated">
          <i class="modus-icons status-flag">flag</i>
          <span class="status-text">{{cell.data.mapStatus}}</span>
      </div>
      <div class="row status" *ngIf="cell.data.mapStatus === mapStatusEum.PendingApproval">
          <i class="modus-icons status-flag">warning</i>
          <span class="status-text">{{cell.data.mapStatus}}</span>
      </div>
    </div>
  `,
})
export class MapStatusCellTemplateComponent {
  public mapStatusEum = MapStatusEnum;
  constructor() {}
}
