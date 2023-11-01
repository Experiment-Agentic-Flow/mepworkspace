import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { AddNewHeaderDialog, JobConfigurationModel, NewPropertyDialog, JobManagamentTabs } from '@hcworkspace/construction-content-portal/job-management/model';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, Subject } from 'rxjs';
import importedFileHeaders from './../../assets/json/jobConfigurationMock1.json';
import jobConfigMock1 from './../../assets/json/jobConfigurationMock1.json';
import jobConfigMock2 from './../../assets/json/jobConfigurationMock2.json';
import { custom } from 'devextreme/ui/dialog';
import { DialogFnsType } from '@hcworkspace/shared/legacy/util';
@Component({
  selector: 'mep-job-configuration',
  templateUrl: './job-configuration.component.html',
  styleUrls: ['./job-configuration.component.scss']
})

export class JobConfigurationComponent implements OnInit, CanComponentDeactivate {

  readonly translationBaseSelector = 'jobManagement';
  public importedFileHeaders: JobConfigurationModel[];
  public primaryKey: string;
  public mappedToValueCheck: boolean;
  public approvalStatusValueCheck: boolean;
  public userInputCount: number = 0;
  public suggestedMapCount: number = 0;
  public tabDisabled: boolean = true;
  public jobConfigurationData: JobConfigurationModel[];
  private unsubscribe = new Subject<void>();
  public isAddNewPropertyDialogVisible$: Observable<NewPropertyDialog>;
  public isAddNewHeaderDialogVisible$: Observable<AddNewHeaderDialog>;
  public tabs: any[];
  public breadcrumbList: Breadcrumb[] = [];
  public activeTab = JobManagamentTabs.JobConfiguration;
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
  public isConfigExists: boolean = false;

  constructor(private jobManagamentFacade: JobManagementFacade, private router: Router, private translocoService: TranslocoService ) { }

  ngOnInit(): void {
    this.assignDefaultData();
    this.onJobConfigPopulateData();
    this.loadTabs();
  }

  public onTabChange(event) {
    this.activeTab = event.detail;
  }

  public assignDefaultData():void {
    this.importedFileHeaders = importedFileHeaders;
    this.isAddNewPropertyDialogVisible$ = this.jobManagamentFacade.isAddNewPropertyDialogVisible$;
    this.isAddNewHeaderDialogVisible$ = this.jobManagamentFacade.isAddNewHeaderDialogVisible$;
    this.breadcrumbList = this.router.getCurrentNavigation()?.extras?.state?.breadCrumbs;
    if(!this.breadcrumbList) {
      this.breadcrumbList = JSON.parse(localStorage.getItem('breadCrumbs'));
    }
    this.isConfigExists =  JSON.parse(localStorage.getItem('configExists'));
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

  public onAddNewHeaderDialogOpen() {
    let newHeader: AddNewHeaderDialog = {
      flag: true,
      jobConfigData: this.jobConfigurationData,
      newHeaderData: this.jobConfigData
  };
    this.jobManagamentFacade.handleAddNewHeaderDialog(newHeader);
  }

  public ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  public disabledSubmitButton() {
   return this.primaryKey && this.mappedToValueCheck && this.approvalStatusValueCheck ? false : true;
  }

  public receiveMappedToValue(event: boolean){
    this.mappedToValueCheck = event;
  }

  public receiveApprovalStatusValue(event: boolean){
    this.approvalStatusValueCheck = event;
  }

  public onAddNewHeaderDialogClose() {
    let newHeader: AddNewHeaderDialog = {
      flag: false,
      newHeaderData: this.jobConfigData,
      jobConfigData: [],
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

  private loadTabs() {
    this.tabs = [
      {
        id: JobManagamentTabs.JobConfiguration,
        label: this.translocoService.translate(`jobManagement.jobConfiguration`),
        active: true
      },
      {
        id: JobManagamentTabs.JobConfigurationPreview,
        label: this.translocoService.translate(`jobManagement.jobConfigurationPreview`),
      }
    ]
  }

  public onJobConfigPopulateData() {
    if(this.isConfigExists) {
      this.jobConfigurationData = jobConfigMock2;
      this.primaryKey = "U.P.C";
    } else {
      this.jobConfigurationData = jobConfigMock1;
      this.primaryKey = null;
    }

    this.jobConfigurationData.forEach(el=> {
      switch(el.mapStatus) {
        case 'User Input':
          this.userInputCount++;
          break;
        case 'Suggested Map':
          this.suggestedMapCount++;
          break;
      }
    })
  }

  public canDeactivate() {
    const result = this.dialogFns
      .custom({
        title: this.translocoService.translate(`jobManagement.confirmation`),
        messageHtml: this.translocoService.translate(`jobManagement.exitScreenConfirmMessage`),
        buttons: [
          {
            text: this.translocoService.translate(`jobManagement.no`),
            elementAttr: { class: 'modal-blue-button' },
            onClick: () => {
              return false;
            },
          },
          {
            text: this.translocoService.translate(`jobManagement.yes`),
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
}
