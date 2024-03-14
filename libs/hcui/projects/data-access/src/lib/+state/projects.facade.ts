import { Injectable } from '@angular/core';
import { ProjectsFacade, ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';
import { Store } from '@ngrx/store';

import { Actions } from '@ngrx/effects';
import * as fromProjects from './projects.reducer';
import { projectsQuery } from './projects.selectors';

@Injectable()
export class HcuiProjectsFacade extends ProjectsFacade {
  isProjectDeleted$ = this.store.select(projectsQuery.getHasProjectDeletedError);

  constructor(
    protected store: Store<fromProjects.ProjectsPartialState>,
    protected actions$: Actions,
    protected projectsService: ProjectsService
  ) {
    super(store, actions$, projectsService);
  }
}
