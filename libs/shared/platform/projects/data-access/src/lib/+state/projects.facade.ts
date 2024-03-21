import { Injectable } from '@angular/core';
import { AddressRequest, SaveProjectConfig } from '@hcworkspace/shared/platform/projects/model';
import { Store } from '@ngrx/store';
import { ProjectsService } from '../services/projects.service';
import * as ProjectsActions from './projects.actions';
import { ProjectsPartialState } from './projects.reducer';
import { projectsQuery } from './projects.selectors';
import { Actions, ofType } from '@ngrx/effects';

@Injectable({
  providedIn: 'root',
})
export class ProjectsFacade {
  constructor(
    protected store: Store<ProjectsPartialState>,
    protected actions$: Actions,
    protected projectsService: ProjectsService
  ) {}

  connectLicenseId$ = this.store.select(projectsQuery.getConnectLicenseId);
  allUserProjects$ = this.store.select(projectsQuery.getAllProjects);
  isLoaded$ = this.store.select(projectsQuery.getLoaded);
  projectStatus$ = this.store.select(projectsQuery.getProjectStatus);
  selectedProjectId$ = this.store.select(projectsQuery.getSelectedProjectId);
  selectedProject$ = this.store.select(projectsQuery.getSelectedProject);
  filesAndFolders$ = this.store.select(projectsQuery.getFilesAndFolders);
  selectedProjectUsers$ = this.store.select(projectsQuery.getSelectedProjectUsers);
  address$ = this.store.select(projectsQuery.getAddress);
  isCreatedAddressSuccess$ = this.actions$.pipe(ofType(ProjectsActions.createAddressSuccess));
  isCreatedAddressFailure$ = this.actions$.pipe(ofType(ProjectsActions.createAddressFailure));
  isProjectDeleted$ = this.store.select(projectsQuery.getIsProjectDeleted);

  loadCustomerProjects() {
    this.store.dispatch(ProjectsActions.loadProjects());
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

  getProject(projectId) {
    this.store.dispatch(ProjectsActions.getProject(projectId));
  }

  selectProject(projectId) {
    this.store.dispatch(ProjectsActions.selectProject(projectId));
  }

  setProjectWithoutAccess(projectId) {
    this.store.dispatch(ProjectsActions.setProjectWithoutAccess(projectId));
  }

  resetSelectedProject() {
    this.store.dispatch(ProjectsActions.resetSelectedProject());
  }

  getFilesAndFolders() {
    this.store.dispatch(ProjectsActions.getFilesAndFolders());
  }

  clearSelectedProjectUsers() {
    this.store.dispatch(ProjectsActions.clearSelectedProjectUsers());
  }

  getConnectLicenses() {
    return this.projectsService.getConnectLicenses();
  }

  createAddress(createAddressRequest: AddressRequest) {
    this.store.dispatch(ProjectsActions.createAddress({ createAddressRequest }));
  }

  loadAddress(uuid: string) {
    this.store.dispatch(ProjectsActions.loadAddress({ uuid }));
  }

  updateAddress(uuid: string, updateAddressRequest: AddressRequest) {
    this.store.dispatch(ProjectsActions.updateAddress({ uuid, updateAddressRequest }));
  }

  deleteAddress(uuid: string) {
    this.store.dispatch(ProjectsActions.deleteAddress({ uuid }));
  }
}
