import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { projectsQuery } from '../+state/projects.selectors';
import * as ProjectsActions from '../+state/projects.actions';

/**
 * `ProjectsApiService`
 * Implements the ProjectsApi interface that provides access to projects related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the ProjectsApi. It is not intended to be used directly.
 * Consumers should instead inject the ProjectsApi abstract type
 */
@Injectable({
  providedIn: 'root',
})
export class ProjectsApiService implements ProjectsApi {
  deletedProjectsIds$: Observable<string[]>;

  resetSelectedProject(): void {
    this.store.dispatch(ProjectsActions.resetSelectedProject());
  }

  constructor(private store: Store) {
    this.deletedProjectsIds$ = store.select(projectsQuery.getDeletedProjectsIds);
  }

  setProjectWithoutAccess(projectId: string): void {
    this.store.dispatch(ProjectsActions.setProjectWithoutAccess(projectId));
  }
}
