import { Component, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { ProjectsComponent as SharedProjectsComponent } from '@hcworkspace/shared/platform/projects/feature';

@Component({
  selector: 'mep-sxui-projects',
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss'],
})
export class ProjectsComponent {
  @ViewChild('projectsGrid', { static: true }) projectsGrid: SharedProjectsComponent;

  private allowedPageSizes: number[] = [25, 50, 100];

  constructor(private projectsFacade: SxuiProjectsFacade, private router: Router) {}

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

  getPagingConfig() {
    return {
      enabled: true,
      pageIndex: 0,
      pageSize: this.allowedPageSizes[0]
    }
  }

  getPagerConfig() {
    return {
      visible: true,
      showPageSizeSelector: true,
      allowedPageSizes: this.allowedPageSizes,
    }
  }
}
