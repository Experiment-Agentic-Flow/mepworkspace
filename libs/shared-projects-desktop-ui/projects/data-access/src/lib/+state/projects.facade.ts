import { Injectable } from '@angular/core';
import { SelectedProject } from '@hcworkspace/shared-projects-desktop-ui/projects/model';
import { ProjectsActions, ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { Store } from '@ngrx/store';
import * as fromProjects from './projects.reducer';
import * as DesktopProjectsAction from './projects.actions';
import { projectsQuery } from './projects.selectors';

@Injectable()
export class SharedProjectsDesktopUiProjectsFacade extends ProjectsFacade {
  constructor(protected store: Store<fromProjects.ProjectsPartialState>) {
    super(store);
  }

  selectedProjectEvent$ = this.store.select(projectsQuery.getSelectedProjectEvent);

  getProject(projectId: string) {
    this.store.dispatch(ProjectsActions.getProject(projectId));
  }

  setSelectedProjectEvent(selectedProject: SelectedProject) {
    this.store.dispatch(DesktopProjectsAction.setSelectedProjectEvent({ selectedProjectEvent: selectedProject }));
  }

  setCustomersDirectConnectLicenseId(connectLicenseId: string) {
    this.store.dispatch(ProjectsActions.setCustomersConnectLicenseIdSuccess({ licenseId: connectLicenseId }));
  }
}
