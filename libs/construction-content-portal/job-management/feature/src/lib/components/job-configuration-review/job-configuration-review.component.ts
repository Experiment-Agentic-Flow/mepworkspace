import { Component, OnInit } from '@angular/core';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { ApprovalStatusEnum, DialogNameEnum, JobConfigurationModel, JobConfigurationReviewModel } from '@hcworkspace/construction-content-portal/job-management/model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import importedFileHeaders from './../../assets/json/jobConfigurationMock1.json';
@Component({
  selector: 'mep-job-configuration-review',
  templateUrl: './job-configuration-review.component.html',
  styleUrls: ['./job-configuration-review.component.scss']
})

export class JobConfigurationReviewComponent implements OnInit {

  readonly translationBaseSelector = 'jobManagement';
  public importedFileHeaders: JobConfigurationModel[];
  public jobConfigReviewData: JobConfigurationReviewModel[];
  public importedHeadersCount: any;
  public primaryKey: string;
  public priceEffectiveDate: Date;
  public tabDisabled: boolean = true;
  public approveButtonStatus: boolean = true;
  private unsubscribe = new Subject<void>();

  constructor(private jobManagamentFacade: JobManagementFacade) { }

  ngOnInit(): void {
    this.onJobConfigReviewPopulateData();
    this.importedFileHeaders = importedFileHeaders;
    this.receiveApprovalStatusValue();
    
    // Using static values until API's are ready..
    this.primaryKey = "UPC";
    this.priceEffectiveDate = new Date();
  }

  public onJobConfigReviewDialogClose(): void {
    let confirmDialogObj = {
      flag: true,
      parentName: DialogNameEnum.JobConfigurationReview
    }
    this.jobManagamentFacade.handleConfirmationDialog(confirmDialogObj);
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

  public receiveApprovalStatusValue() {
    this.approveButtonStatus = false;
    this.jobConfigReviewData.filter(res=>{
      if(res.approvalStatus === ApprovalStatusEnum.NotApproved){
        this.approveButtonStatus = true;
        return;
      }
    })
  }

  public ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  private onJobConfigReviewPopulateData(){
    // this.jobManagamentFacade.isJobConfigReviewDialogVisible$.pipe(takeUntil(this.unsubscribe)).subscribe(res=>{
    //   this.jobConfigReviewData = res.jobConfigReviewData;
    //   this.importedHeadersCount = res.jobConfigReviewData.length;
    // });
  }

}
