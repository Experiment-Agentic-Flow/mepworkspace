import { Component, OnInit } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { custom } from 'devextreme/ui/dialog';
import { DialogFnsType } from '@hcworkspace/shared/legacy/util';
import manufacturerRequestMock from '../../assets/json/manufacturer-mock.json';
import { ApprovalStatusEnum } from '@hcworkspace/construction-content-portal/content-enhancement-request/model';

@Component({
  selector: 'mep-manufacturer-request',
  templateUrl: './manufacturer-request.component.html',
  styleUrls: ['./manufacturer-request.component.scss']
})
export class ManufacturerRequestComponent implements OnInit {
  readonly translationBaseSelector = 'contentEnhancementRequest';
  public approveButtonStatus: boolean = true;
  public manufacturerRequestData = [];
  public submitButtonStatus: boolean = true;
  public approvalStatusEnum = ApprovalStatusEnum;
  public dialogFns: DialogFnsType = { alert, custom };
  constructor( private translocoService: TranslocoService  ) { }

  ngOnInit(): void {
    this.onmanufacturerRequestPopulateData();
  }

  public onmanufacturerRequestPopulateData(){
    this.manufacturerRequestData = manufacturerRequestMock;
  }

  public approvalStatus(cell, i): void {
    cell.data.status[i].state === ApprovalStatusEnum.Approved
      ? (cell.data.status[i].state = ApprovalStatusEnum.NotApproved)
      : (cell.data.status[i].state = ApprovalStatusEnum.Approved);

      this.submitButtonStatus = false;
      this.manufacturerRequestData.filter(res=>{
        res.status.filter(r=>{
          if(r.state === ApprovalStatusEnum.NotApproved){
            this.submitButtonStatus = true;
            return
          }
        })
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

  public getNotApprovedStatusClass(value: string) {
    return (value === this.approvalStatusEnum.NotApproved) ? 'close-icon-reject' : 'close-icon';
  } 

  public getApprovedStatusClass(value: string) {
    return (value === this.approvalStatusEnum.Approved) ? 'check-icon-approve' : 'check-icon';
  } 
}
