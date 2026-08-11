import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  template: `
    <div *transloco="let t; read: 'distributorManagement.addDistributors'">
      <div
        *dxTemplate="let cell of 'distanceTemplate'"
        [attr.data-test-row]="cell.rowIndex"
        [attr.data-test-field]="cell.column.dataField"
      >
        @if (cell.data.distance) {
          <div>
            {{ convertMetresToMiles(cell.data.distance) }}
            {{ convertMetresToMiles(cell.data.distance) === 1 ? t('mile') : t('miles') }}
          </div>
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DistributorDistanceCellTemplateComponent {
  public convertMetresToMiles(metres: number) {
    if (metres) {
      return Math.round((metres / 1609.34) * 100 + 0.5) / 100;
    }
    return undefined;
  }
}
