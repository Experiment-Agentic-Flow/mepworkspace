import { Injectable } from '@angular/core';

import { Actions, ofType } from '@ngrx/effects';
import { merge } from 'rxjs';
import { mapTo, take } from 'rxjs/operators';
import { SxmobileProjectsActions, SxmobileProjectsFacade } from "@hcworkspace/sxmobile/projects/data-access";

@Injectable({
  providedIn: 'root',
})
export class ProjectsResolverService  {
  constructor(
    private actions$: Actions,
    private projectsFacade: SxmobileProjectsFacade,
  ) {}

  resolve() {
    this.projectsFacade.loadProjects();

    const success$ = this.actions$.pipe(ofType(SxmobileProjectsActions.loadProjectsSuccess), mapTo(true));

    // Return false to stop the resolver getting into a continual loop
    const error$ = this.actions$.pipe(ofType(SxmobileProjectsActions.loadProjectsFailure), mapTo(false));

    return merge(success$, error$).pipe(take(1));
  }
}
