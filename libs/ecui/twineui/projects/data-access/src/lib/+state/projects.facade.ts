import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { ProjectsPartialState } from './projects.reducer';
import { projectsQuery } from './projects.selectors';
import {
  LoadProjects,
  LoadProjectTypes,
  LoadConnectLicenses,
  CreateProject,
  ClearProject,
  SelectProject,
  GetProjectDetails,
  UpdateItemDescription,
  UpdateProject,
  GetFolderItems
} from './projects.actions';
import { UpdateItemDesc } from '../models/dto/project';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';

@Injectable()
export class ProjectsFacade {
  loaded$ = this.store.pipe(select(projectsQuery.getLoaded));
  allProjects$ = this.store.pipe(select(projectsQuery.getAllProjects));
  selectedProjects$ = this.store.pipe(select(projectsQuery.getSelectedProject));
  allProjectTypes$ = this.store.pipe(select(projectsQuery.getAllProjectTypes));
  connectLicenses$ = this.store.pipe(select(projectsQuery.getConnectLicenses));
  createdProject$ = this.store.pipe(select(projectsQuery.getCreatedProject));
  getProjectDetails$ = this.store.pipe(select(projectsQuery.getProjectDetails));
  getProjectDetailsError$ = this.store.pipe(select(projectsQuery.getProjectDetailsError));
  getFolderItems$ = this.store.pipe(select(projectsQuery.getFolderItems));
  getUpdatedItem$ = this.store.pipe(select(projectsQuery.getUpdatedItem));
  projectUpdated$ = this.store.pipe(select(projectsQuery.getProjectUpdated));
  getCreateProjectError$ = this.store.pipe(select(projectsQuery.getCreateProjectError));

  constructor(private store: Store<ProjectsPartialState>) {}

  loadAll() {
    this.store.dispatch(new LoadProjects());
  }

  loadAllProjectTypes() {
    this.store.dispatch(new LoadProjectTypes());
  }

  loadConnectLicenses() {
    this.store.dispatch(new LoadConnectLicenses());
  }

  createProject(formData: FormData) {
    this.store.dispatch(new CreateProject(formData));
  }

  clearProject() {
    this.store.dispatch(new ClearProject());
  }

  updateProject(id: string, patch: JsonPatch){
    this.store.dispatch(new UpdateProject(id, patch));
  }

  selectProject(id: string){
    this.store.dispatch(new SelectProject(id));
  }

  projectDetails(id: string){
    this.store.dispatch(new GetProjectDetails(id));
  }

  getFolderItems(projectId: string, itemId: string) {
    this.store.dispatch(new GetFolderItems(projectId, itemId));
  }

  updateItem(item: UpdateItemDesc) {
    this.store.dispatch(new UpdateItemDescription(item));
  }
}
