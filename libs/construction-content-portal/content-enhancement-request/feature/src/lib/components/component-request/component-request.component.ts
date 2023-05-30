import { Component, OnInit } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { custom } from 'devextreme/ui/dialog';
import { DialogFnsType } from '@hcworkspace/shared/legacy/util';
import componentRequestMock from '../../assets/json/component-request-mock.json';
import { ApprovalStatusEnum } from '@hcworkspace/construction-content-portal/content-enhancement-request/model';
@Component({
  selector: 'mep-component-request',
  templateUrl: './component-request.component.html',
  styleUrls: ['./component-request.component.scss']
})
export class ComponentRequestComponent implements OnInit {
  readonly translationBaseSelector = 'contentEnhancementRequest';
  public approveButtonStatus: boolean = true;
  public componentRequestDataSource = [];
  public submitButtonStatus: boolean = true;
  public approvalStatusEnum = ApprovalStatusEnum;
  public dialogFns: DialogFnsType = { alert, custom };
  constructor( private translocoService: TranslocoService  ) { }

  ngOnInit(): void {
    this.onComponentRequestPopulateData();
  }

  public onComponentRequestPopulateData(): void {
    this.componentRequestDataSource = componentRequestMock;
  }

  public approvalStatus(cell, i: number, status: string): void {
    cell.data.status[i].state === ApprovalStatusEnum.PendingApproval
    ? (cell.data.status[i].state = status)
    :  cell.data.status[i].state === ApprovalStatusEnum.Approved
    ? (cell.data.status[i].state = ApprovalStatusEnum.NotApproved)
    : (cell.data.status[i].state = ApprovalStatusEnum.Approved);
  }

  public canDeactivate(): void {
    const result = this.dialogFns
      .custom({
        title: this.translocoService.translate(`contentEnhancementRequest.confirmation`),
        messageHtml: this.translocoService.translate(`contentEnhancementRequest.exitScreenConfirmMessage`),
        buttons: [
          {
            text: this.translocoService.translate(`contentEnhancementRequest.no`),
            elementAttr: { class: 'modal-blue-button' },
            onClick: () => {
              return false;
            },
          },
          {
            text: this.translocoService.translate(`contentEnhancementRequest.yes`),
            onClick: () => {
              return true;
            },
          }
        ],
        showTitle: true,
      })
      .show();
    return result.then((dialogResult) => {
      return dialogResult;
    });
  }

  public getNotApprovedStatusClass(value: string) {
    return (value === this.approvalStatusEnum.NotApproved) ? 'close-icon-reject' : 'close-icon';
  }

  public getApprovedStatusClass(value: string) {
    return (value === this.approvalStatusEnum.Approved) ? 'check-icon-approve' : 'check-icon';
  }

}
