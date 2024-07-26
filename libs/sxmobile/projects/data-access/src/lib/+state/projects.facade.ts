import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as fromProjects from './projects.reducer';
import { Actions } from '@ngrx/effects';
import * as SxmobileProjectsActions from "./projects.actions";
import { projectsQuery } from "./projects.selectors";

@Injectable()
export class SxmobileProjectsFacade {

    allUserProjects$ = this.store.select(projectsQuery.getAllProjects);

    constructor(
        protected store: Store<fromProjects.ProjectsPartialState>,
        protected actions$: Actions,
    ) {
    }

    loadProjects(pageNumber: number, pageSize: number) {
        this.store.dispatch(SxmobileProjectsActions.loadProjects({pageNumber, pageSize}));
    }

    refreshProjects() {
        this.store.dispatch(SxmobileProjectsActions.refreshProjects());
    }
}
