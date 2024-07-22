import { Inject, Injectable } from '@angular/core';
import { EstimateDataService, EstimatesEffects } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { COPYJOB_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/shared/estimating/estimates/tokens';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import {
  HubAction,
  switchMapHubToAction,
  signalrHubUnstarted,
  startSignalRHub,
  createSignalRHub,
  stopSignalRHub,
  signalrConnected,
  signalrError,
  signalrReconnected,
  signalrReconnecting,
} from 'ngrx-signalr-core';
import { EMPTY, merge, of } from 'rxjs';
import { catchError, filter, map, mapTo, mergeMap, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import * as HcuiEstimateActions from './estimates.actions';
import { HcuiEstimatesFacade } from './estimates.facade';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

export const ngrxSignalr = {
  switchMapHubToAction,
  startSignalRHub,
  createSignalRHub,
  stopSignalRHub,
  signalrHubUnstarted,
  signalrConnected,
  signalrError,
};

@Injectable()
export class HcuiEstimatesEffects extends EstimatesEffects {
  constructor(
    protected estimateDataService: EstimateDataService,
    protected estimatesFacade: HcuiEstimatesFacade,
    protected projectsFacade: ProjectsFacade,
    protected wbsFacade: WbsFacade,
    protected mepAuthenticateFacade: MepAuthenticateFacade,
    protected toastService: ToastService,
    protected translocoService: TranslocoService,
    protected actions$: Actions,
    protected aptrinsicService: AptrinsicService,
    protected actionsHub$: Actions<HubAction>,
    protected projectsApi: ProjectsApi,
    @Inject(COPYJOB_SAGA_HUB_HOST_URI_BASE) private copyJobSagaHub
  ) {
    super(
      estimateDataService,
      estimatesFacade,
      projectsFacade,
      toastService,
      translocoService,
      actions$,
      aptrinsicService
    );
  }

  createEstimateHub$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.startCreateEstimateJob),
      withLatestFrom(this.mepAuthenticateFacade.userId$, this.estimatesFacade.estimateToCreate$),
      map(([_, userId, estimateToCreate]) => {
        const hub = {
          url: `${this.copyJobSagaHub.url}?userId=${userId}&transactionId=${estimateToCreate.transactionId}`,
          hubName: this.copyJobSagaHub.hubName,
          automaticReconnect: true,
        };

        // this dispatches signalrHubUnstarted
        return ngrxSignalr.createSignalRHub(hub);
      })
    )
  );

  listenToCreateEstimateJobEvents$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrHubUnstarted),
      filter((action) => action.hubName == this.copyJobSagaHub.hubName),
      ngrxSignalr.switchMapHubToAction(({ hub }) => {
        const onCreateEstimateSuccess$ = hub
          .on<{ success: boolean; estimate?: Estimate; errorMessage?: string }>('CreateEstimateCompleted')
          .pipe(
            map((createResult) => {
              return HcuiEstimateActions.createEstimateJobSuccess({ createEstimateInformation: createResult });
            })
          );
        const onCreateEstimateError$ = hub
          .on<{ success: boolean; estimate?: Estimate; errorMessage?: string }>('CreateEstimateFailed')
          .pipe(
            map((createResult) => {
              return HcuiEstimateActions.createEstimateJobFailed({ createEstimateInformation: createResult });
            })
          );
        return merge(onCreateEstimateSuccess$, onCreateEstimateError$, of(ngrxSignalr.startSignalRHub(hub))); // this dispatches signalrConnected
      })
    )
  );

  createEstimateJob$ = createEffect(() =>
    this.actions$.pipe(
      ofType(signalrConnected, signalrReconnected),
      filter((action) => action.hubName == this.copyJobSagaHub.hubName),
      withLatestFrom(this.mepAuthenticateFacade.userId$, this.estimatesFacade.estimateToCreate$, this.wbsFacade.customerForestId$),
      switchMap(([_, userId, estimateToCreate, customerForestId]) =>
        this.estimateDataService
          .createEstimateJob(
            estimateToCreate.transactionId ,
            estimateToCreate.estimateViewModel,
            estimateToCreate.generateNewProject,
            estimateToCreate.projectInfo,
            estimateToCreate.templateEstimateId,
            customerForestId
          )
          .pipe(
            switchMap(() => {
              localStorage.setItem(
                'lastCreatedEstimateId-' + userId,
                estimateToCreate.templateEstimateId
              );
              return EMPTY;
            }),
            catchError((error) => {
              return of(
                HcuiEstimateActions.createEstimateJobFailed({
                  createEstimateInformation: { success: false, errorMessage: error },
                })
              );
            })
          )
      )
    )
  );

  createEstimateJobDone$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(HcuiEstimateActions.createEstimateJobSuccess, HcuiEstimateActions.createEstimateJobFailed),
      withLatestFrom(this.mepAuthenticateFacade.userId$, this.estimatesFacade.estimateToCreate$),
      map(([action, userId, estimateToCreate]) => {
        const hub = {
          url: `${this.copyJobSagaHub.url}?userId=${userId}&transactionId=${estimateToCreate.transactionId}`,
          hubName: this.copyJobSagaHub.hubName,
          automaticReconnect: true,
        };

        if(action.type === HcuiEstimateActions.createEstimateJobFailed.type) {
          this.toastService.error(this.translocoService.translate('mepEstimates.estimates.saveEstimateError'));
        }

        return ngrxSignalr.stopSignalRHub(hub);
      }),
      mergeMap(stopHubAction => [
        stopHubAction,
        HcuiEstimateActions.clearEstimateToCreate()
      ])
    )
  );

  hubError$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrError),
      filter((action) => action.hubName == this.copyJobSagaHub.hubName),
      tap((status) => {
        return HcuiEstimateActions.createEstimateJobFailed({
          createEstimateInformation: { success: false, errorMessage: status.error },
        });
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
}
