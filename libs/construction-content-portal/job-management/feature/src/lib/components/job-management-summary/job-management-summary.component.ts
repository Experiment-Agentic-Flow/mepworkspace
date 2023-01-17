import { Component, OnInit } from '@angular/core';
import { Observable, of } from 'rxjs';
import { assigneeListModel, JobSummaryModel } from '@hcworkspace/construction-content-portal/job-management/model';
import { TranslocoService } from '@ngneat/transloco';
import jobsMockData from './../../assets/json/job-summary-mock-data.json';
import assigneeMockData from './../../assets/json/assigneeList.json';

@Component({
  selector: 'mep-job-management-summary',
  templateUrl: './job-management-summary.component.html',
  styleUrls: ['./job-management-summary.component.scss'],
})
export class JobManagementSummaryComponent implements OnInit {
  public prioritiesList = ["High", "Low", "Medium"];
  public jobMangement$: Observable<JobSummaryModel[]>;
  public assigneeList: assigneeListModel[];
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
