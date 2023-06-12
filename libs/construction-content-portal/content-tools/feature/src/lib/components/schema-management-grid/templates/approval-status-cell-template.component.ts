import { Component, EventEmitter, Output } from '@angular/core';
import { ApprovalStatusEnum } from '@hcworkspace/construction-content-portal/content-tools/model';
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
        id="notApproveBtn"
        [ngClass]="cell.data.approvalStatus === approvalStatusEnum.NotApproved ? 'close-icon-reject' : 'close-icon'"
        (click)="approvalStatus(cell, approvalStatusEnum.NotApproved)"
      >
        <i class="modus-icons">close</i>
      </button>
      <button
        id="approveBtn"
        [ngClass]="cell.data.approvalStatus === approvalStatusEnum.Approved ? 'check-icon-approve' : 'check-icon'"
        (click)="approvalStatus(cell, approvalStatusEnum.Approved)"
      >
        <i class="modus-icons">check</i>
      </button>
    </div>
  `,
})
export class ApprovalStatusCellTemplateComponent {
  @Output() emitApprovalStatusValue: EventEmitter<any> = new EventEmitter();
  public approvalStatusEnum = ApprovalStatusEnum;

  constructor() {}

  public approvalStatus(cell, status: string): void {
    cell.data.approvalStatus === ApprovalStatusEnum.PendingApproval
      ? (cell.data.approvalStatus = status)
      : cell.data.approvalStatus === ApprovalStatusEnum.Approved
      ? (cell.data.approvalStatus = ApprovalStatusEnum.NotApproved)
      : (cell.data.approvalStatus = ApprovalStatusEnum.Approved);
    this.emitApprovalStatusValue.emit();
  }
}
