import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { ApprovalStatusEnum, DialogNameEnum, JobConfigurationModel, JobConfigurationReviewModel, JobManagamentTabs } from '@hcworkspace/construction-content-portal/job-management/model';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import importedFileHeaders from './../../assets/json/jobConfigurationMock1.json';
import jobConfigReviewMock1 from './../../assets/json/jobConfigurationReviewMock1.json';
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
  public breadcrumbList: Breadcrumb[] = [];
  public tabs: any[];
  public activeTab = 'Header Mapping And Business Rule Review';

  private unsubscribe = new Subject<void>();

  constructor(private jobManagamentFacade: JobManagementFacade, private router: Router) { }

  ngOnInit(): void {
    this.onJobConfigReviewPopulateData();
    this.importedFileHeaders = importedFileHeaders;
    this.receiveApprovalStatusValue();
    this.loadTabs();

    this.breadcrumbList = this.router.getCurrentNavigation()?.extras?.state?.breadCrumbs;
    if(!this.breadcrumbList) {
      this.breadcrumbList = JSON.parse(localStorage.getItem('breadCrumbs'));
    }

    // Using static values until API's are ready..
    this.primaryKey = "UPC";
    this.priceEffectiveDate = new Date();
  }

  public onTabChange(event) {
    this.activeTab = event.detail;
  }

  // public onJobConfigReviewDialogClose(): void {
  //   let confirmDialogObj = {
  //     flag: true,
  //     parentName: DialogNameEnum.JobConfigurationReview
  //   }
  //   this.jobManagamentFacade.handleConfirmationDialog(confirmDialogObj);
  // }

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

  private loadTabs() {
    this.tabs = [
      {
        id: JobManagamentTabs.JobConfigurationReview,
        label: JobManagamentTabs.JobConfigurationReview,
        active: true
      },
      {
        id: JobManagamentTabs.JobConfigurationPreview,
        label: JobManagamentTabs.JobConfigurationPreview,
      }
    ]
  }

  private onJobConfigReviewPopulateData(){
    this.jobConfigReviewData = jobConfigReviewMock1
    // this.jobManagamentFacade.isJobConfigReviewDialogVisible$.pipe(takeUntil(this.unsubscribe)).subscribe(res=>{
    //   this.jobConfigReviewData = res.jobConfigReviewData;
    //   this.importedHeadersCount = res.jobConfigReviewData.length;
    // });
  }

}
