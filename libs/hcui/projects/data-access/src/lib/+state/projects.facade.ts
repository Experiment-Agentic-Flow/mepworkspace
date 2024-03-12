import { Injectable } from '@angular/core';
import { ProjectsFacade, ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';
import { Store } from '@ngrx/store';

import * as fromProjects from './projects.reducer';
import { Actions } from '@ngrx/effects';
import * as HcuiProjectsActions from './projects.actions';
import { projectsQuery } from './projects.selectors';

@Injectable()
export class HcuiProjectsFacade extends ProjectsFacade {
  hasProjectDeletedError$ = this.store.select(projectsQuery.getHasProjectDeletedError);
  isProjectDeleted$ = this.store.select(projectsQuery.getIsProjectDeleted);

  setProjectDeletedError(isProjectDeleted: boolean) {
    this.store.dispatch(HcuiProjectsActions.setProjectDeletedError(isProjectDeleted));
  }

  constructor(
    protected store: Store<fromProjects.ProjectsPartialState>,
    protected actions$: Actions,
    protected projectsService: ProjectsService
  ) {
    super(store, actions$, projectsService);
  }
}
