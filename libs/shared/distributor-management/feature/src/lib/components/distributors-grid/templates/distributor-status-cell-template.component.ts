import { Component } from '@angular/core';
import { DistributorStatus } from '@hcworkspace/shared/distributor-management/model';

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
      case DistributorStatus.Approved:
        return 'approved';

      case DistributorStatus.Rejected:
        return 'rejected';

      case DistributorStatus.Submitted:
        return 'submitted';

      case DistributorStatus.Available:
        return 'available';

      default:
        return 'unknownStatus';
    }
  };
}
