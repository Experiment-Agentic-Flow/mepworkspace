import { JobConfigDialog } from './../../../../../model/src/lib/models/job-config-dialog.model';
import { JobManagementFacade } from './../../../../../data-access/src/lib/+state/job-management.facade';
import { Component, OnInit } from '@angular/core';
import { AssigneeListModel, JobsModel, NewPropertyDialog } from '@hcworkspace/construction-content-portal/job-management/model';
import { Observable } from 'rxjs';
import assigneeMockData from './../../assets/json/assigneeList.json';
import jobsList from './../../assets/json/job-summary.json';
@Component({
  selector: 'mep-job-management-summary-grid',
  templateUrl: './job-management-summary-grid.component.html',
  styleUrls: ['./job-management-summary-grid.component.scss'],
})
export class JobManagementSummaryGridComponent implements OnInit {
  readonly translationBaseSelector = 'jobManagement.jobManagementSummary';
  public prioritiesList = ['High', 'Low', 'Medium'];
  public assigneeList: AssigneeListModel[];
  public jobs: JobsModel[];
  public isJobImportDialogVisible$: Observable<boolean>;
  public isAddNewMfrDialogVisible$: Observable<boolean>;
  public isJobConfigDialogVisible$: Observable<JobConfigDialog>;
  public isAddNewHeaderDialogVisible$: Observable<boolean>;
  public isAddNewPropertyDialogVisible$: Observable<NewPropertyDialog>;
  public isToastVisibleFlag = false;

  constructor( private jobManagamentFacade: JobManagementFacade) {}

  ngOnInit(): void {
    this.getJobs();
    this.isJobImportDialogVisible$ = this.jobManagamentFacade.isJobImportDialogVisible$;
    this.isAddNewMfrDialogVisible$ = this.jobManagamentFacade.isAddNewMfrDialogVisible$;
    this.isJobConfigDialogVisible$ = this.jobManagamentFacade.isJobConfigDialogVisible$;
    this.isAddNewHeaderDialogVisible$ = this.jobManagamentFacade.isAddNewHeaderDialogVisible$;
    this.isAddNewPropertyDialogVisible$ = this.jobManagamentFacade.isAddNewPropertyDialogVisible$;
  }

  // Using mock data until services are ready...
  public getJobs() {
    this.jobs = jobsList;
    this.assigneeList = assigneeMockData;
  }

  public onJobImportDialogOpen(){
    this.jobManagamentFacade.handleJobImportDialog(true);
  }

  public onJobImportDialogClose() {
    this.jobManagamentFacade.handleJobImportDialog(false);
  }

  public onAddNewMfrDialogClose(){
    this.jobManagamentFacade.handleAddNewMfrDialog(false);
  }

  public onJobConfigDialogOpen(mfrName: string) {
    const onJobConfigDialogOpen = {
      name: mfrName,
      flag: true
    }
    this.jobManagamentFacade.handleJobConfigDialog(onJobConfigDialogOpen);
  }

  public onJobConfigDialogClose() {
    const onJobConfigDialogOpen = {
      name: "",
      flag: false
    }
    this.jobManagamentFacade.handleJobConfigDialog(onJobConfigDialogOpen);
  }

  public onAddNewHeaderDialogClose() {
    this.jobManagamentFacade.handleAddNewHeaderDialog(false);
  }

  public onAddNewPropertyDialogClose() {
    let obj = {
      selectedIndex: null,
      flag: false
    }
    this.jobManagamentFacade.handleAddNewPropertyDialog(obj);
  }

  // Using static toaster until API's are ready
  public isToastVisible(eve: boolean) {
    this.isToastVisibleFlag = eve;
  }
}
