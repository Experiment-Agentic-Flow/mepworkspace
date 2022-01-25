import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { ProjectsPartialState } from './projects.reducer';
import * as ProjectsActions from './projects.actions';
import { projectsQuery } from './projects.selectors';
import { SaveProjectConfig } from '@hcworkspace/shared/projects/model';

@Injectable({
  providedIn: 'root',
})
export class ProjectsFacade {
  constructor(protected store: Store<ProjectsPartialState>) {}

  isLoaded$ = this.store.select(projectsQuery.getIsLoaded);
  connectLicenseId$ = this.store.select(projectsQuery.getConnectLicenseId);
  allUserProjects$ = this.store.select(projectsQuery.getAllProjects);
  projectStatus$ = this.store.select(projectsQuery.getProjectStatus);
  selectedProjectId$ = this.store.select(projectsQuery.getSelectedProjectId);
  selectedProject$ = this.store.select(projectsQuery.getSelectedProject);
  selectedProjectUsers$ = this.store.select(projectsQuery.getSelectedProjectUsers);

  loadCustomerProjects(accountId: string) {
    this.store.dispatch(ProjectsActions.loadProjects({ accountId }));
  }

  loadUsersForProject(projectId: string) {
    this.store.dispatch(ProjectsActions.loadUsersForProject({ projectId }));
  }

  setCustomersConnectLicenseId(accountId: string, productSku: string) {
    this.store.dispatch(ProjectsActions.setCustomersConnectLicenseId({ accountId, productSku }));
  }

  createProject(config: SaveProjectConfig) {
    this.store.dispatch(ProjectsActions.createProject(config));
  }

  editProject(config: SaveProjectConfig) {
    this.store.dispatch(ProjectsActions.editProject(config));
  }

  deleteProject(projectId) {
    this.store.dispatch(ProjectsActions.deleteProject(projectId));
  }

  selectProject(projectId) {
    this.store.dispatch(ProjectsActions.selectProject(projectId));
  }

  clearSelectedProjectUsers() {
    this.store.dispatch(ProjectsActions.clearSelectedProjectUsers());
  }
}
