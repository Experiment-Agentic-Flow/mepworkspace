import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { JobConfigurationModel, AddNewHeaderDialog, DialogNameEnum, ApprovalStatusEnum, JobManagamentTabs, NewPropertyDialog } from '@hcworkspace/construction-content-portal/job-management/model';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import jobConfigReWorkMock1 from './../../assets/json/jobConfigurationReworkMock1.json';


@Component({
  selector: 'mep-job-configuration-rework',
  templateUrl: './job-configuration-rework.component.html',
  styleUrls: ['./job-configuration-rework.component.scss'],
})
export class JobConfigurationReworkComponent implements OnInit {
  readonly translationBaseSelector = 'jobManagement';
  public importedHeadersCount: number;
  public jobConfigReworkData: JobConfigurationModel[];
  public reSubmitButtonStatus: boolean = true;
  private unsubscribe = new Subject<void>();
  public tabDisabled: boolean = true;
  public tabs: any[];
  public activeTab = 'Header Mapping And Business Rule Rework';
  public breadcrumbList: Breadcrumb[] = [];
  public isAddNewPropertyDialogVisible$: Observable<NewPropertyDialog>;
  public isAddNewHeaderDialogVisible$: Observable<AddNewHeaderDialog>;
  public isToastVisibleFlag = false;
  public jobConfigData: JobConfigurationModel = {
    id: null,
    importedFileHeader: null,
    sampleValue: null,
    mappedTo: null,
    businessRule: null,
    notes: null,
    mapStatus: null,
    approvalStatus: null,
  };
  constructor(private jobManagamentFacade: JobManagementFacade, private router: Router) {}

  ngOnInit(): void {
    this.onJobConfigReworkPopulateData();
    this.receiveApprovalStatusValue();
    this.loadTabs();
    this.isAddNewPropertyDialogVisible$ = this.jobManagamentFacade.isAddNewPropertyDialogVisible$;
    this.isAddNewHeaderDialogVisible$ = this.jobManagamentFacade.isAddNewHeaderDialogVisible$;

    this.breadcrumbList = this.router.getCurrentNavigation()?.extras?.state?.breadCrumbs;
    if(!this.breadcrumbList) {
      this.breadcrumbList = JSON.parse(localStorage.getItem('breadCrumbs'));
    }
  }

  public onTabChange(event) {
    this.activeTab = event.detail;
  }

  // public onJobConfigReworkDialogClose() {
  //   let confirmDialogObj = {
  //     flag: true,
  //     parentName: DialogNameEnum.JobConfigurationRework
  //   }
  //   this.jobManagamentFacade.handleConfirmationDialog(confirmDialogObj);

  // }

  public ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  // Downloading some sample file until backend is ready
  public downloadSourceFile() {
    const link = document.createElement('a');
    link.setAttribute('target', '_blank');
    link.setAttribute('href', '');
    link.setAttribute('download', `sample.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  // Using static toaster until API's are ready
  public isToastVisible(eve: boolean) {
    this.isToastVisibleFlag = eve;
  }

  public onAddNewHeaderDialogOpen() {
    let newHeader: AddNewHeaderDialog = {
      flag: true,
      jobConfigData: this.jobConfigReworkData,
      newHeaderData: {
        id: null,
        importedFileHeader: null,
        sampleValue: null,
        mappedTo: null,
        businessRule: null,
        notes: null,
        mapStatus: null,
        approvalStatus: null
    }
  };
    this.jobManagamentFacade.handleAddNewHeaderDialog(newHeader);
  }

  public onAddNewPropertyDialogClose() {
    let newPropertyDialog: NewPropertyDialog = {
      flag: false,
      jobConfigData: this.jobConfigData,
    };
    this.jobManagamentFacade.handleAddNewPropertyDialog(newPropertyDialog);
  }

  public onAddNewHeaderDialogClose() {
    let newHeader: AddNewHeaderDialog = {
      flag: false,
      newHeaderData: this.jobConfigData,
      jobConfigData: [],
    };
    this.jobManagamentFacade.handleAddNewHeaderDialog(newHeader);
  }

  public receiveApprovalStatusValue() {
    this.reSubmitButtonStatus = false;
    this.jobConfigReworkData.filter(res=>{
      if(res.approvalStatus === ApprovalStatusEnum.NotApproved){
        this.reSubmitButtonStatus = true;
        return;
      }
    })
  }

  private loadTabs() {
    this.tabs = [
      {
        id: JobManagamentTabs.JobConfigurationRework,
        label: JobManagamentTabs.JobConfigurationRework,
        active: true
      },
      {
        id: JobManagamentTabs.JobConfigurationPreview,
        label: JobManagamentTabs.JobConfigurationPreview,
      }
    ]
  }


  private onJobConfigReworkPopulateData() {
    this.jobConfigReworkData = jobConfigReWorkMock1;
    // this.jobManagamentFacade.isJobConfigReworkDialogVisible$.pipe(takeUntil(this.unsubscribe)).subscribe((res) => {
    //   this.jobConfigReworkData = res.jobConfigData;
    //   this.importedHeadersCount = res.jobConfigData.length;
    // });
  }
}
