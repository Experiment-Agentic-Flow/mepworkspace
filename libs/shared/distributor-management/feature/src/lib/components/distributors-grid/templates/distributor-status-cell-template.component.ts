import { Component } from '@angular/core';

@Component({
  template: `
    <div
      *dxTemplate="let cell of 'statusTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <div *transloco="let t; read: 'distributorManagement.status'">
        {{ t(getTranslation(cell.data.status)) }}
      </div>
    </div>
  `,
})
export class DistributorStatusCellTemplateComponent {
  public getTranslation = (cellValue: string) => {
    switch (cellValue) {
      case 'Approved':
        return 'approved';

      case 'Rejected':
        return 'rejected';

      case 'Submitted to Distributor':
        return 'submitted';

      default:
        return 'unknownStatus';
    }
  };
}
