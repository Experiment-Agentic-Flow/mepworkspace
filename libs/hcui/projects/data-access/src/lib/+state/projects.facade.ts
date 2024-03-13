import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { ProjectsFacade, ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';

import * as fromProjects from './projects.reducer';
import { Actions } from '@ngrx/effects';
import { projectsQuery } from './projects.selectors';

@Injectable()
export class HcuiProjectsFacade extends ProjectsFacade {
  hasProjectDeletedError$ = this.store.select(projectsQuery.getHasProjectDeletedError);

  constructor(
    protected store: Store<fromProjects.ProjectsPartialState>,
    protected actions$: Actions,
    protected projectsService: ProjectsService
  ) {
    super(store, actions$, projectsService);
  }
}
