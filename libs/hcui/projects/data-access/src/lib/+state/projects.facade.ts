import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { Injectable } from '@angular/core';
import { select, Store, Action } from '@ngrx/store';

import * as fromProjects from './projects.reducer';

@Injectable()
export class HcuiProjectsFacade extends ProjectsFacade {
  constructor(protected store: Store<fromProjects.ProjectsPartialState>) {
    super(store);
  }
}
