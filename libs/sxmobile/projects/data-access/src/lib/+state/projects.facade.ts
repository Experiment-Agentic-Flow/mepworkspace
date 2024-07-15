import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as fromProjects from './projects.reducer';
import { Actions } from '@ngrx/effects';

@Injectable()
export class SxmobileProjectsFacade {

    constructor(
        protected store: Store<fromProjects.ProjectsPartialState>,
        protected actions$: Actions,
    ) {
    }
}
