import { Component, Input } from '@angular/core';
import { ProcurementProject } from '@hcworkspace/sxmobile/projects/model';

@Component({
  selector: 'mep-project-item',
  templateUrl: './project-item.component.html',
  styleUrl: './project-item.component.scss',
})
export class ProjectItemComponent {
  @Input() project: ProcurementProject;

  constructor() {}
}
