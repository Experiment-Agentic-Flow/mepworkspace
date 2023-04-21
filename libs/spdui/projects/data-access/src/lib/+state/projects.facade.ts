import { Injectable } from '@angular/core';
import { ProjectsActions, ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { SelectedProject } from '@hcworkspace/spdui/projects/model';
import { Store } from '@ngrx/store';
import * as DesktopProjectsAction from './projects.actions';
import * as fromProjects from './projects.reducer';
import { projectsQuery } from './projects.selectors';

@Injectable()
export class SharedProjectsDesktopUiProjectsFacade extends ProjectsFacade {
  constructor(protected store: Store<fromProjects.ProjectsPartialState>) {
    super(store);
  }

  selectedProjectEvent$ = this.store.select(projectsQuery.getSelectedProjectEvent);

  getProjectAndSelect(projectId: string) {
    this.store.dispatch(ProjectsActions.getProject(projectId));
  }

  setSelectedProjectEvent(selectedProject: SelectedProject) {
    this.store.dispatch(DesktopProjectsAction.setSelectedProjectEvent({ selectedProjectEvent: selectedProject }));
  }

  setCustomersDirectConnectLicenseId(connectLicenseId: string) {
    this.store.dispatch(ProjectsActions.setCustomersConnectLicenseIdSuccess({ licenseId: connectLicenseId }));
  }
}
