import { Injectable } from '@angular/core';
import { EstimateActions } from '@hcworkspace/shared/estimating/estimates/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { CopyJobOrchestratorService } from '../services/copy-job-orchestrator.service';
import { LivecountJobsActions } from './jobs.actions';

@Injectable()
export class LivecountJobsEffects {
  constructor(
    private actions$: Actions,
    private copyJobOrchestratorService: CopyJobOrchestratorService,
    private toastService: MepToastService,
    private translocoService: TranslocoService
  ) {}

  copyJob$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LivecountJobsActions.copyJob),
      switchMap((action) => {
        return this.copyJobOrchestratorService.copyJob(action.payload).pipe(
          map((result) => {
            return LivecountJobsActions.copyJobSuccess({ payload: result });
          }),
          catchError((error) => {
            return of(LivecountJobsActions.copyJobFailure({ error: error }));
          })
        );
      })
    )
  );

  editEstimateToastMessage$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(EstimateActions.updateSelectedEstimateSuccess),
        map((action) => {
          if (action.showSuccessToast) {
            this.toastService.success(this.translocoService.translate('mepEstimates.estimates.editEstimateStatus'));
          }
        })
      ),
    { dispatch: false }
  );
}
