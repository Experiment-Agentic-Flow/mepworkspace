import { Component, Input } from '@angular/core';
import { ProcurementProject } from '@hcworkspace/sxmobile/projects/model';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-project-item',
  templateUrl: './project-item.component.html',
  styleUrl: './project-item.component.scss',
})
export class ProjectItemComponent {
  @Input() project: ProcurementProject;

  constructor(private router: Router) {}

  navigateToPurchaseLists(projectId: string): void {
    this.router.navigate([`/projects/${projectId}`]);
  }
}
