import { Inject, Injectable } from '@angular/core';
import { EstimateDataService, EstimatesEffects } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { COPYJOB_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/shared/estimating/estimates/tokens';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { TranslocoService } from '@ngneat/transloco';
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
  signalrReconnecting,
  signalrDisconnected,
} from 'ngrx-signalr-core';
import { merge, of } from 'rxjs';
import { catchError, filter, map, mapTo, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import * as HcuiEstimateActions from './estimates.actions';
import { HcuiEstimatesFacade } from './estimates.facade';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Store } from '@ngrx/store';
import * as HcuiEstimateSelectors from './estimates.selectors';

export const ngrxSignalr = {
  switchMapHubToAction,
  startSignalRHub,
  createSignalRHub,
  stopSignalRHub,
  signalrHubUnstarted,
  signalrConnected,
  signalrError,
  signalrReconnecting
};

@Injectable()
export class HcuiEstimatesEffects extends EstimatesEffects {
  constructor(
    protected estimateDataService: EstimateDataService,
    protected estimatesFacade: HcuiEstimatesFacade,
    protected projectsFacade: ProjectsFacade,
    protected mepAuthenticateFacade: MepAuthenticateFacade,
    protected toastService: ToastService,
    protected translocoService: TranslocoService,
    protected actions$: Actions,
    protected aptrinsicService: AptrinsicService,
    protected actionsHub$: Actions<HubAction>,
    protected projectsApi: ProjectsApi,
    private store: Store,
    @Inject(COPYJOB_SAGA_HUB_HOST_URI_BASE) private copyJobSagaHub
  ) {
    super(
      estimateDataService,
      estimatesFacade,
      projectsFacade,
      toastService,
      translocoService,
      actions$,
      aptrinsicService,
    );
  }

  setNewEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.setNewEstimate),
      withLatestFrom(this.mepAuthenticateFacade.userId$),
      map(([action, userId]) => {
        return HcuiEstimateActions.setNewEstimateSuccess();
      })
    )
  );

  createEstimateHub$ = createEffect(() =>
      this.actions$.pipe(
        ofType(HcuiEstimateActions.setNewEstimateSuccess),
        withLatestFrom(this.mepAuthenticateFacade.userId$),
        map(([action, userId]) => {
          const hub = {
            url: `${this.copyJobSagaHub.url}?userId=${userId}`,
            hubName: this.copyJobSagaHub.hubName,
            automaticReconnect: true,
          };

          // this dispatches signalrHubUnstarted
          return ngrxSignalr.createSignalRHub(hub);
        })
      )
    );

  startEstimateHub$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrHubUnstarted),
      filter((action) => action.hubName == this.copyJobSagaHub.hubName),
      map((hub) => ngrxSignalr.startSignalRHub(hub))
    )
  );


  // createEstimateSignalRHubConnected$ = createEffect(() =>
  //   this.actionsHub$.pipe(
  //     ofType(signalrConnected),
  //     filter((action) => action.hubName == this.copyJobSagaHub.hubName),
  //     map((hub) => HcuiEstimateActions.createEstimateSignalRHubConnected(hub))
  //   )
  // );

  createEstimateJob$ = createEffect(() =>
    this.actions$.pipe(
      ofType(signalrConnected),
      filter((action) => action.hubName == this.copyJobSagaHub.hubName),
      withLatestFrom(this.store.select(HcuiEstimateSelectors.hcuiEstimatesQuery.getEstimateToCreate
      )),
      switchMap(([hub, action]) =>
        this.estimateDataService
          .createEstimateJob(
            action.estimateViewModel,
            action.generateNewProject,
            action.projectInfo,
            action.templateEstimateId,
            action.customerForestId
          )
          .pipe(
            map(() => {
              localStorage.setItem('lastCreatedEstimateId-' + action.userId, action.templateEstimateId);
              return HcuiEstimateActions.readyToCreateEstimateJob({
                  hubName: hub.hubName,
                  url: hub.url,
                  connectionId: hub.connectionId
              });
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

  listenToCreateEstimateJobEvents$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(HcuiEstimateActions.readyToCreateEstimateJob),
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
        return merge(onCreateEstimateSuccess$, onCreateEstimateError$);
      })
    )
  );

  stopCreateEstimateHub$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(HcuiEstimateActions.createEstimateJobSuccess, HcuiEstimateActions.createEstimateJobFailed),
      withLatestFrom(this.mepAuthenticateFacade.userId$),
      map(([_, userId]) => {
        const hub = {
          url: `${this.copyJobSagaHub.url}?userId=${userId}`,
          hubName: this.copyJobSagaHub.hubName,
        };

        return ngrxSignalr.stopSignalRHub(hub);
      })
    )
  );

  createEstimateJobFailed$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(HcuiEstimateActions.createEstimateJobFailed),
        tap(() => {
          this.toastService.error(this.translocoService.translate('mepEstimates.estimates.saveEstimateError'));
        })
      ),
    { dispatch: false }
  );

  hubDisconnected$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrDisconnected),
      filter((action) => action.hubName == this.copyJobSagaHub.hubName),
      map(() => {
        return HcuiEstimateActions.copyjobOrchestratorDisconnected();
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
