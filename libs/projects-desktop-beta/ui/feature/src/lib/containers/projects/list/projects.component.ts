import { Component, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ProjectsDesktopBetaUiProjectsFacade } from '@hcworkspace/projects-desktop-beta/ui/data-access';
import { ProjectsComponent as SharedProjectsComponent } from '@hcworkspace/shared/projects/feature';

@Component({
  selector: 'mep-projects-desktop-beta-projects',
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss'],
})
export class ProjectsComponent  {
  @ViewChild('projectsGrid', { static: true }) projectsGrid: SharedProjectsComponent;

  constructor(private projectsFacade: ProjectsDesktopBetaUiProjectsFacade, private router: Router) {} 

  onChildGridRowDblClick = (e) => {
    this.projectsFacade.selectProject(e.data.id);
    this.router.navigateByUrl(`/projects/${e.data.id}`);
  };

  onCloseManageProjectPopup() {
    this.projectsGrid.isManageProjectPopUpVisible = false;
    this.projectsFacade.clearSelectedProjectUsers();
  }

  onEditClick(event) {
    this.projectsFacade.getProject(event);
  }
}
