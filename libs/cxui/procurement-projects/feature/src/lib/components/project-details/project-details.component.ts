import { Component, Input, OnInit } from '@angular/core';
import { ProjectDetailsModel } from '@hcworkspace/cxui/procurement-projects/model';

@Component({
  selector: 'mep-project-details',
  templateUrl: './project-details.component.html',
  styleUrls: ['./project-details.component.scss'],
})
export class ProjectDetailsComponent implements OnInit {
  @Input() projectDetails: ProjectDetailsModel;
  constructor() {}

  ngOnInit(): void {}
}
