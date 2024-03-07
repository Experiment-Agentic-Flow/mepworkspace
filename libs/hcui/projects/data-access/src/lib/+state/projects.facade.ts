import { Injectable } from '@angular/core';
import { ProjectsFacade, ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';
import { Store } from '@ngrx/store';

import * as fromProjects from './projects.reducer';
import { Actions } from '@ngrx/effects';
import * as HcuiProjectsActions from './projects.actions';
import { projectsQuery } from './projects.selectors';

@Injectable()
export class HcuiProjectsFacade extends ProjectsFacade {
  hasDeletedProjectError$ = this.store.select(projectsQuery.getHasDeletedProjectError);

  setDeletedProjectError() {
    this.store.dispatch(HcuiProjectsActions.setDeletedProjectError());
  }
  constructor(
    protected store: Store<fromProjects.ProjectsPartialState>,
    protected actions$: Actions,
    protected projectsService: ProjectsService
  ) {
    super(store, actions$, projectsService);
  }
}
