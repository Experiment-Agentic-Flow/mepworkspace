import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { ProjectsPartialState } from './projects.reducer';
import * as ProjectsActions from './projects.actions';
import { projectsQuery } from './projects.selectors';
import { Project } from 'trimble-connect-sdk';

@Injectable({
  providedIn: 'root',
})
export class ProjectsFacade {

  constructor(private store: Store<ProjectsPartialState>) {}

  connectLicenseId$ = this.store.select(projectsQuery.getConnectLicenseId)
  allUserProjects$ = this.store.select(projectsQuery.getAllProjects);
  selectedProjectId$ = this.store.select(projectsQuery.getSelectedProjectId);
  createProjectStatus$ = this.store.select(projectsQuery.getCreateProjectStatus);
  editProjectStatus$ = this.store.select(projectsQuery.getEditProjectStatus);

  loadCustomerProjects() {
    this.store.dispatch(ProjectsActions.loadUserProjects());
  }

  setCustomersConnectLicenseId(accountId: string) {
    this.store.dispatch(ProjectsActions.setCustomersConnectLicenseId({accountId}));
  }

  createProject(project){
    this.store.dispatch(ProjectsActions.createProject(project));
  }

  editProject(project){
    this.store.dispatch(ProjectsActions.editProject(project));
  }
}
