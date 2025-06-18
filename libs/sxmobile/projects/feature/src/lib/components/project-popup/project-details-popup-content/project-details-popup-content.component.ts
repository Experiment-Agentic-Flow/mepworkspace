import { Component, Input } from '@angular/core';
import { ProcurementProject } from '@hcworkspace/sxmobile/shared/model';

@Component({
  selector: 'mep-project-details-popup-content',
  templateUrl: './project-details-popup-content.component.html',
  styleUrl: './project-details-popup-content.component.scss',
})
export class ProjectDetailsPopupContentComponent {
  @Input() project: ProcurementProject;
}
