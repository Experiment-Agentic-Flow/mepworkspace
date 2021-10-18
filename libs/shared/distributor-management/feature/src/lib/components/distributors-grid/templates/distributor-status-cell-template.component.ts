import { Component } from '@angular/core';
import { DistributorStatus } from '@hcworkspace/shared/distributor-management/model';

enum DistributorStatusColors {
  Approved = '#76A030',
  Submitted = '#FFBE00',
  Rejected = '#C81922',
  Available = '#E2E2E7',
}

@Component({
  template: `
    <div
      *dxTemplate="let cell of 'statusTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <mep-chip
        *transloco="let t; read: 'distributorManagement.status'"
        id="distributor-status-{{ cell.rowIndex }}"
        text="{{ t(getTranslation(cell.data.status)) }}"
        [backgroundColor]="getBackgroundColor(cell.data.status)"
        [color]="getColor(cell.data.status)"
        [showClearButton]="false"
      >
      </mep-chip>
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

  public getBackgroundColor = (cellValue: string) => {
    switch (cellValue) {
      case DistributorStatus.Approved:
        return DistributorStatusColors.Approved;

      case DistributorStatus.Rejected:
        return DistributorStatusColors.Rejected;

      case DistributorStatus.Submitted:
        return DistributorStatusColors.Submitted;

      case DistributorStatus.Available:
        return DistributorStatusColors.Available;
    }
  };

  public getColor = (cellValue: string) => {
    switch (cellValue) {
      case DistributorStatus.Approved:
        return 'white';

      case DistributorStatus.Rejected:
        return 'white';

      case DistributorStatus.Submitted:
        return 'black';

      case DistributorStatus.Available:
        return 'black';
    }
  };
}
