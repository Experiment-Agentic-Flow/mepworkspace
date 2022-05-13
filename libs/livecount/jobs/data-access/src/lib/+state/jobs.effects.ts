import { Injectable } from '@angular/core';
import { EstimateDataService, EstimatesEffects } from '@hcworkspace/shared/estimates/data-access';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, mapTo, switchMap } from 'rxjs/operators';
import * as LivecountJobsActions from './jobs.actions';


@Injectable()
export class LivecountJobsEffects {
  constructor(
    private actions$: Actions,
  
  ) {}

  // deleteAllEstimatesForProject$ = createEffect(() =>
  //   this.actions$.pipe(
  //     ofType(LivecountJobsActions.copyJob),
  //     switchMap((action) => {
  //       return this.estimateDataService.deleteAllEstimatesForProject(action.projectId).pipe(
  //         mapTo(LivecountJobsActions.copyJobSuccess({ projectId: action.projectId })),
  //         catchError((error) => {
  //           console.error('Error', error);
  //           this.toastService.error(this.translocoService.translate('estimates.deleteEstimateError'));

  //           return of(LivecountJobsActions.copyJobFailure({ error }));
  //         })
  //       );
  //     })
  //   )
  // );

  
}
