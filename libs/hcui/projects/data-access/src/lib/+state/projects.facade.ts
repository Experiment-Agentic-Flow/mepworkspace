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

  allUserProjects$ = this.store.select(projectsQuery.getAllProjects);
  createProjectStatus$ = this.store.select(projectsQuery.getCreateProjectStatus);

  loadCustomerProjects() {
    this.store.dispatch(ProjectsActions.loadUserProjects());
  }

  createProject(project: Project){
    this.store.dispatch(ProjectsActions.createProject(project));
  }
}
