import { Injectable } from '@angular/core';
import { ProjectsFacade } from '@hcworkspace/shared/projects/data-access';
import { Store } from '@ngrx/store';
import { MyDistributor } from 'libs/shared/content/distributor/management/model/src/lib/my-distributor.model';
import * as CxuiProjectsActions from './projects.actions';
import * as ProjectsActions from './projects.actions';
import * as fromProjects from './projects.reducer';
import { projectsQuery } from './projects.selectors';

@Injectable()
export class CxuiProjectsFacade extends ProjectsFacade {
  constructor(protected store: Store<fromProjects.ProjectsPartialState>) {
    super(store);
  }
  myDistributors$ = this.store.select(projectsQuery.getMyDistributors);
  approvedDistributors$ = this.store.select(projectsQuery.getApprovedDistributors);
  boms$ = this.store.select(projectsQuery.getBoms);

  loadProjectDistributors(distributors: MyDistributor[]) {
    this.store.dispatch(ProjectsActions.loadProjectDistributors(distributors));
  }
  deleteProjectDistributor(relationshipId: string) {
    this.store.dispatch(ProjectsActions.deleteProjectDistributor(relationshipId));
  }
  loadBoms() {
    this.store.dispatch(CxuiProjectsActions.loadBoms());
  }
}
