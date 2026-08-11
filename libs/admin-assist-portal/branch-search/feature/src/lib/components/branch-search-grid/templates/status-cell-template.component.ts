import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-status-cell-template',
  template: `
    <div
      class="d-flex justify-content-center align-items-center"
      *dxTemplate="let cell of 'statusTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <modus-wc-badge
        id="statusBadge"
        [color]="cell.data.companyStatus | companyStatusBadge"
        size="md"
        variant="outlined"
        >{{ cell.data.companyStatus }}</modus-wc-badge
      >
    </div>
  `,
  styles: [],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class StatusCellTemplateComponent {
  constructor() {}
}
