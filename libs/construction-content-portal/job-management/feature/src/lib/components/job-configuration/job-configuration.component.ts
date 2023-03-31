import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { AddNewHeaderDialog, JobConfigurationModel, DialogNameEnum, NewPropertyDialog } from '@hcworkspace/construction-content-portal/job-management/model';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import importedFileHeaders from './../../assets/json/jobConfigurationMock1.json';
@Component({
  selector: 'mep-job-configuration',
  templateUrl: './job-configuration.component.html',
  styleUrls: ['./job-configuration.component.scss']
})

export class JobConfigurationComponent implements OnInit {

  readonly translationBaseSelector = 'jobManagement';
  public importedFileHeaders: JobConfigurationModel[];
  public primaryKey: string;
  public priceEffectiveDate: Date;
  public mappedToValueCheck: boolean;
  public approvalStatusValueCheck: boolean;
  public userInputCount: number = 0;
  public suggestedMapCount: number = 0;
  public tabDisabled: boolean = true;
  public jobConfigurationData: JobConfigurationModel[];
  private unsubscribe = new Subject<void>();
  public isAddNewPropertyDialogVisible$: Observable<NewPropertyDialog>;
  tabs: any[];
  public breadcrumbList: Breadcrumb[] = [];

    // public breadcrumbList: Breadcrumb[] = [];
    // breadcrumbList = [
    //   {
    //     name: 'job configuration',
    //     path: '/jobManagement',
    //   },
    //   {
    //     name: 'child',
    //     path: '',
    //   },
    // ]

  constructor(private jobManagamentFacade: JobManagementFacade, private router: Router) { }

  ngOnInit(): void {
    this.onJobConfigPopulateData();
    this.importedFileHeaders = importedFileHeaders;
    this.isAddNewPropertyDialogVisible$ = this.jobManagamentFacade.isAddNewPropertyDialogVisible$;
    this.tabs = [
      {
        id: "Job Configuration",
        label: "Job Configuration",
        active: true
      },
      {
        id: "Job Configuration Preview",
        label: "Job Configuration Preview",
      }
    ]
    this.breadcrumbList = this.router.getCurrentNavigation()?.extras?.state?.breadCrumbs;
    if(!this.breadcrumbList) {
      this.breadcrumbList = JSON.parse(localStorage.getItem('breadCrumbs'));
    }
  }

  activeTab = 'Job Configuration';

  onTabChange(event) {
    this.activeTab = "Job Configuration Preview";
  }

  public onJobConfigDialogClose(): void {
    let confirmDialogObj = {
      flag: true,
      parentName: DialogNameEnum.JobConfig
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

  public onAddNewHeaderDialogOpen() {
    let newHeader: AddNewHeaderDialog = {
      flag: true,
      jobConfigData: this.jobConfigurationData,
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

  public ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  public disabledSubmitButton() {
   return this.priceEffectiveDate && this.primaryKey && this.mappedToValueCheck && this.approvalStatusValueCheck ? false : true;
  }

  public receiveMappedToValue(event: boolean){
    this.mappedToValueCheck = event;
  }

  public receiveApprovalStatusValue(event: boolean){
    this.approvalStatusValueCheck = event;
  }

  private onJobConfigPopulateData() {
    this.jobManagamentFacade.isJobConfigDialogVisible$.pipe(takeUntil(this.unsubscribe)).subscribe(res=>{
      this.jobConfigurationData = res.jobConfigData;
      res.jobConfigData.forEach(el=> {
        switch(el.mapStatus) {
          case 'User Input':
            this.userInputCount++;
            break;
          case 'Suggested Map':
            this.suggestedMapCount++;
            break;
        }
      })
    })
  }
}
