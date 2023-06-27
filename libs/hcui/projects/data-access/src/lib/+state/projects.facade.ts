import { Injectable } from '@angular/core';
import { ProjectsFacade, ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';
import { Store } from '@ngrx/store';

import * as fromProjects from './projects.reducer';

@Injectable()
export class HcuiProjectsFacade extends ProjectsFacade {
  constructor(protected store: Store<fromProjects.ProjectsPartialState>, protected projectsService: ProjectsService) {
    super(store, projectsService);
  }
}
