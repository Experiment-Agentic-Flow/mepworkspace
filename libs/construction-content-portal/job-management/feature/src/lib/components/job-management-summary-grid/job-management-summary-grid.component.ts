import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import {
  AssigneeListModel,
  JobsModel,
  NewPropertyDialog,
  NewPropertyValueDialog,
  ConfirmationDialog,
  JobConfigDialog,
  JobTransformDialog,
  AddNewHeaderDialog,
  JobManagementStatus,
  DialogNameEnum,
  JobConfigReviewDialog,
  JobConfigReworkDialog,
  JobConfigurationModel,
  AttributeValueMappingDialog,
} from '@hcworkspace/construction-content-portal/job-management/model';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import assigneeMockData from './../../assets/json/assigneeList.json';
import jobsList from './../../assets/json/job-summary.json';
import jobConfigMock1 from './../../assets/json/jobConfigurationMock1.json';
import jobConfigMock2 from './../../assets/json/jobConfigurationMock2.json';
import jobConfigReviewMock1 from './../../assets/json/jobConfigurationReviewMock1.json';
import jobTransformMockData from './../../assets/json/jobTransformationMock1.json';
import jobConfigReWorkMock1 from './../../assets/json/jobConfigurationReworkMock1.json';
import attributeValueMappingMock from '../../assets/json/attributeValueMappingMock.json';
import { Router } from '@angular/router';
@Component({
  selector: 'mep-job-management-summary-grid',
  templateUrl: './job-management-summary-grid.component.html',
  styleUrls: ['./job-management-summary-grid.component.scss'],
})
export class JobManagementSummaryGridComponent implements OnInit, OnDestroy {
  readonly translationBaseSelector = 'jobManagement';
  public prioritiesList = ['High', 'Low', 'Medium'];
  public assigneeList: AssigneeListModel[];
  public jobs: JobsModel[];
  public isJobImportDialogVisible$: Observable<boolean>;
  public isAddNewMfrDialogVisible$: Observable<boolean>;
  public isConfirmationDialogVisible$: Observable<ConfirmationDialog>;
  //public isJobConfigDialogVisible$: Observable<JobConfigDialog>;
  //public isAddNewHeaderDialogVisible$: Observable<AddNewHeaderDialog>;
  //public isJobTransformDialogVisible$: Observable<JobTransformDialog>;
  //public isJobConfigReviewDialogVisible$: Observable<JobConfigReviewDialog>;
  //public isJobConfigReworkDialogVisible$: Observable<JobConfigReworkDialog>;
  //public isAttributeValueMappingDialogVisible$: Observable<AttributeValueMappingDialog>
  //public isAddNewPropertyValueDialogVisible$: Observable<NewPropertyValueDialog>
  public isToastVisibleFlag = false;
  public isConfigExistsFlag = false;
  public manufacturerName: string;
  private unsubscribe = new Subject<void>();
  public parentDialogName: string;

  public confirmDialogObj: ConfirmationDialog = {
    flag: false,
    parentName: '',
  };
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

  constructor(private jobManagamentFacade: JobManagementFacade, private router: Router,) {}

  ngOnInit(): void {
    this.getJobs();
    this.isJobImportDialogVisible$ = this.jobManagamentFacade.isJobImportDialogVisible$;
    this.isAddNewMfrDialogVisible$ = this.jobManagamentFacade.isAddNewMfrDialogVisible$;
    // this.isJobConfigDialogVisible$ = this.jobManagamentFacade.isJobConfigDialogVisible$;
    // this.isAddNewHeaderDialogVisible$ = this.jobManagamentFacade.isAddNewHeaderDialogVisible$;
    // this.isAddNewPropertyValueDialogVisible$ = this.jobManagamentFacade.isAddNewPropertyValueDialogVisible$;
    // this.isJobTransformDialogVisible$ = this.jobManagamentFacade.isJobTransformDialogVisible$;
    // this.isConfirmationDialogVisible$ = this.jobManagamentFacade.isConfirmationDialogVisible$;
    // this.isJobConfigReviewDialogVisible$ = this.jobManagamentFacade.isJobConfigReviewDialogVisible$;
    // this.isJobConfigReworkDialogVisible$ = this.jobManagamentFacade.isJobConfigReworkDialogVisible$;
    // this.isAttributeValueMappingDialogVisible$ = this.jobManagamentFacade.isAttributeValueMappingDialogVisible$;
  }

  // Using mock data until services are ready...
  public getJobs() {
    this.jobs = jobsList;
    this.assigneeList = assigneeMockData;
  }

  public onJobImportDialogOpen() {
    this.jobManagamentFacade.handleJobImportDialog(true);
  }

  public onDialogOpen(data) {
    // this.manufacturerName = data.parentName;
    // let onJobOpen;
    // switch (data.status) {
    //   case JobManagementStatus.HeaderMapping:
    //     onJobOpen = {
    //       name: data.name,
    //       flag: false,
    //       jobConfigData: jobConfigMock1,
    //     };
    //     this.jobManagamentFacade.handleJobConfigDialog(onJobOpen);
    //     const breadCrumbs = [
    //       {
    //         name: 'Job Configuration',
    //         path: '/jobManagement',
    //       },
    //       {
    //         name:  this.manufacturerName,
    //         path: '',
    //       },
    //     ]
    //     localStorage.setItem('breadCrumbs', JSON.stringify(breadCrumbs))
    //     this.router.navigate(['/jobManagement/jobConfiguration'], {
    //       state: {
    //         breadCrumbs: breadCrumbs,
    //       },
    //     })
    //     break;
    //   case JobManagementStatus.HeaderMappingApproved:
    //     this.isConfigExistsFlag = true;
    //     break;
    //   case JobManagementStatus.DerivedHeaderInProgress:
    //     onJobOpen = {
    //       name: this.manufacturerName,
    //       flag: true,
    //       jobTransformData: jobTransformMockData,
    //     };
    //     this.jobManagamentFacade.handleJobTransformDialog(onJobOpen);
    //     break;
    //   case JobManagementStatus.ConfigurationApprovalPending:
    //     onJobOpen = {
    //       name: data.name,
    //       flag: true,
    //       jobConfigReviewData: jobConfigReviewMock1,
    //     };
    //     this.jobManagamentFacade.handleJobConfigReviewDialog(onJobOpen);
    //     break;
    //   case JobManagementStatus.ConfigurationReworkRequired:
    //     onJobOpen = {
    //       name: data.name,
    //       flag: true,
    //       jobConfigData: jobConfigReWorkMock1,
    //     };
    //     this.jobManagamentFacade.handleJobConfigReworkDialog(onJobOpen);
    //     break;
    //   case JobManagementStatus.AttributeValueMapping:
    //     onJobOpen = {
    //       name: this.manufacturerName,
    //       flag: true,
    //       attributeValueData: attributeValueMappingMock
    //     };
    //     this.jobManagamentFacade.handleAttributeValueMappingDialog(onJobOpen);
    //     break;
    // }
  }
  public onJobNameClick(data) {
    this.manufacturerName = data.parentName;
    let onJobOpen;
    const breadCrumbs = [
      {
        name: 'Job Management',
        path: '/jobManagement',
      },
      {
        name:  this.manufacturerName,
        path: '',
      },
    ]
    switch (data.status) {
      case JobManagementStatus.HeaderMapping:
        localStorage.setItem('breadCrumbs', JSON.stringify(breadCrumbs))
        this.router.navigate(['/jobManagement/jobConfiguration'], {
          state: {
            breadCrumbs: breadCrumbs,
          },
        })
        break;
      case JobManagementStatus.HeaderMappingApproved:
        this.isConfigExistsFlag = true;
        break;
      case JobManagementStatus.DerivedHeaderInProgress:
        localStorage.setItem('breadCrumbs', JSON.stringify(breadCrumbs))
        this.router.navigate(['/jobManagement/jobTransformation'], {
          state: {
            breadCrumbs: breadCrumbs,
          },
        })
        // onJobOpen = {
        //   name: this.manufacturerName,
        //   flag: true,
        //   jobTransformData: jobTransformMockData,
        // };
        // this.jobManagamentFacade.handleJobTransformDialog(onJobOpen);
        break;
      case JobManagementStatus.ConfigurationApprovalPending:
        localStorage.setItem('breadCrumbs', JSON.stringify(breadCrumbs))
        this.router.navigate(['/jobManagement/jobConfigurationReview'], {
          state: {
            breadCrumbs: breadCrumbs,
          },
        })
        // onJobOpen = {
        //   name: data.name,
        //   flag: true,
        //   jobConfigReviewData: jobConfigReviewMock1,
        // };
        // this.jobManagamentFacade.handleJobConfigReviewDialog(onJobOpen);
        break;
      case JobManagementStatus.ConfigurationReworkRequired:
        localStorage.setItem('breadCrumbs', JSON.stringify(breadCrumbs))
        this.router.navigate(['/jobManagement/jobConfigurationRework'], {
          state: {
            breadCrumbs: breadCrumbs,
          },
        })
        // onJobOpen = {
        //   name: data.name,
        //   flag: true,
        //   jobConfigData: jobConfigReWorkMock1,
        // };
        // this.jobManagamentFacade.handleJobConfigReworkDialog(onJobOpen);
        break;
      case JobManagementStatus.AttributeValueMapping:
        localStorage.setItem('breadCrumbs', JSON.stringify(breadCrumbs))
        this.router.navigate(['/jobManagement/attributeValueMapping'], {
          state: {
            breadCrumbs: breadCrumbs,
          },
        })
        // onJobOpen = {
        //   name: this.manufacturerName,
        //   flag: true,
        //   attributeValueData: attributeValueMappingMock
        // };
        // this.jobManagamentFacade.handleAttributeValueMappingDialog(onJobOpen);
        break;
    }
  }

  public statusCheck(status: string) {
    switch (status) {
      case JobManagementStatus.HeaderMapping:
        return true;
      case JobManagementStatus.HeaderMappingApproved:
        return true;
      case JobManagementStatus.DerivedHeaderInProgress:
        return true;
      case JobManagementStatus.ConfigurationApprovalPending:
        return true;
      case JobManagementStatus.ConfigurationReworkRequired:
        return true;
      case JobManagementStatus.AttributeValueMapping:
        return true;
    }
  }

  public onConfigExistsDialogClose() {
    this.isConfigExistsFlag = false;
  }

  public onConfigExistsDialogOpen() {
    // const onJobConfigDialogOpen = {
    //   name: this.manufacturerName,
    //   flag: true,
    //   jobConfigData: jobConfigMock2,
    // };
    // this.jobManagamentFacade.handleJobConfigDialog(onJobConfigDialogOpen);
    // this.isConfigExistsFlag = false;
    const breadCrumbs = [
      {
        name: 'Job Management',
        path: '/jobManagement',
      },
      {
        name:  this.manufacturerName,
        path: '',
      },
    ]
    localStorage.setItem('breadCrumbs', JSON.stringify(breadCrumbs))
    this.router.navigate(['/jobManagement/jobConfiguration'], {
      state: {
        breadCrumbs: breadCrumbs,
      },
    })
  }

  // public onAddNewHeaderDialogClose() {
  //   let newHeader: AddNewHeaderDialog = {
  //     flag: false,
  //     newHeaderData: this.jobConfigData,
  //     jobConfigData: [],
  //   };
  //   this.jobManagamentFacade.handleAddNewHeaderDialog(newHeader);
  // }

  // public onAddNewPropertyDialogClose() {
  //   let newPropertyDialog: NewPropertyDialog = {
  //     flag: false,
  //     jobConfigData: this.jobConfigData,
  //   };
  //   this.jobManagamentFacade.handleAddNewPropertyDialog(newPropertyDialog);
  // }

  // public onAddNewPropertyValueDialogClose() {
  //   let newPropertyValueDialog: NewPropertyValueDialog = {
  //     flag: false,
  //     propertyValueData:{
  //       id: null,
  //       providedName: null,
  //       mappedTo: null,
  //       mapStatus: null
  //     }
  //   };
  //   this.jobManagamentFacade.handleAddNewPropertyValueDialog(newPropertyValueDialog);
  // }

  // public onAddNewPropertyValueDialogClose() {
  //   let newPropertyValueDialog: NewPropertyValueDialog = {
  //     flag: false,
  //     propertyValueData:{
  //       id: null,
  //       providedName: null,
  //       mappedTo: null,
  //       mapStatus: null
  //     }
  //   };
  //   this.jobManagamentFacade.handleAddNewPropertyValueDialog(newPropertyValueDialog);
  // }

  public onConfirmDialogYes() {
    this.isConfirmationDialogVisible$.pipe(takeUntil(this.unsubscribe)).subscribe((res) => {
      this.parentDialogName = res.parentName;
    });

    switch (this.parentDialogName) {
      case DialogNameEnum.JobImport:
        this.jobManagamentFacade.handleJobImportDialog(false);
      case DialogNameEnum.AddNewMfr:
        this.jobManagamentFacade.handleAddNewMfrDialog(false);
    //   case DialogNameEnum.JobConfig:
    //     const onJobConfigDialogClose = {
    //       name: '',
    //       flag: false,
    //       jobConfigData: [],
    //     };
    //     this.jobManagamentFacade.handleJobConfigDialog(onJobConfigDialogClose);
    //   case DialogNameEnum.JobTransformation:
    //     const onJobTransformDialogClose = {
    //       name: '',
    //       flag: false,
    //       jobTransformData: [],
    //     };
    //     this.jobManagamentFacade.handleJobTransformDialog(onJobTransformDialogClose);
    //   case DialogNameEnum.JobConfigurationReview:
    //     const onJobConfigReviewDialogClose = {
    //       name: '',
    //       flag: false,
    //       jobConfigReviewData: [],
    //     };
    //     this.jobManagamentFacade.handleJobConfigReviewDialog(onJobConfigReviewDialogClose);
    //   case DialogNameEnum.JobConfigurationRework:
    //     const onJobConfigReworkDialogClose = {
    //       name: '',
    //       flag: false,
    //       jobConfigData: [],
    //     };
    //     this.jobManagamentFacade.handleJobConfigReworkDialog(onJobConfigReworkDialogClose);
    //   case DialogNameEnum.AttributeValueMapping:
    //     const onAttributeValueMappingClose = {
    //       name: '',
    //       flag: false,
    //       attributeValueData: [],
    //     };
    //     this.jobManagamentFacade.handleAttributeValueMappingDialog(onAttributeValueMappingClose);
    }

    setTimeout(() => {
      this.jobManagamentFacade.handleConfirmationDialog(this.confirmDialogObj);
    }, 100);
  }

  public onConfirmDialogNo() {
    this.jobManagamentFacade.handleConfirmationDialog(this.confirmDialogObj);
  }

  public ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
