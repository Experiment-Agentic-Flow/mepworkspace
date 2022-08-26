import { Injectable } from '@angular/core';
import { ProjectsActions, ProjectsFacade } from '@hcworkspace/shared/projects/data-access';
import { Store } from '@ngrx/store';
import { MyDistributor } from 'libs/shared/content/distributor/management/model/src/lib/my-distributor.model';
import * as SharedProjectsDesktopUiProjectsActions from './projects.actions';
import * as fromProjects from './projects.reducer';
import { projectsQuery } from './projects.selectors';

@Injectable()
export class SharedProjectsDesktopUiProjectsFacade extends ProjectsFacade {
  constructor(protected store: Store<fromProjects.ProjectsPartialState>) {
    super(store);
  }
  myDistributors$ = this.store.select(projectsQuery.getMyDistributors);
  approvedDistributors$ = this.store.select(projectsQuery.getApprovedDistributors);

  loadProjectDistributors(distributors: MyDistributor[]) {
    this.store.dispatch(SharedProjectsDesktopUiProjectsActions.loadProjectDistributors(distributors));
  }

  deleteProjectDistributor(relationshipId: string) {
    this.store.dispatch(SharedProjectsDesktopUiProjectsActions.deleteProjectDistributor(relationshipId));
  }

  getProject(projectId: string) {
    this.store.dispatch(ProjectsActions.getProject(projectId));
  }

}
