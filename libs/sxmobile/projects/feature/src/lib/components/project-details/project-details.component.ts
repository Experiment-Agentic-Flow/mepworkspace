import { Component, Input } from '@angular/core';
import { ProcurementProject } from '@hcworkspace/sxmobile/projects/model';

@Component({
  selector: 'mep-project-details',
  templateUrl: './project-details.component.html',
  styleUrl: './project-details.component.scss',
})
export class ProjectDetailsComponent {
  @Input() project: ProcurementProject;
}
