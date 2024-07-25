import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { SxmobileProjectsFacade } from './projects.facade';
import * as ProjectsActions from "./projects.actions";
import { catchError, concatMap, map, switchMap } from "rxjs/operators";
import { of } from "rxjs";
import { SxmobileProjectsService } from "../services/projects.service";

@Injectable()
export class SxmobileProjectsEffects {

    constructor(
        protected actions$: Actions,
        protected projectsFacade: SxmobileProjectsFacade,
        protected projectsService: SxmobileProjectsService,
    ) {
    }

    loadProjects$ = createEffect(() =>
        this.actions$.pipe(
            ofType(ProjectsActions.loadProjects),
            concatMap((action) => {
                return this.projectsService.getProjects(action.pageNumber, action.pageSize).pipe(
                    map(projects => {
                        return ProjectsActions.loadProjectsSuccess({projects});
                    }),
                    catchError((error) => {
                        return of(
                            ProjectsActions.loadProjectsFailure({
                                errorMessage: error,
                            })
                        );
                    })
                );
            })
        )
    );

}
