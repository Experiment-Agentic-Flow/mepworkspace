import { Component, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectsComponent as SharedProjectsComponent } from '@hcworkspace/shared/platform/projects/feature';

@Component({
  selector: 'mep-estimation-projects',
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss'],
})
export class ProjectsComponent {
  @ViewChild('projectsGrid', { static: true })
  projectsGrid: SharedProjectsComponent;

  constructor(private router: Router, private projectsFacade: ProjectsFacade) {}

  onCloseManageProjectPopup() {
    this.projectsGrid.isManageProjectPopUpVisible = false;
    this.projectsFacade.clearSelectedProjectUsers();
  }

  onChildGridRowDblClick = (e: { data: { id: string } }) => {
    this.projectsFacade.selectProject(e.data.id);
    this.router.navigateByUrl(`/jobs`);
  };
}
