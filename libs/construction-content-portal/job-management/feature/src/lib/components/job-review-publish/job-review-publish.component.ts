import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';
import { TranslocoService } from '@ngneat/transloco';
import jobReviewPublicMock from '../../assets/json/jobReviewPublicMock.json';
import { custom } from 'devextreme/ui/dialog';
import { DialogFnsType } from '@hcworkspace/shared/legacy/util';
import { ApprovalStatusEnum, JobReviewPublishModel } from '@hcworkspace/construction-content-portal/job-management/model';
@Component({
  selector: 'mep-job-review-publish',
  templateUrl: './job-review-publish.component.html',
  styleUrls: ['./job-review-publish.component.scss']
})

export class JobReviewPublishComponent implements OnInit, CanComponentDeactivate {
  readonly translationBaseSelector = 'jobManagement';
  public jobReviewPublishData: JobReviewPublishModel[];
  public primaryKey: string;
  public priceEffectiveDate: Date;
  public tabDisabled: boolean = true;
  public approveButtonStatus: boolean = true;
  public breadcrumbList: Breadcrumb[] = [];
  public dialogFns: DialogFnsType = { alert, custom };

  constructor(private router: Router, private translocoService: TranslocoService ) { }

  ngOnInit(): void {
    this.assignDefaultData()
    this.onJobConfigReviewPopulateData();
    //this.receiveApprovalStatusValue();
  }

  public assignDefaultData():void {
    // Using static values until API's are ready..
    this.primaryKey = "UPC";
    this.priceEffectiveDate = new Date();
    this.breadcrumbList = this.router.getCurrentNavigation()?.extras?.state?.breadCrumbs;
    if(!this.breadcrumbList) {
      this.breadcrumbList = JSON.parse(localStorage.getItem('breadCrumbs'));
    }
  }

  // Downloading some sample file until backend is ready
  public downloadSourceFile(){
    const link = document.createElement('a');
    link.setAttribute('target', '_blank');
    link.setAttribute('href', '');
    link.setAttribute('download', `sample.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  // public receiveApprovalStatusValue() {
  //   this.approveButtonStatus = false;
  //   this.jobReviewPublishData.filter(res=>{
  //     if(res.approvalStatus === ApprovalStatusEnum.NotApproved){
  //       this.approveButtonStatus = true;
  //       return;
  //     }
  //   })
  // }

  private onJobConfigReviewPopulateData(){
    this.jobReviewPublishData = jobReviewPublicMock;
  }
  
  public canDeactivate() {
    const result = this.dialogFns
      .custom({
        title: this.translocoService.translate(`jobManagement.confirmation`),
        messageHtml: this.translocoService.translate(`jobManagement.exitScreenConfirmMessage`),
        buttons: [
          {
            text: this.translocoService.translate(`jobManagement.yes`),
            elementAttr: { class: 'modal-blue-button' },
            onClick: () => {
              return true;
            },
          },
          {
            text: this.translocoService.translate(`jobManagement.no`),
            onClick: () => {
              return false;
            },
          },
        ],
        showTitle: true,
      })
      .show();
    return result.then((dialogResult) => {
      return dialogResult;
    });
  }

  public approvalStatus(cell, i): void {
    cell.data.status[i].state === ApprovalStatusEnum.Approved
      ? (cell.data.status[i].state = ApprovalStatusEnum.NotApproved)
      : (cell.data.status[i].state = ApprovalStatusEnum.Approved);

      this.approveButtonStatus = false;
      this.jobReviewPublishData.filter(res=>{
        res.status.filter(r=>{
          if(r.state === 'Not Approved'){
            this.approveButtonStatus = true;
            return
          }
        })
      })

  }

}
