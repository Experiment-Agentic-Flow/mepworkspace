import { Component } from '@angular/core';
import { RelationshipStatusEnum } from '@hcworkspace/sxui/manage-contractors/model';

@Component({
  selector: 'mep-contractor-status-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'statusTemplate'"
      [attr.data-test-row]='cell.rowIndex'
      [attr.data-test-field]='cell.column.dataField'
      class='status-wrapper'
    >
      <ng-select
        id='relationshipStatus'
        [appendTo]="'body'"
        [searchable]='false'
        [clearable]='false'
        [ngModelOptions]='{ standalone: true }'
        [(ngModel)]='cell.data.status'
        [ngClass]="{
          rejected: cell.data.status === 'Rejected',
          approved: cell.data.status === 'Approved',
          pending: cell.data.status === 'ContractorRequested',
        }"
        [attr.data-test-field]="'relationshipStatus'"
      >
        <ng-option id='selectedRelationShipStatus' *ngFor='let status of statusList | keyvalue'
                   [value]='status.value'>{{ status.key }}</ng-option>
      </ng-select>
    </div>
  `
})
export class ContractorStatusCellTemplateComponent {
  selectedStatus!: string;
  statusList = RelationshipStatusEnum;
  selectedClass: string = '';

  constructor() {
  }
}
