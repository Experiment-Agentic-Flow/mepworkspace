import { Component, OnInit } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { custom } from 'devextreme/ui/dialog';
import { DialogFnsType } from '@hcworkspace/shared/legacy/util';
import propertyValueRequestMock from '../../assets/json/property-value-mock.json';
import { ApprovalStatusEnum } from '@hcworkspace/construction-content-portal/content-enhancement-request/model';

@Component({
  selector: 'mep-property-value-request',
  templateUrl: './property-value-request.component.html',
  styleUrls: ['./property-value-request.component.scss']
})
export class PropertyValueRequestComponent implements OnInit {
  readonly translationBaseSelector = 'contentEnhancementRequest';
  public approveButtonStatus: boolean = true;
  public propertyValueRequestData = [];
  public submitButtonStatus: boolean = true;
  public approvalStatusEnum = ApprovalStatusEnum;
  public dialogFns: DialogFnsType = { alert, custom };
  constructor( private translocoService: TranslocoService  ) { }

  ngOnInit(): void {
    this.onPropertyValueRequestPopulateData();
  }

  public onPropertyValueRequestPopulateData(){
    this.propertyValueRequestData = propertyValueRequestMock;
  }

  public approvalStatus(cell, i): void {
    cell.data.status[i].state === ApprovalStatusEnum.Approved
      ? (cell.data.status[i].state = ApprovalStatusEnum.NotApproved)
      : (cell.data.status[i].state = ApprovalStatusEnum.Approved);

      this.submitButtonStatus = false;
      this.propertyValueRequestData.filter(res=>{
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
