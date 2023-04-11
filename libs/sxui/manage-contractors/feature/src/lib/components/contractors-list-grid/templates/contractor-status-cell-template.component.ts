import { Component } from '@angular/core';
import { ContractorStatusEnum } from '@hcworkspace/sxui/manage-contractors/model';

@Component({
  selector: 'mep-contractor-status-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'statusTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
      class="status-wrapper"
    >
      <ng-select
        id="relationshipStatus"
        [appendTo]="'body'"
        [searchable]="false"
        [clearable]="false"
        [ngModelOptions]="{ standalone: true }"
        [(ngModel)]="cell.data.status"
        [ngClass]="{
          rejected: cell.data.status === 'Rejected',
          approved: cell.data.status === 'Approved',
          pending: cell.data.status === 'Pending',
          pricefile: cell.data.status === 'Need Price File'
        }"
        [attr.data-test-field]="'relationshipStatus'"
      >
        <ng-option id="selectedRelationShipStatus" *ngFor="let enum of statusList | keyvalue" [value]="enum.value">{{ enum.value }}</ng-option>
      </ng-select>
    </div>
  `,
})
export class ContractorStatusCellTemplateComponent {
  selectedStatus!: string;
  statusList = ContractorStatusEnum;
  selectedClass: string = '';

  constructor() {}
}
