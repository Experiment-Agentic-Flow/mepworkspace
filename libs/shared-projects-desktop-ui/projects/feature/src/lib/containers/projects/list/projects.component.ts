import { Component, ViewChild } from '@angular/core';
import { SharedProjectsDesktopUiProjectsFacade } from '@hcworkspace/shared-projects-desktop-ui/projects/data-access';
import { ProjectsComponent as SharedProjectsComponent } from '@hcworkspace/shared/projects/feature';
import { InternalProjectIdComponent } from '../../../components/internal-project-id/internal-project-id.component';

@Component({
  selector: 'mep-shared-projects-desktop-ui-projects',
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss'],
})
export class ProjectsComponent  {
  @ViewChild('projectsGrid', { static: true }) projectsGrid: SharedProjectsComponent;

  constructor(private projectsFacade: SharedProjectsDesktopUiProjectsFacade) {}

  onChildGridRowDblClick = (e) => {
    this.projectsFacade.selectProject(e.data.id);
  };

  onCloseManageProjectPopup() {
    this.projectsGrid.isManageProjectPopUpVisible = false;
    this.projectsFacade.clearSelectedProjectUsers();
  }

  onEditClick(event) {
    this.projectsFacade.getProject(event);
  }
}
