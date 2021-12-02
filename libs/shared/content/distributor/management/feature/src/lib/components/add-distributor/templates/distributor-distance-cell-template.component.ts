import { Component } from '@angular/core';

@Component({
  template: `
    <div *transloco="let t; read: 'distributorManagement.addDistributors'">
      <div
        *dxTemplate="let cell of 'distanceTemplate'"
        [attr.data-test-row]="cell.rowIndex"
        [attr.data-test-field]="cell.column.dataField"
      >
        <div *ngIf="cell.data.distance">
          {{ convertMetresToMiles(cell.data.distance) }}
          {{ convertMetresToMiles(cell.data.distance) === 1 ? t('mile') : t('miles') }}
        </div>
      </div>
    </div>
  `,
})
export class DistributorDistanceCellTemplateComponent {
  public convertMetresToMiles(metres: number) {
    return metres ? Math.round(metres / 1609.34) : undefined;
  }
}
