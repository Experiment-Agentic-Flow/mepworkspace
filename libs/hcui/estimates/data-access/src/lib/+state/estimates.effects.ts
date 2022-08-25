import { Injectable } from '@angular/core';
import { EstimateDataService, EstimatesEffects, StateService } from '@hcworkspace/shared/estimating/estimates/data-access';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, mapTo, switchMap } from 'rxjs/operators';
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

  constructor(
    protected estimateDataService: EstimateDataService,
    protected estimatesFacade: HcuiEstimatesFacade,
    protected toastService: ToastService,
    protected translocoService: TranslocoService,
    protected actions$: Actions,
    protected stateService: StateService
  ) {
    super(estimateDataService, estimatesFacade, toastService, translocoService, actions$, stateService);
  }
}
