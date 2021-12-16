import { Component, OnInit } from '@angular/core';
import { CxuiProcurementProjectsDetails } from '@hcworkspace/cxui/procurement-projects/model';

@Component({
  selector: 'mep-cxui-projects-details',
  templateUrl: './projects-details.component.html',
  styleUrls: ['./projects-details.component.scss']
})
export class ProjectsDetailsComponent implements OnInit {
  projectsDetails: CxuiProcurementProjectsDetails
  constructor() { }

  ngOnInit(): void {
  }

}
