import { computed, inject, Inject, Injectable, Signal } from '@angular/core';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { EstimateDataService, EstimatesEffects } from '@hcworkspace/shared/estimating/estimates/data-access';
import { HcuiEstimateDataService } from '../services/estimate-data.service';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import {
  COPYJOB_SAGA_HUB_HOST_URI_BASE,
  ESTIMATE_DATA_SAGA_HUB_HOST_URI_BASE,
} from '@hcworkspace/shared/estimating/estimates/tokens';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';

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
import { catchError, filter, first, map, mapTo, mergeMap, switchMap, withLatestFrom } from 'rxjs/operators';
import * as HcuiEstimateActions from './estimates.actions';
import { HcuiEstimatesFacade } from './estimates.facade';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../estimates-flags';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { Guid } from 'guid-typescript';
import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';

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
  private readonly isTruEst_DEV_EstimateOrchestration: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_DEV_EstimateOrchestration
  );

  private readonly sagaHubUrl: Signal<string> = computed(() => {
    return this.isTruEst_DEV_EstimateOrchestration() ? this.estimateDataSagaHub.url : this.copyJobSagaHub.url;
  });

  private readonly hubName: Signal<string> = computed(() => {
    return this.isTruEst_DEV_EstimateOrchestration() ? this.estimateDataSagaHub.hubName : this.copyJobSagaHub.hubName;
  });

  private hcuiEstimateService = inject(HcuiEstimateDataService);
  private projectsApi = inject(ProjectsApi);

  constructor(
    protected actions$: Actions,
    protected actionsHub$: Actions<HubAction>,
    protected annotationsApi: AnnotationsApi,
    protected aptrinsicService: AptrinsicService,
    protected authenticateApi: AuthenticateApi,
    protected estimateDataService: EstimateDataService,
    protected estimatesFacade: HcuiEstimatesFacade,
    protected projectsFacade: ProjectsFacade,
    protected toastService: ToastService,
    protected translocoService: TranslocoService,
    @Inject(COPYJOB_SAGA_HUB_HOST_URI_BASE) private copyJobSagaHub,
    @Inject(ESTIMATE_DATA_SAGA_HUB_HOST_URI_BASE) private estimateDataSagaHub,
    private featureFlagsApi: FeatureFlagsApi,
    @Inject(ENVIRONMENT_TYPE) private environmentType: string,
    private applicationSettingsApi: ApplicationSettingsApi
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
      ofType(HcuiEstimateActions.startCreateEstimate),
      withLatestFrom(this.authenticateApi.userId$, this.estimatesFacade.estimateToCreate$),
      map(([_, userId, estimateToCreate]) => {
        const hub = {
          url: `${this.sagaHubUrl()}?userId=${userId}&transactionId=${estimateToCreate.transactionId}`,
          hubName: this.hubName(),
          automaticReconnect: true,
        };

        // this dispatches signalrHubUnstarted
        return ngrxSignalr.createSignalRHub(hub);
      })
    )
  );

  listenToCreateEstimateEvents$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrHubUnstarted),
      filter((action) => action.hubName == this.copyJobSagaHub.hubName),
      ngrxSignalr.switchMapHubToAction(({ hub }) => {
        const onCreateEstimateSuccess$ = hub
          .on<{ success: boolean; estimate?: Estimate; errorMessage?: string }>('CreateEstimateCompleted')
          .pipe(
            map((createResult) => {
              return HcuiEstimateActions.createEstimateByOrchestratorSuccess({
                createEstimateInformation: createResult,
              });
            })
          );
        const onCreateEstimateError$ = hub
          .on<{ success: boolean; estimate?: Estimate; errorMessage?: string }>('CreateEstimateFailed')
          .pipe(
            map((createResult) => {
              return HcuiEstimateActions.createEstimateByOrchestratorFailed({
                createEstimateInformation: createResult,
              });
            })
          );
        const onCreateEstimateWithTakeoffSuccess$ = hub
          .on<{ success: boolean; estimate?: Estimate; errorMessage?: string }>('CreateEstimateWithTakeoffCompleted')
          .pipe(
            map((createResult) => {
              const allUSerProject = this.projectsApi.allProjects();

              const projectForEstimate = allUSerProject.find((p) => p.id === createResult.estimate.projectId);

              createResult.estimate = {
                ...createResult.estimate,
                projectName: projectForEstimate
                  ? projectForEstimate.name
                  : this.translocoService.translate('mepEstimates.notInvitedToProject'),
                hasAccessToProject: !!projectForEstimate,
              };

              return HcuiEstimateActions.createEstimateWithTakeoffSuccess({
                createEstimateInformation: createResult,
              });
            })
          );
        const onCreateEstimateWithTakeoffError$ = hub
          .on<{ success: boolean; estimate?: Estimate; errorMessage?: string }>('CreateEstimateWithTakeoffFailed')
          .pipe(
            map((createResult) => {
              return HcuiEstimateActions.createEstimateWithTakeoffFailed({
                createEstimateInformation: createResult,
              });
            })
          );
        return merge(
          onCreateEstimateSuccess$,
          onCreateEstimateError$,
          onCreateEstimateWithTakeoffSuccess$,
          onCreateEstimateWithTakeoffError$,
          of(ngrxSignalr.startSignalRHub(hub))
        ); // this dispatches signalrConnected
      })
    )
  );

  onHubConnected$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrConnected),
      filter((action) => action.hubName == this.hubName()),
      withLatestFrom(this.estimatesFacade.estimateToCreate$),
      map(([_, estimateToCreate]) => {
        return estimateToCreate.withTakeoff
          ? HcuiEstimateActions.copyEstimateWithTakeoff()
          : HcuiEstimateActions.createEstimateByOrchestrator();
      })
    )
  );

  createEstimateByOrchestrator$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.createEstimateByOrchestrator),
      withLatestFrom(this.authenticateApi.userId$, this.estimatesFacade.estimateToCreate$),
      switchMap(([_, userId, estimateToCreate]) => {
        const serviceResponse = this.isTruEst_DEV_EstimateOrchestration()
          ? this.estimateDataService.createEstimateByOrchestrator(
              estimateToCreate.estimateViewModel,
              estimateToCreate.generateNewProject,
              estimateToCreate.projectInfo,
              estimateToCreate.templateEstimateId,
              estimateToCreate.customerForest,
              estimateToCreate.transactionId
            )
          : this.estimateDataService.createEstimateSaga(
              estimateToCreate.estimateViewModel,
              estimateToCreate.generateNewProject,
              estimateToCreate.projectInfo,
              estimateToCreate.templateEstimateId,
              estimateToCreate.customerForest,
              estimateToCreate.transactionId
            );

        return serviceResponse.pipe(
          switchMap(() => {
            localStorage.setItem('lastCreatedEstimateId-' + userId, estimateToCreate.templateEstimateId);
            return EMPTY;
          }),
          catchError((error) => {
            return of(
              HcuiEstimateActions.createEstimateByOrchestratorFailed({
                createEstimateInformation: { success: false, errorMessage: error },
              })
            );
          })
        );
      })
    )
  );

  createEstimateSuccess$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(HcuiEstimateActions.createEstimateByOrchestratorSuccess),
      withLatestFrom(this.authenticateApi.userId$, this.estimatesFacade.estimateToCreate$),
      mergeMap(([_, userId, estimateToCreate]) => {
        const hub = {
          url: `${this.sagaHubUrl()}?userId=${userId}&transactionId=${estimateToCreate.transactionId}`,
          hubName: this.hubName(),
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

  createEstimateFailed$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(HcuiEstimateActions.createEstimateByOrchestratorFailed),
      withLatestFrom(this.authenticateApi.userId$, this.estimatesFacade.estimateToCreate$),
      mergeMap(([_, userId, estimateToCreate]) => {
        this.toastService.error(this.translocoService.translate('mepEstimates.estimates.saveEstimateError'));

        const hub = {
          url: `${this.sagaHubUrl()}?userId=${userId}&transactionId=${estimateToCreate.transactionId}`,
          hubName: this.hubName(),
          automaticReconnect: true,
        };

        return [
          ngrxSignalr.stopSignalRHub(hub), // this dispatches signalrDisconnected
          HcuiEstimateActions.clearEstimateToCreate(),
        ];
      })
    )
  );

  hubError$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrError),
      filter((action) => action.hubName == this.hubName()),
      withLatestFrom(this.estimatesFacade.estimateToCreate$),
      map(([status, estimateToCreate]) => {
        return estimateToCreate.withTakeoff
          ? HcuiEstimateActions.createEstimateWithTakeoffFailed({
              createEstimateInformation: { success: false, errorMessage: status.error },
            })
          : HcuiEstimateActions.createEstimateByOrchestratorFailed({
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

  initializeCopyEstimateTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.setIsOnCopyEstimateTakeoff),
      filter((action) => action.isOnCopyEstimateTakeoff),
      withLatestFrom(this.authenticateApi.userId$),
      switchMap(([_, userId]) => {
        return this.estimatesFacade.selectedEstimate$.pipe(
          first((selectedEstimate) => !!selectedEstimate),
          map((selectedEstimate) =>
            this.hcuiEstimateService.isValidMcaaToken(selectedEstimate)
              ? HcuiEstimateActions.buildEstimateToCreateForCopy()
              : HcuiEstimateActions.setIsInvalidMcaaToken({ invalid: true })
          )
        );
      }),
      catchError((error) => {
        console.error('Error getting selected estimate:', error);
        return of(HcuiEstimateActions.copyEstimateWithTakeoffFailed());
      })
    )
  );

  buildEstimateToCreateForCopy$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.buildEstimateToCreateForCopy),
      withLatestFrom(this.authenticateApi.userId$, this.estimatesFacade.selectedEstimate$),
      switchMap(([_, userId, selectedEstimate]) => {
        const transactionId = Guid.create().toString();
        const hcuiSelectedEstimate = selectedEstimate as HcuiEstimate;
        this.estimatesFacade.setEstimateToCreateForCopy({
          transactionId: transactionId,
          estimateViewModel: {
            id: selectedEstimate.id,
            name: selectedEstimate.name,
            workBreakdownTreeList: hcuiSelectedEstimate.workBreakdownTreeList,
          } as HcuiEstimate,
          projectInfo: { projectName: selectedEstimate.projectName, projectId: selectedEstimate.projectId },
          generateNewProject: false,
          customerForest: `MepWbsCustomerForest_${this.applicationSettingsApi.applicationSettings().tenant}_${this.environmentType}`,
          withTakeoff: true,
        });

        const hub = {
          url: `${this.sagaHubUrl()}?userId=${userId}&transactionId=${transactionId}`,
          hubName: this.hubName(),
          automaticReconnect: true,
        };

        return of(ngrxSignalr.createSignalRHub(hub));
      })
    )
  );

  copyEstimateWithTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.copyEstimateWithTakeoff),
      withLatestFrom(this.estimatesFacade.estimateToCreate$),
      switchMap(([_, estimateToCreate]) => {
        return this.hcuiEstimateService.copyEstimate(estimateToCreate).pipe(
          switchMap(() => {
            return EMPTY;
          }),
          catchError(() => {
            return of(
              HcuiEstimateActions.createEstimateWithTakeoffFailed({
                createEstimateInformation: { success: false, errorMessage: 'Error copying estimate' },
              })
            );
          })
        );
      })
    )
  );

  createEstimateWithTakeoffSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.createEstimateWithTakeoffSuccess),
      withLatestFrom(this.authenticateApi.userId$, this.estimatesFacade.estimateToCreate$),
      mergeMap(([_, userId, estimateToCreate]) => {
        const hub = {
          url: `${this.sagaHubUrl()}?userId=${userId}&transactionId=${estimateToCreate.transactionId}`,
          hubName: this.hubName(),
          automaticReconnect: true,
        };

        this.toastService.success(this.translocoService.translate('mepEstimates.estimates.copyEstimateSuccess'));

        return [
          ngrxSignalr.stopSignalRHub(hub), // this dispatches signalrDisconnected
          HcuiEstimateActions.clearEstimateToCreate(),
          HcuiEstimateActions.copyEstimateWithTakeoffSuccess(),
        ];
      })
    )
  );

  createEstimateWithTakeoffFailed$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.createEstimateWithTakeoffFailed),
      withLatestFrom(this.authenticateApi.userId$, this.estimatesFacade.estimateToCreate$),
      switchMap(([_, userId, estimateToCreate]) => {
        const hub = {
          url: `${this.sagaHubUrl()}?userId=${userId}&transactionId=${estimateToCreate.transactionId}`,
          hubName: this.hubName(),
          automaticReconnect: true,
        };

        this.toastService.error(this.translocoService.translate('mepEstimates.estimates.saveEstimateError'));

        return [
          ngrxSignalr.stopSignalRHub(hub), // this dispatches signalrDisconnected
          HcuiEstimateActions.clearEstimateToCreate(),
          HcuiEstimateActions.copyEstimateWithTakeoffFailed(),
        ];
      })
    )
  );
}
