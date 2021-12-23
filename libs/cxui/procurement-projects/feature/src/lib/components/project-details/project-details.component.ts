import { Component, OnInit } from '@angular/core';
import { CxuiProcurementProjectDetails } from '@hcworkspace/cxui/procurement-projects/model';

@Component({
  selector: 'mep-cxui-project-details',
  templateUrl: './project-details.component.html',
  styleUrls: ['./project-details.component.scss'],
})
export class ProjectDetailsComponent implements OnInit {
  projectDetails: CxuiProcurementProjectDetails;
  constructor() {}

  ngOnInit(): void {
    this.projectDetails = {
      projectId: 'mocked projectId',
      projectName: 'Mocked Project Name',
      startDate: new Date('2021-12-16'),
      completionDate: new Date('2021-12-17'),
      createdOn: new Date('2021-12-18'),
      createdBy: 'mocked created by',
      projectManager: 'Mocked Project Manager',
      estimator: 'mocked estimator',
      accountingId: 'mocked accountingId',
      internalId: 'mocked internalId',
      address: 'mocked address',
    };
  }
}
