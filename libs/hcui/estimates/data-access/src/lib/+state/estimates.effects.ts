import { Inject, Injectable } from '@angular/core';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { EstimateDataService, EstimatesEffects } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { COPYJOB_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/shared/estimating/estimates/tokens';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import {
  HubAction,
  createSignalRHub,
  signalrConnected,
  signalrDisconnected,
  signalrError,
  signalrHubUnstarted,
  startSignalRHub,
  stopSignalRHub,
  switchMapHubToAction,
} from 'ngrx-signalr-core';
import { EMPTY, merge, of } from 'rxjs';
import { catchError, filter, map, mapTo, mergeMap, switchMap, withLatestFrom } from 'rxjs/operators';
import * as HcuiEstimateActions from './estimates.actions';
import { HcuiEstimatesFacade } from './estimates.facade';

export const ngrxSignalr = {
  switchMapHubToAction,
  startSignalRHub,
  createSignalRHub,
  stopSignalRHub,
  signalrHubUnstarted,
  signalrConnected,
  signalrDisconnected,
  signalrError,
};

@Injectable()
export class HcuiEstimatesEffects extends EstimatesEffects {
  constructor(
    protected actions$: Actions,
    protected actionsHub$: Actions<HubAction>,
    protected annotationsApi: AnnotationsApi,
    protected aptrinsicService: AptrinsicService,
    protected authenticateApi: AuthenticateApi,
    protected estimateDataService: EstimateDataService,
    protected estimatesFacade: HcuiEstimatesFacade,
    protected featureFlagsApi: FeatureFlagsApi,
    protected projectsFacade: ProjectsFacade,
    protected toastService: ToastService,
    protected translocoService: TranslocoService,
    @Inject(COPYJOB_SAGA_HUB_HOST_URI_BASE) private copyJobSagaHub
  ) {
    super(
      actions$,
      annotationsApi,
      aptrinsicService,
      estimateDataService,
      estimatesFacade,
      projectsFacade,
      toastService,
      translocoService
    );
  }

  createEstimateHub$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.startCreateEstimateJob),
      withLatestFrom(this.authenticateApi.userId$, this.estimatesFacade.estimateToCreate$),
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
      ofType(HcuiEstimateActions.createEstimateJob),
      switchMap((action) =>
        this.estimateDataService
          .createEstimateJob(
            action.estimate,
            action.isNewProject,
            action.projectInfo,
            action.templateEstimateId,
            action.customerForestId
          )
          .pipe(
            switchMap(() => {
              localStorage.setItem('lastCreatedEstimateId-' + action.userId, action.templateEstimateId);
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

  createEstimateNewSignalrFlow$ = createEffect(() =>
    this.actions$.pipe(
      ofType(signalrConnected),
      filter((action) => action.hubName == this.copyJobSagaHub.hubName),
      withLatestFrom(
        this.authenticateApi.userId$,
        this.estimatesFacade.estimateToCreate$,
        this.featureFlagsApi.featureDevCreateEstimateIssue$
      ),
      filter(([_, , , isNewSignalrFlow]) => isNewSignalrFlow),
      switchMap(([_, userId, estimateToCreate]) =>
        this.estimateDataService
          .createEstimateJob(
            estimateToCreate.estimateViewModel,
            estimateToCreate.generateNewProject,
            estimateToCreate.projectInfo,
            estimateToCreate.templateEstimateId,
            estimateToCreate.customerForest,
            estimateToCreate.transactionId
          )
          .pipe(
            switchMap(() => {
              localStorage.setItem('lastCreatedEstimateId-' + userId, estimateToCreate.templateEstimateId);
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

  createEstimateJobSuccess$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(HcuiEstimateActions.createEstimateJobSuccess),
      withLatestFrom(
        this.authenticateApi.userId$,
        this.estimatesFacade.estimateToCreate$,
        this.featureFlagsApi.featureDevCreateEstimateIssue$
      ),
      filter(([_, userId, estimateToCreate, isNewSignalrFlow]) => !!isNewSignalrFlow),
      mergeMap(([_, userId, estimateToCreate, isNewSignalrFlow]) => {
        const hub = {
          url: `${this.copyJobSagaHub.url}?userId=${userId}&transactionId=${estimateToCreate.transactionId}`,
          hubName: this.copyJobSagaHub.hubName,
          automaticReconnect: true,
        };

        return [
          ngrxSignalr.stopSignalRHub(hub), // this dispatches signalrDisconnected
          HcuiEstimateActions.clearEstimateToCreate(),
          HcuiEstimateActions.openEstimateOnCreateSuccess(),
        ];
      })
    )
  );

  createEstimateJobFailed$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(HcuiEstimateActions.createEstimateJobFailed),
      withLatestFrom(
        this.authenticateApi.userId$,
        this.estimatesFacade.estimateToCreate$,
        this.featureFlagsApi.featureDevCreateEstimateIssue$
      ),
      mergeMap(([action, userId, estimateToCreate, isNewSignalrFlow]) => {
        this.toastService.error(this.translocoService.translate('mepEstimates.estimates.saveEstimateError'));

        if (isNewSignalrFlow) {
          const hub = {
            url: `${this.copyJobSagaHub.url}?userId=${userId}&transactionId=${estimateToCreate.transactionId}`,
            hubName: this.copyJobSagaHub.hubName,
            automaticReconnect: true,
          };

          return [
            ngrxSignalr.stopSignalRHub(hub), // this dispatches signalrDisconnected
            HcuiEstimateActions.clearEstimateToCreate(),
          ];
        }
        return EMPTY;
      })
    )
  );

  hubError$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrError),
      filter((action) => action.hubName == this.copyJobSagaHub.hubName),
      withLatestFrom(this.featureFlagsApi.featureDevCreateEstimateIssue$),
      filter(([_, isNewSignalrFlow]) => isNewSignalrFlow),
      map(([status, _]) => {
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
