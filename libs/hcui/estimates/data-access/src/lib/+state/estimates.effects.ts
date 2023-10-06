import { Injectable } from '@angular/core';
import { EstimateDataService, EstimatesEffects, EstimateActions } from '@hcworkspace/shared/estimating/estimates/data-access';
import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { EMPTY, of } from 'rxjs';
import { catchError, map, mapTo, switchMap } from 'rxjs/operators';
import * as HcuiEstimateActions from './estimates.actions';
import { HcuiEstimatesFacade } from './estimates.facade';

@Injectable()
export class HcuiEstimatesEffects extends EstimatesEffects {
  deleteAllEstimatesForProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.deleteAllEstimatesForProject),
      switchMap((action) => {
        return this.estimateDataService.deleteAllEstimatesForProject(action.projectId).pipe(
          mapTo(HcuiEstimateActions.deleteAllEstimatesForProjectSuccess({ projectId: action.projectId })),
          catchError((error) => {
            console.error('Error', error);
            this.toastService.error(this.translocoService.translate('estimates.deleteEstimateError'));

            return of(HcuiEstimateActions.deleteAllEstimatesForProjectFailure({ error }));
          })
        );
      })
    )
  );

  loadEstimatesByProjectId$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.loadEstimatesByProjectId),
      switchMap((action) => {
        return this.estimateDataService.getEstimatesByProjectId(action.projectId).pipe(
          map((estimatesList) => {
            return EstimateActions.loadEstimatesSuccess({ estimates: estimatesList });
          }),
          catchError((error) => {
            console.error('Estimates Load Error', error);
            this.apiErrorRaise(error, 'loadEstimates');
            return of(EstimateActions.loadEstimatesFailure({ error }));
          })
        );
      })
    )
  );

  loadEstimatesWithoutAProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.checkEstimatesWithoutProject),
      switchMap(() => {
        return this.estimateDataService.checkEstimatesWithoutAProject().pipe(
          map((hasEstimatesWithoutProject) => {
            return HcuiEstimateActions.setHasEstimatesWithoutProject({ hasEstimatesWithoutProject: hasEstimatesWithoutProject });
          }),
          catchError((error) => {
            console.error('Check Estimates Without Project Id Error', error);
            this.apiErrorRaise(error, 'checkEstimatesWithoutProjectId');
            return of(HcuiEstimateActions.hasEstimatesWithoutProjectError({ error }));
          })
        );
      })
    ));

  duplicateEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.duplicateEstimate),
      switchMap((action) =>
        this.estimateDataService.duplicateEstimate(action.estimateId).pipe(
          switchMap(() => {
            return of(HcuiEstimateActions.duplicateEstimateSuccess({ estimateId: '' }));
          }),
          catchError((error) => {
            return of(HcuiEstimateActions.duplicateEstimateFailed({ errorMessage: error }));
          })
        )
      )
    )
  );

  constructor(
    protected estimateDataService: EstimateDataService,
    protected estimatesFacade: HcuiEstimatesFacade,
    protected toastService: ToastService,
    protected translocoService: TranslocoService,
    protected actions$: Actions,
    protected aptrinsicService: AptrinsicService
  ) {
    super(estimateDataService, estimatesFacade, toastService, translocoService, actions$, aptrinsicService);
  }
}
