import { Injectable } from '@angular/core';
import { ProjectsFacade } from '@hcworkspace/shared/projects/data-access';
import { Store } from '@ngrx/store';
import * as fromProjects from './projects.reducer';

@Injectable()
export class CxuiProjectsFacade extends ProjectsFacade {

  constructor(protected store: Store<fromProjects.ProjectsPartialState>) {
    super(store);
  }

}
