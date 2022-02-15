import { Injectable } from '@angular/core';
import { ProjectsFacade } from '@hcworkspace/shared/projects/data-access';
import { Store } from '@ngrx/store';
import { MyDistributor } from 'libs/shared/content/distributor/management/model/src/lib/my-distributor.model';
import * as CxuiProjectsActions from './projects.actions';
import * as ProjectsActionTypes from './projects.actions';
import * as fromProjects from './projects.reducer';
import { myProjectsQuery } from './projects.selectors';

@Injectable()
export class CxuiProjectsFacade extends ProjectsFacade {
  constructor(protected store: Store<fromProjects.ProjectsPartialState>) {
    super(store);
  }
  myDistributors$ = this.store.select(myProjectsQuery.getMyDistributors);
  approvedDistributors$ = this.store.select(myProjectsQuery.getApprovedDistributors);
  boms$ = this.store.select(myProjectsQuery.getBoms);

  loadProjectDistributors(distributors: MyDistributor[]) {
    this.store.dispatch(ProjectsActionTypes.loadProjectDistributors(distributors));
  }
  loadBoms() {
    this.store.dispatch(CxuiProjectsActions.loadBoms());
  }
}
