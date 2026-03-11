import { Component } from "@angular/core";
import { StatusEnum } from "../../enums/status.enum";

@Component({
  selector: 'mep-status-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'statusTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <modus-wc-badge id="statusBadge" [color]="cell.data.companyStatus | companyStatusBadge" size="md" variant="outlined">{{ cell.data.companyStatus }}</modus-wc-badge>
    </div>
  `,
  styles: [],
  standalone: false
})
export class StatusCellTemplateComponent {
  constructor() {}
}