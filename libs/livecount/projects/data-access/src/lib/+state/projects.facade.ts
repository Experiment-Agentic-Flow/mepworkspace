import { Injectable } from '@angular/core';
import { ProjectsFacade, ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';
import { Store } from '@ngrx/store';

import * as fromProjects from './projects.reducer';
import { Actions } from '@ngrx/effects';

@Injectable()
export class LivecountProjectsFacade extends ProjectsFacade {
  constructor(
    protected store: Store<fromProjects.ProjectsPartialState>,
    protected actions$: Actions,
    protected projectsService: ProjectsService
  ) {
    super(store, actions$, projectsService);
  }
}
