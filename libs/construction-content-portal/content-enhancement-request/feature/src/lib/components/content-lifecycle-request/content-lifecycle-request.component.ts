import { Component, OnInit } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { custom } from 'devextreme/ui/dialog';
import { DialogFnsType } from '@hcworkspace/shared/legacy/util';
import contentLifeCycleRequestMock from './../../assets/json/content-lifecycle-mock.json';
import { ApprovalStatusEnum } from '@hcworkspace/construction-content-portal/content-enhancement-request/model';

@Component({
  selector: 'mep-content-lifecycle-request',
  templateUrl: './content-lifecycle-request.component.html',
  styleUrls: ['./content-lifecycle-request.component.scss']
})
export class ContentLifecycleRequestComponent implements OnInit {
  readonly translationBaseSelector = 'contentEnhancementRequest';
  public approveButtonStatus: boolean = true;
  public contentLifeCycleRequestData = [];
  public submitButtonStatus: boolean = true;
  public approvalStatusEnum = ApprovalStatusEnum;
  public dialogFns: DialogFnsType = { alert, custom };
  constructor(private translocoService: TranslocoService ) { }

  ngOnInit(): void {
   this.loadContentLifeCycleRequestData();
  }

  public loadContentLifeCycleRequestData(){
    this.contentLifeCycleRequestData = contentLifeCycleRequestMock;
  }

  public approvalStatus(cell, changesStatus): void {
    cell.data.status = cell.data.status === changesStatus ? '' : changesStatus;
    this.submitButtonStatus = false;
    this.contentLifeCycleRequestData.filter(val=>{
      if (val.status !== this.approvalStatusEnum.Approved ) {
        this.submitButtonStatus = true;
        return;
      }
    })
  }

  public canDeactivate() {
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

  public getBeforeAfterClass(value: string){
    return value !== '-' ? 'cell-color' : 'empty-cell';
  }

  public getNotApprovedStatusClass(value: string) {
    return (value === this.approvalStatusEnum.NotApproved) ? 'close-icon-reject' : 'close-icon';
  } 

  public getApprovedStatusClass(value: string) {
    return (value === this.approvalStatusEnum.Approved) ? 'check-icon-approve' : 'check-icon';
  } 
   
}
