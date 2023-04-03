import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApprovalStatusEnum, JobConfigurationModel, JobConfigurationReviewModel, JobManagamentTabs } from '@hcworkspace/construction-content-portal/job-management/model';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { TranslocoService } from '@ngneat/transloco';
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

  constructor(private router: Router, private translocoService: TranslocoService ) { }

  ngOnInit(): void {
    this.assignDefaultData()
    this.onJobConfigReviewPopulateData();
    this.receiveApprovalStatusValue();
    this.loadTabs();
  }

  public assignDefaultData():void {
    // Using static values until API's are ready..
    this.primaryKey = "UPC";
    this.priceEffectiveDate = new Date();
    this.importedFileHeaders = importedFileHeaders;
    this.breadcrumbList = this.router.getCurrentNavigation()?.extras?.state?.breadCrumbs;
    if(!this.breadcrumbList) {
      this.breadcrumbList = JSON.parse(localStorage.getItem('breadCrumbs'));
    }
  }

  public onTabChange(event) {
    this.activeTab = event.detail;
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

  private loadTabs() {
    this.tabs = [
      {
        id: JobManagamentTabs.JobConfigurationReview,
        label: this.translocoService.translate(`jobManagement.headerMappingAndBusinessReview`),
        active: true
      },
      {
        id: JobManagamentTabs.JobConfigurationPreview,
        label: this.translocoService.translate(`jobManagement.jobConfigurationPreview`),
      }
    ]
  }

  private onJobConfigReviewPopulateData(){
    this.jobConfigReviewData = jobConfigReviewMock1;
  }
}
