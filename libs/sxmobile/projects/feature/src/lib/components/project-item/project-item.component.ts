import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { ProcurementProject } from '@hcworkspace/sxmobile/shared/model';

@Component({
  selector: 'mep-project-item',
  templateUrl: './project-item.component.html',
  styleUrl: './project-item.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ProjectItemComponent {
  @Input() project: ProcurementProject;

  constructor() {}
}
