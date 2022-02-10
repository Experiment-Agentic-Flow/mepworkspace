import { Injectable } from '@angular/core';
import { ProjectsFacade } from '@hcworkspace/shared/projects/data-access';
import { Store } from '@ngrx/store';
import { MyDistributor } from 'libs/shared/content/distributor/management/model/src/lib/my-distributor.model';
import * as fromProjects from './projects.reducer';
import * as ProjectsActionTypes from './projects.actions';
import { myProjectsQuery } from './projects.selectors';

@Injectable()
export class CxuiProjectsFacade extends ProjectsFacade {
  constructor(protected store: Store<fromProjects.ProjectsPartialState>) {
    super(store);
  }
  myDistributors$ = this.store.select(myProjectsQuery.getMyDistributors);
  approvedDistributors$ = this.store.select(myProjectsQuery.getApprovedDistributors);

  loadProjectDistributors(distributors: MyDistributor[]) {
    this.store.dispatch(ProjectsActionTypes.loadProjectDistributors(distributors));
  }
}
