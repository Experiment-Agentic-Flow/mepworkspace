import { Injectable } from '@angular/core';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { Store } from '@ngrx/store';
import * as ProjectsActions from '../+state/projects.actions';
import { projectsQuery } from '../+state/projects.selectors';
import { ProjectsFacade } from '../+state/projects.facade';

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
  deletedProjectsIds$ = this.store.select(projectsQuery.getDeletedProjectsIds);

  permissionDeniedProjectsIds$ = this.store.select(projectsQuery.getPermissionDeniedProjectsIds);
  isProjectsLoaded$ = this.store.select(projectsQuery.getLoaded);
  allProjects$ = this.store.select(projectsQuery.getAllProjects);
  selectedProject$ = this.projectsFacade.selectedProject$;
  allUserProjects$ = this.projectsFacade.allUserProjects$;
  constructor(private store: Store, private projectsFacade: ProjectsFacade) {}

  resetSelectedProject(): void {
    this.store.dispatch(ProjectsActions.resetSelectedProject());
  }

  setProjectWithoutAccess(projectId: string): void {
    this.store.dispatch(ProjectsActions.setProjectWithoutAccess(projectId));
  }

  loadCustomerProjects() {
    this.projectsFacade.loadCustomerProjects();
  }

  selectProject(projectId) {
    this.projectsFacade.selectProject(projectId);
  }
}
