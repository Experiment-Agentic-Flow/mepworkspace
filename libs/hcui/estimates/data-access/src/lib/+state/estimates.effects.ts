import { Injectable } from '@angular/core';
import { EstimateDataService, EstimatesEffects } from '@hcworkspace/shared/estimating/estimates/data-access';
import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { EMPTY, merge, of } from 'rxjs';
import { catchError, map, mapTo, switchMap } from 'rxjs/operators';
import * as HcuiEstimateActions from './estimates.actions';
import { HcuiEstimatesFacade } from './estimates.facade';
import { HubAction, mergeMapHubToAction, signalrConnected, signalrDisconnected, signalrHubUnstarted, startSignalRHub } from 'ngrx-signalr-core';

export const ngrxSignalr = {
  mergeMapHubToAction,
  startSignalRHub
};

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

  duplicateEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.duplicateEstimate),
      switchMap((action) =>
        this.estimateDataService.duplicateEstimate(action.estimateId).pipe(
          switchMap(() => {
            return EMPTY;
          }),
          catchError((error) => {
            return of(HcuiEstimateActions.duplicateEstimateFailed({ errorMessage: error }));
          })
        )
      )
    )
  );

  initRealtime$ = createEffect(() =>
    this.actions$.pipe(
      ofType(signalrHubUnstarted),
      map((hub) => ngrxSignalr.startSignalRHub(hub))
    )
  );


  listenToDuplicateEvents$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrConnected),
      ngrxSignalr.mergeMapHubToAction(({ hub }) => {
        const onDuplicateEstimateSuccess$ = hub
          .on<{ success: boolean; estimateId: string }>('DuplicateEstimateCompleted')
          .pipe(
            map((duplicateResult) => {
              this.toastService.success(
                "Estimate duplicated successfully"
              );
            return HcuiEstimateActions.duplicateEstimateSuccess({ estimateId: duplicateResult.estimateId });
            })
          );
        return merge(
          onDuplicateEstimateSuccess$
        );
      })
    )
  );

  hubDisconnected$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrDisconnected),
      map(() => {
        return HcuiEstimateActions.copyjobOrchestratorDisconnected();
      })
    )
  );

  constructor(
    protected estimateDataService: EstimateDataService,
    protected estimatesFacade: HcuiEstimatesFacade,
    protected toastService: ToastService,
    protected translocoService: TranslocoService,
    protected actions$: Actions,
    protected aptrinsicService: AptrinsicService,
    protected actionsHub$: Actions<HubAction>,
  ) {
    super(estimateDataService, estimatesFacade, toastService, translocoService, actions$, aptrinsicService);
  }
}
