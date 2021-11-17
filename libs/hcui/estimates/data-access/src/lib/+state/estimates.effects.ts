import { Injectable } from '@angular/core';
import { WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';
import { EstimateActions, EstimateDataService, EstimatesEffects } from '@hcworkspace/shared/estimates/data-access';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, map, mapTo, switchMap } from 'rxjs/operators';
import { HcuiEstimatesFacade } from './estimates.facade';
import * as HcuiEstimateActions from './estimates.actions';
@Injectable()
export class HcuiEstimatesEffects extends EstimatesEffects {
  createEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.createEstimate),
      switchMap((action) => {
        const estimateWbsTrees: WorkBreakdownTree[] = (action.estimate as HcuiEstimate).workBreakdownTreeList;

        return this.estimateDataService.createEstimate(action.estimate).pipe(
          map((data) => {
            if (estimateWbsTrees) {
              //retain the reference color for each estimateWbsTree only in estimate state (not on server)
              (data as HcuiEstimate).workBreakdownTreeList.forEach((wbsTree) => {
                estimateWbsTrees.filter((x) => x.id === wbsTree.id).map((item) => (wbsTree.color = item.color));
              });
            }
            return EstimateActions.createEstimateSuccess({ estimate: data });
          }),
          catchError((error) => {
            console.error('Error', error);
            this.toastService.error(this.translocoService.translate('estimates.saveEstimateError'));

            return of(EstimateActions.createEstimateFailure({ error }));
          })
        );
      })
    )
  );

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
    protected actions$: Actions
  ) {
    super(estimateDataService, estimatesFacade, toastService, translocoService, actions$);
  }
}
