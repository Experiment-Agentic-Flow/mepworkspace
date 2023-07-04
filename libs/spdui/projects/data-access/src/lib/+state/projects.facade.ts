import { Injectable } from '@angular/core';
import { ProjectsActions, ProjectsFacade, ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';
import { SelectedProject } from '@hcworkspace/spdui/projects/model';
import { Store } from '@ngrx/store';
import * as DesktopProjectsAction from './projects.actions';
import * as fromProjects from './projects.reducer';
import { projectsQuery } from './projects.selectors';
import { Actions } from '@ngrx/effects';

@Injectable()
export class SharedProjectsDesktopUiProjectsFacade extends ProjectsFacade {
  constructor(
    protected store: Store<fromProjects.ProjectsPartialState>,
    protected actions$: Actions,
    protected projectsService: ProjectsService
  ) {
    super(store, actions$, projectsService);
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
