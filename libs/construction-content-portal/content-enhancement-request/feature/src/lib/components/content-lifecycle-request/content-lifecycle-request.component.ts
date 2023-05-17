import { Component, OnInit } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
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
      if (val.status !== ApprovalStatusEnum.Approved ) {
        this.submitButtonStatus = true;
        return;
      }
    })
  }

}
