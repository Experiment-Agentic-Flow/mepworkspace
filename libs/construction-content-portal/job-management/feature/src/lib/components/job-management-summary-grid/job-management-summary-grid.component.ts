import { Component, OnInit } from '@angular/core';
import { AssigneeListModel, JobsModel } from '@hcworkspace/construction-content-portal/job-management/model';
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
  public statusList = [
    'Approved',
    'Rules Configuration',
    'Header Configuration',
    'Job Configuration',
    'Final Approval',
  ];
  public propertyGroupList = [
    'Reference IDs',
    'Core Properties',
    'Pricing',
    'Attribution',
    'Specifications',
    'Extention Document',
  ];
  public assigneeList: AssigneeListModel[];
  public jobs: JobsModel[];
  public popupVisible: boolean = false;

  constructor() {}

  ngOnInit(): void {
    this.getJobs();
  }

  // Using mock data until services are ready...
  public getJobs() {
    this.jobs = jobsList;
    this.assigneeList = assigneeMockData;
  }

  public onJobImport(){
    this.popupVisible = true;
  }
}
