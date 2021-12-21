import { Component, OnInit } from '@angular/core';
import { CxuiProcurementProjectsDetails } from '@hcworkspace/cxui/procurement-projects/model';

@Component({
  selector: 'mep-cxui-projects-details',
  templateUrl: './projects-details.component.html',
  styleUrls: ['./projects-details.component.scss'],
})
export class ProjectsDetailsComponent implements OnInit {
  projectsDetails: CxuiProcurementProjectsDetails;
  constructor() {}

  ngOnInit(): void {
    this.projectsDetails = {
      projectId: 'projectId',
      projectName: 'Project Name',
      startDate: new Date('2021-12-16'),
      completionDate: new Date('2021-12-17'),
      createdOn: new Date('2021-12-18'),
      createdBy: 'created by',
      projectManager: 'Project Manager',
      estimator: 'estimator',
      accountingId: 'accountingId',
      internalId: 'internalId',
      address: 'address',
    };
  }
}
