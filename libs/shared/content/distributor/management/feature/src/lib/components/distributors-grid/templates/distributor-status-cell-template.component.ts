import { Component } from '@angular/core';
import { DistributorStatus } from '@hcworkspace/shared/content/distributor/management/model';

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

      case DistributorStatus.ContractorRequested:
        return 'requested';

      case DistributorStatus.AuthorizedForApproval:
        return 'authorized';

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

      case DistributorStatus.ContractorRequested:
        return undefined;

      case DistributorStatus.AuthorizedForApproval:
        return undefined;
    }
  };

  public getColor = (cellValue: string) => {
    switch (cellValue) {
      case DistributorStatus.Approved:
      case DistributorStatus.Rejected:
        return 'white';

      case DistributorStatus.Submitted:
      case DistributorStatus.Available:
      case DistributorStatus.ContractorRequested:
      case DistributorStatus.AuthorizedForApproval:
        return 'black';
    }
  };
}
