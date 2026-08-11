import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RelationshipStatus } from '@hcworkspace/shared/content/distributor/management/model';

enum RelationshipStatusColors {
  Approved = '#1e8a44',
  Submitted = '#fbad26',
  Rejected = '#da212c',
  Available = '#cbcdd6',
  Failed = '#da212c',
}

enum TextColor {
  Approved = '#ffffff',
  Submitted = '#252a2e',
  Rejected = '#ffffff',
  Available = '#252a2e',
  Failed = '#ffffff',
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
        id="relationship-status-{{ cell.rowIndex }}"
        text="{{ t(getTranslation(cell.data.status)) }}"
        [backgroundColor]="getBackgroundColor(cell.data.status)"
        [color]="getColor(cell.data.status)"
        [showClearButton]="false"
      >
      </mep-chip>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class RelationshipStatusCellTemplateComponent {
  public getTranslation = (cellValue: string) => {
    switch (cellValue.toLocaleLowerCase()) {
      case RelationshipStatus.Approved.toLocaleLowerCase():
        return 'approved';

      case RelationshipStatus.Rejected.toLocaleLowerCase():
        return 'rejected';

      case RelationshipStatus.Submitted.toLocaleLowerCase():
        return 'submitted';

      case RelationshipStatus.Available.toLocaleLowerCase():
        return 'available';
      case RelationshipStatus.Failed.toLocaleLowerCase():
        return 'failed';
      default:
        return 'unknown';
    }
  };

  public getBackgroundColor = (cellValue: string) => {
    return this.getEnumValue(RelationshipStatusColors, cellValue);
  };

  public getColor = (cellValue: string) => {
    return this.getEnumValue(TextColor, cellValue);
  };

  private getEnumValue<T>(enumObject: T, cellValue: string) {
    const keys = Object.keys(enumObject);
    const key = keys.find((key: string) => key.toLowerCase() === cellValue.toLowerCase());

    return key ? enumObject[key] : '';
  }
}
