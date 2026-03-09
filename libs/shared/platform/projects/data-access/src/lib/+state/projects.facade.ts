import { Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AddressRequest, SaveProjectConfig } from '@hcworkspace/shared/platform/projects/model';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { ProjectsService } from '../services/projects.service';
import * as ProjectsActions from './projects.actions';
import { ProjectsPartialState } from './projects.reducer';
import { projectsQuery } from './projects.selectors';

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
  readonly allUserProjects = toSignal(this.allUserProjects$);
  isLoaded$ = this.store.select(projectsQuery.getLoaded);
  projectStatus$ = this.store.select(projectsQuery.getProjectStatus);
  selectedProjectId$ = this.store.select(projectsQuery.getSelectedProjectId);
  selectedProject$ = this.store.select(projectsQuery.getSelectedProject);
  filesAndFolders$ = this.store.select(projectsQuery.getFilesAndFolders);
  selectedProjectUsers$ = this.store.select(projectsQuery.getSelectedProjectUsers);
  address$ = this.store.select(projectsQuery.getAddress);
  isCreatedAddressSuccess$ = this.actions$.pipe(ofType(ProjectsActions.createAddressSuccess));
  isCreatedAddressFailure$ = this.actions$.pipe(ofType(ProjectsActions.createAddressFailure));
  isCreateProjectSuccess$ = this.actions$.pipe(ofType(ProjectsActions.createProjectSuccess));
  isCreateProjectFailure$ = this.actions$.pipe(ofType(ProjectsActions.createProjectError));

  loadCustomerProjects() {
    this.store.dispatch(ProjectsActions.loadProjects());
  }

  loadUsersForProject(projectId: string) {
    this.store.dispatch(ProjectsActions.loadUsersForProject({ projectId }));
  }

  setCustomersConnectLicenseId(accountId: string) {
    this.store.dispatch(ProjectsActions.setCustomersConnectLicenseId({ accountId }));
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

  createAddress(createAddressRequest: AddressRequest, projectId?: string) {
    if (!projectId) {
      projectId = this.generateUniqueId(12);
    }

    this.store.dispatch(ProjectsActions.createAddress({ createAddressRequest, projectId }));
  }

  loadAddress(addressId: string) {
    this.store.dispatch(ProjectsActions.loadAddress({ addressId }));
  }

  updateAddress(uuid: string, updateAddressRequest: AddressRequest, projectId: string) {
    this.store.dispatch(ProjectsActions.updateAddress({ uuid, updateAddressRequest, projectId }));
  }

  deleteAddress(uuid: string) {
    this.store.dispatch(ProjectsActions.deleteAddress({ uuid }));
  }

  // function needed only once, when create project with address
  generateUniqueId(length: number): string {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    const charactersLength = characters.length;
    const randomValues = new Uint32Array(length);

    crypto.getRandomValues(randomValues);

    for (let i = 0; i < length; i++) {
      result += characters.charAt(Math.floor(randomValues[i] % charactersLength));
    }

    return result;
  }
}
