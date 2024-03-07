import { Injectable } from '@angular/core';

import { ProjectsActions } from '@hcworkspace/shared/platform/projects/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { merge } from 'rxjs';
import { mapTo, take, tap, filter } from 'rxjs/operators';
import { Router } from '@angular/router';
import { HcuiProjectsFacade } from '@hcworkspace/hcui/projects/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';

@Injectable({
  providedIn: 'root',
})
export class DeletedProjectResolverService {
  constructor(
    private actions$: Actions,
    private estimatesFacade: EstimatesFacade,
    private projectsFacade: HcuiProjectsFacade,
    private router: Router
  ) {}

  resolve() {
    this.estimatesFacade.selectedEstimateProjectId$
      .pipe(
        filter((selectedProjectId) => !!selectedProjectId),
        take(1)
      )
      .subscribe((selectedProjectId) => {
        this.projectsFacade.getProject(selectedProjectId);
      });

    const success$ = this.actions$.pipe(ofType(ProjectsActions.getProjectSuccess), mapTo(true));

    const error$ = this.actions$.pipe(
      ofType(ProjectsActions.getProjectFailure),
      tap((action) => {
        if (action.errorMessage?.error.errorcode === 'PROJECT_DELETED') {
          this.projectsFacade.setDeletedProjectError();
          this.router.navigate(['all-estimates']);
        }
      }),
      mapTo(true)
    );

    return merge(success$, error$).pipe(take(1));
  }
}
