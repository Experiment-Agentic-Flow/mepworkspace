import { Component, OnInit } from '@angular/core';
import { Observable, of } from 'rxjs';
import { JobSummaryModel } from '@hcworkspace/construction-content-portal/job-management/model';
import { TranslocoService } from '@ngneat/transloco';
import jobsMockData from './../../assets/json/job-summary-mock-data.json';
import assigneeMockData from './../../assets/json/assigneeList.json';

@Component({
  selector: 'mep-job-management-summary',
  templateUrl: './job-management-summary.component.html',
  styleUrls: ['./job-management-summary.component.scss'],
})
export class JobManagementSummaryComponent implements OnInit {
  public JMSGridHeaders: Array<any> = [
    {
      name: `${this.translocoService.translate('jobManagement.jobManagementSummary.jobName')}`,
      id: 'name',
    },
    {
      name: `${this.translocoService.translate('jobManagement.jobManagementSummary.mfrName')}`,
      id: 'mfrName',
    },
    {
      name: `${this.translocoService.translate('jobManagement.jobManagementSummary.status')}`,
      id: 'status',
    },
    {
      name: `${this.translocoService.translate('jobManagement.jobManagementSummary.priority')}`,
      id: 'priority',
    },
    {
      name: `${this.translocoService.translate('jobManagement.jobManagementSummary.assignee')}`,
      id: 'assignee',
    },
    {
      name: `${this.translocoService.translate('jobManagement.jobManagementSummary.uploadedDate')}`,
      id: 'uploadedDate',
    },
  ];
  public prioritiesList: Array<any> = [
    `${this.translocoService.translate('jobManagement.jobManagementSummary.high')}`,
    `${this.translocoService.translate('jobManagement.jobManagementSummary.medium')}`,
    `${this.translocoService.translate('jobManagement.jobManagementSummary.low')}`,
  ];
  public jobMangement$: Observable<JobSummaryModel> | any;
  public assigneeList: Array<any> | any;
  readonly translationBaseSelector = 'jobManagement.jobManagementSummary';

  constructor(private translocoService: TranslocoService) {}

  ngOnInit(): void {
    this.getJobs();
  }

  // Using mock data until services are ready...
  public getJobs() {
    this.jobMangement$ = of(jobsMockData);
    this.assigneeList = assigneeMockData;
  }

  public subJobDropdown(row: any): void {
    row.hasSubJobs = !row.hasSubJobs;
  }
}
