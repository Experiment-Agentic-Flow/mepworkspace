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
  signalrReconnected,
} from 'ngrx-signalr-core';
import { EMPTY, merge, of } from 'rxjs';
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
  signalrReconnecting,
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
      aptrinsicService
    );
  }

  setNewEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.setNewEstimate),
      map(() => {
        return HcuiEstimateActions.setNewEstimateSuccess();
      })
    )
  );

  createEstimateHub$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.setNewEstimateSuccess),
      withLatestFrom(
        //this.mepAuthenticateFacade.userId$,
        this.store.select(HcuiEstimateSelectors.hcuiEstimatesQuery.getEstimateToCreate)
      ),
      map(([_, estimateToCreate]) => {
        const hub = {
          url: `${this.copyJobSagaHub.url}?userId=${estimateToCreate.userId}&estimateId=${estimateToCreate.estimateId}`,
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

  createEstimateSignalRHubConnected$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrConnected),
      filter((action) => action.hubName == this.copyJobSagaHub.hubName),
      map((hub) => HcuiEstimateActions.createEstimateSignalRHubConnected(hub))
    )
  );

  createEstimateJob$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.createEstimateSignalRHubConnected),
      filter((action) => action.hubName == this.copyJobSagaHub.hubName),
      withLatestFrom(this.store.select(HcuiEstimateSelectors.hcuiEstimatesQuery.getEstimateToCreate)),
      switchMap(([hub, estimateToCreate]) =>
        this.estimateDataService
          .createEstimateJob(
            estimateToCreate.estimateId,
            estimateToCreate.estimateViewModel,
            estimateToCreate.generateNewProject,
            estimateToCreate.projectInfo,
            estimateToCreate.templateEstimateId,
            estimateToCreate.customerForestId
          )
          .pipe(
            switchMap(() => {
              localStorage.setItem('lastCreatedEstimateId-' + estimateToCreate.userId, estimateToCreate.templateEstimateId);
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

  stopCreateEstimateHub$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(HcuiEstimateActions.createEstimateJobSuccess, HcuiEstimateActions.createEstimateJobFailed),
      withLatestFrom(
        this.mepAuthenticateFacade.userId$,
        this.store.select(HcuiEstimateSelectors.hcuiEstimatesQuery.getEstimateToCreate)
      ),
      map(([action, userId, estimateToCreate]) => {
        const hub = {
          url: `${this.copyJobSagaHub.url}?userId=${userId}&estimateId=${estimateToCreate.estimateId}`,
          hubName: this.copyJobSagaHub.hubName,
          automaticReconnect: true,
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
