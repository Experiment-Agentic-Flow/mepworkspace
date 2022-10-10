import { Injectable } from '@angular/core';
import { ProjectsActions, ProjectsFacade } from '@hcworkspace/shared/projects/data-access';
import { Store } from '@ngrx/store';
import * as fromProjects from './projects.reducer';
import * as DesktopProjectsAction from './projects.actions';

@Injectable()
export class SharedProjectsDesktopUiProjectsFacade extends ProjectsFacade {
  constructor(protected store: Store<fromProjects.ProjectsPartialState>) {
    super(store);
  }

  getProject(projectId: string) {
    this.store.dispatch(ProjectsActions.getProject(projectId));
  }

  setCustomersDirectConnectLicenseId(connectLicenseId: string) {
    this.store.dispatch(ProjectsActions.setCustomersConnectLicenseIdSuccess({licenseId: connectLicenseId}));
  }
}
