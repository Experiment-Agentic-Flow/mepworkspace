import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { CxuiProjectsFacade } from '@hcworkspace/cxui/procurement-projects/data-access';
import { ProjectsComponent as SharedProjectsComponent } from '@hcworkspace/shared/projects/feature';

@Component({
  selector: 'mep-cxui-projects',
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss'],
})
export class ProjectsComponent implements OnInit {
  @ViewChild('projectsGrid', { static: true }) projectsGrid: SharedProjectsComponent;

  constructor(private projectsFacade: CxuiProjectsFacade, private router: Router) {}

  ngOnInit(): void {}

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
