import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-status-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'statusTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
      class="d-flex justify-content-center align-items-center"
    >
      <modus-wc-badge
        *ngIf="cell.data.integrationStatus"
        id="statusBadge"
        [color]="cell.data.integrationStatus | integrationStatusBadge"
        size="md"
        variant="outlined"
      >
        {{ cell.data.integrationStatus | workflow }}
      </modus-wc-badge>
    </div>
  `,
  styles: [],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class StatusCellTemplateComponent {
  constructor() {}
}
