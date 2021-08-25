import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { ProjectsPartialState } from './projects.reducer';
import * as ProjectsActions from './projects.actions';
import { projectsQuery } from './projects.selectors';

@Injectable({
  providedIn: 'root',
})
export class ProjectsFacade {

  constructor(private store: Store<ProjectsPartialState>) {}

  allUserProjects$ = this.store.select(projectsQuery.getAllProjects);

  loadCustomerProjects() {
    this.store.dispatch(ProjectsActions.loadUserProjects());
  }
}
