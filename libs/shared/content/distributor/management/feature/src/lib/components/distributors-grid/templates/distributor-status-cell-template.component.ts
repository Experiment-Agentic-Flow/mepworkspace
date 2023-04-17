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
    switch (cellValue.toLocaleLowerCase()) {
      case DistributorStatus.Approved.toLocaleLowerCase():
        return 'approved';

      case DistributorStatus.Rejected.toLocaleLowerCase():
        return 'rejected';

      case DistributorStatus.Submitted.toLocaleLowerCase():
        return 'submitted';

      case DistributorStatus.Available.toLocaleLowerCase():
        return 'available';
      case DistributorStatus.Failed.toLocaleLowerCase():
        return 'failed';
      default:
        return 'unknown';
    }
  };

  public getBackgroundColor = (cellValue: string) => {
    switch (cellValue.toLocaleLowerCase()) {
      case DistributorStatus.Approved.toLocaleLowerCase():
        return DistributorStatusColors.Approved;

      case DistributorStatus.Rejected.toLocaleLowerCase():
        return DistributorStatusColors.Rejected;

      case DistributorStatus.Submitted.toLocaleLowerCase():
        return DistributorStatusColors.Submitted;

      case DistributorStatus.Available.toLocaleLowerCase():
        return DistributorStatusColors.Available;

      case DistributorStatus.Failed.toLocaleLowerCase():
        return DistributorStatusColors.Rejected;
    }
  };

  public getColor = (cellValue: string) => {
    switch (cellValue.toLocaleLowerCase()) {
      case DistributorStatus.Approved.toLocaleLowerCase():
      case DistributorStatus.Rejected.toLocaleLowerCase():
      case DistributorStatus.Failed.toLocaleLowerCase():
        return 'white';

      case DistributorStatus.Submitted.toLocaleLowerCase():
      case DistributorStatus.Available.toLocaleLowerCase():
        return 'black';
    }
  };
}
