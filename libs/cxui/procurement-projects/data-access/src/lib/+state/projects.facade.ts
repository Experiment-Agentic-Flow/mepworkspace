import { Injectable } from '@angular/core';
import { ProjectsFacade } from '@hcworkspace/shared/projects/data-access';
import { Store } from '@ngrx/store';
import { MyDistributor } from 'libs/shared/content/distributor/management/model/src/lib/my-distributor.model';
import * as ProjectsActions from './projects.actions';
import * as fromProjects from './projects.reducer';
import { projectsQuery } from './projects.selectors';

@Injectable()
export class CxuiProjectsFacade extends ProjectsFacade {
  constructor(protected store: Store<fromProjects.ProjectsPartialState>) {
    super(store);
  }
  myDistributors$ = this.store.select(projectsQuery .getMyDistributors);
  approvedDistributors$ = this.store.select(projectsQuery .getApprovedDistributors);

  loadProjectDistributors(distributors: MyDistributor[]) {
    this.store.dispatch(ProjectsActions.loadProjectDistributors(distributors));
  }
  projectDistributorDeleted(relationshipId: string) {
    this.store.dispatch(ProjectsActions.projectDistributorDeleted(relationshipId));
  }
}
