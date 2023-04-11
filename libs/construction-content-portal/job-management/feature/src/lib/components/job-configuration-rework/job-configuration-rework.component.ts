import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { JobConfigurationModel, AddNewHeaderDialog, ApprovalStatusEnum, JobManagamentTabs, NewPropertyDialog } from '@hcworkspace/construction-content-portal/job-management/model';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, Subject } from 'rxjs';
import jobConfigReWorkMock1 from './../../assets/json/jobConfigurationReworkMock1.json';
import { custom } from 'devextreme/ui/dialog';
import { DialogFnsType } from '@hcworkspace/shared/legacy/util';

@Component({
  selector: 'mep-job-configuration-rework',
  templateUrl: './job-configuration-rework.component.html',
  styleUrls: ['./job-configuration-rework.component.scss'],
})
export class JobConfigurationReworkComponent implements OnInit, CanComponentDeactivate {
  readonly translationBaseSelector = 'jobManagement';
  public importedHeadersCount: number;
  public jobConfigReworkData: JobConfigurationModel[];
  public reSubmitButtonStatus: boolean = true;
  private unsubscribe = new Subject<void>();
  public tabDisabled: boolean = true;
  public tabs: any[];
  public activeTab = JobManagamentTabs.JobConfigurationRework;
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
  public dialogFns: DialogFnsType = { alert, custom };

  constructor(
    private jobManagamentFacade: JobManagementFacade,
    private router: Router,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    this.assignDefaultData();
    this.onJobConfigReworkPopulateData();
    this.receiveApprovalStatusValue();
    this.loadTabs();
  }

  public assignDefaultData():void {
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
      newHeaderData: this.jobConfigData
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
        label: this.translocoService.translate(`jobManagement.headerMappingAndBusinessRework`),
        active: true
      },
      {
        id: JobManagamentTabs.JobConfigurationPreview,
        label: this.translocoService.translate(`jobManagement.jobConfigurationPreview`),
      }
    ]
  }

  private onJobConfigReworkPopulateData() {
    this.jobConfigReworkData = jobConfigReWorkMock1;
  }
  public canDeactivate() {
    const result = this.dialogFns
      .custom({
        title: this.translocoService.translate(`jobManagement.confirmation`),
        messageHtml: this.translocoService.translate(`jobManagement.exitScreenConfirmMessage`),
        buttons: [
          {
            text: this.translocoService.translate(`jobManagement.no`),
            onClick: () => {
              return false;
            },
          },
          {
            text: this.translocoService.translate(`jobManagement.yes`),
            elementAttr: { class: 'modal-delete-button' },
            onClick: () => {
              return true;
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
}
