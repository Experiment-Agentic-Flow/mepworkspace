import { Component, EventEmitter, Output } from '@angular/core';
@Component({
  selector: 'mep-approval-status-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'approvalStatusTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
      class="approval-status"
    >
      <button
        [ngClass]="cell.data.approvalStatus === 'Not Approved' ? 'close-icon-reject' : 'close-icon'"
        (click)="approvalStatus(cell)"
      >
        <i class="modus-icons">close</i>
      </button>
      <button
        [ngClass]="cell.data.approvalStatus === 'Approved' ? 'check-icon-approve' : 'check-icon'"
        (click)="approvalStatus(cell)"
      >
        <i class="modus-icons">check</i>
      </button>
    </div>
  `,
})
export class ApprovalStatusCellTemplateComponent {
  @Output() emitApprovalStatusValue: EventEmitter<any> = new EventEmitter();
  constructor() {}

  public approvalStatus(cell): void {
    cell.data.approvalStatus === 'Approved'
      ? (cell.data.approvalStatus = 'Not Approved')
      : (cell.data.approvalStatus = 'Approved');
    this.emitApprovalStatusValue.emit();
  }
}
