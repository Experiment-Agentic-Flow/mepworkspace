import { Inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { toObservable } from '@angular/core/rxjs-interop';
import {
  createSignalRHub,
  HubAction,
  signalrError,
  signalrHubUnstarted,
  startSignalRHub,
  stopSignalRHub,
  switchMapHubToAction,
} from 'ngrx-signalr-core';
import { combineLatest, filter, ignoreElements, map, merge, of, pairwise, startWith, switchMap, tap } from 'rxjs';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { CustomerApi } from '@hcworkspace/shared/platform/mep-license/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { ModelsApi } from '@hcworkspace/livecount/models/api';
import { QuantityTakeoffApi } from '@hcworkspace/livecount/quantity-takeoff/api';
import {
  QUANTITY_TAKEOFF_BASE_URI,
  QUANTITY_TAKEOFF_ORCHESTRATOR_BASE_URI,
} from '@hcworkspace/livecount/quantity-takeoff/tokens';
import {
  ModelConversionProgress,
  ModelConversionResponse,
  STAGE_PROGRESS_MAP,
} from '@hcworkspace/livecount/models/model';
import {
  ORCHESTRATOR_HUB_EVENTS,
  ORCHESTRATOR_HUB_NAME,
  QTO_HUB_EVENTS,
  QTO_HUB_NAME,
} from '../models/signalr-hub.models';

export const ngrxSignalr = {
  switchMapHubToAction,
  startSignalRHub,
  createSignalRHub,
  stopSignalRHub,
  signalrHubUnstarted,
  signalrError,
};

@Injectable()
export class QuantityTakeoffSignalREffects {
  constructor(
    private readonly actionsHub$: Actions<HubAction>,
    private readonly estimatesApi: EstimatesApi,
    private readonly authenticateApi: AuthenticateApi,
    private readonly customerApi: CustomerApi,
    private readonly featureFlagsApi: FeatureFlagsApi,
    private readonly modelsApi: ModelsApi,
    private readonly quantityTakeoffApi: QuantityTakeoffApi,
    @Inject(QUANTITY_TAKEOFF_BASE_URI) private readonly quantityTakeoffBaseURI: string,
    @Inject(QUANTITY_TAKEOFF_ORCHESTRATOR_BASE_URI) private readonly orchestratorBaseURI: string
  ) {}

  private getGroupId(customerId: string, userId: string, estimateId: string): string {
    return `${customerId}_${userId}_${estimateId}`;
  }

  private getQtoHub(groupId: string) {
    return {
      hubName: QTO_HUB_NAME,
      url: `${this.quantityTakeoffBaseURI}/quantitytakeoffhub?groupId=${groupId}`,
      automaticReconnect: true,
    };
  }

  private getOrchestratorHub(groupId: string) {
    return {
      hubName: ORCHESTRATOR_HUB_NAME,
      url: `${this.orchestratorBaseURI}/quantitytakeoffhub?groupId=${groupId}`,
      automaticReconnect: true,
      options: { timeout: 300000 },
    };
  }

  /**
   * Manages the lifecycle of both SignalR hub connections in response to estimate changes.
   * When the estimate changes, stops both hubs for the old estimate and creates new ones
   * for the new estimate. Uses pairwise() to compare previous and next context.
   */
  manageHubLifecycle$ = createEffect(() =>
    combineLatest([
      toObservable(this.customerApi.selectedCustomerId),
      toObservable(this.authenticateApi.userId),
      this.estimatesApi.selectedEstimateId$,
      toObservable(this.featureFlagsApi.getFlagStatus('LC_3dQuantityTakeoff')),
    ]).pipe(
      filter(
        ([customerId, userId, estimateId, has3DTakeoffLicense]) =>
          !!customerId && !!userId && !!estimateId && has3DTakeoffLicense
      ),
      map(([customerId, userId, estimateId]) => [customerId, userId, estimateId] as const),
      startWith(null as null),
      pairwise(),
      switchMap(([previous, current]) => {
        const actions: ReturnType<typeof ngrxSignalr.createSignalRHub | typeof ngrxSignalr.stopSignalRHub>[] = [];

        if (previous) {
          const [prevCustomerId, prevUserId, prevEstimateId] = previous;
          const prevGroupId = this.getGroupId(prevCustomerId, prevUserId, prevEstimateId);
          actions.push(ngrxSignalr.stopSignalRHub(this.getQtoHub(prevGroupId)));
          actions.push(ngrxSignalr.stopSignalRHub(this.getOrchestratorHub(prevGroupId)));
        }

        // `current` is always truthy here: `startWith(null)` puts null only as the first
        // element, so `pairwise()` never produces a pair where the second item is null.
        /* istanbul ignore else */
        if (current) {
          const [customerId, userId, estimateId] = current;
          const groupId = this.getGroupId(customerId, userId, estimateId);
          actions.push(ngrxSignalr.createSignalRHub(this.getQtoHub(groupId)));
          actions.push(ngrxSignalr.createSignalRHub(this.getOrchestratorHub(groupId)));
        }

        return of(...actions);
      })
    )
  );

  /**
   * Listens to events on the unified QTO hub (delete models, delete takeoff entries,
   * save takeoff with annotations) and delegates to the appropriate API methods.
   */
  listenToQuantityTakeoffHubEvents$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(ngrxSignalr.signalrHubUnstarted),
      filter((action) => action.hubName === QTO_HUB_NAME),
      ngrxSignalr.switchMapHubToAction(({ hub }) => {
        const deleteModelsSuccess$ = hub.on<string[]>(QTO_HUB_EVENTS.DeleteModelsSuccess).pipe(
          tap((modelIds: string[]) => this.modelsApi.handleDeleteModelsSignalRSuccess(modelIds)),
          ignoreElements()
        );

        const deleteModelsFailure$ = hub.on<string>(QTO_HUB_EVENTS.DeleteModelsFailure).pipe(
          tap((error: string) => this.modelsApi.handleDeleteModelsSignalRFailure(error)),
          ignoreElements()
        );

        const deleteTakeoffEntriesSuccess$ = hub.on<string>(QTO_HUB_EVENTS.DeleteTakeoffEntriesSuccess).pipe(
          tap((transactionId: string) =>
            this.quantityTakeoffApi.handleDeleteTakeoffEntriesSignalRSuccess(transactionId)
          ),
          ignoreElements()
        );

        const deleteTakeoffEntriesFailure$ = hub.on<string>(QTO_HUB_EVENTS.DeleteTakeoffEntriesFailure).pipe(
          tap((error: string) => this.quantityTakeoffApi.handleDeleteTakeoffEntriesSignalRFailure(error)),
          ignoreElements()
        );

        const saveTakeoffWithAnnotationsSuccess$ = hub
          .on<string[]>(QTO_HUB_EVENTS.SaveTakeoffWithAnnotationsSuccess)
          .pipe(
            tap((takeoffEntryIds: string[]) =>
              this.quantityTakeoffApi.handleSaveTakeoffWithAnnotationsSignalRSuccess(takeoffEntryIds)
            ),
            ignoreElements()
          );

        const saveTakeoffWithAnnotationsFailure$ = hub
          .on<string>(QTO_HUB_EVENTS.SaveTakeoffWithAnnotationsFailure)
          .pipe(
            tap((error: string) => this.quantityTakeoffApi.handleSaveTakeoffWithAnnotationsSignalRFailure(error)),
            ignoreElements()
          );

        return merge(
          deleteModelsSuccess$,
          deleteModelsFailure$,
          deleteTakeoffEntriesSuccess$,
          deleteTakeoffEntriesFailure$,
          saveTakeoffWithAnnotationsSuccess$,
          saveTakeoffWithAnnotationsFailure$,
          of(ngrxSignalr.startSignalRHub(hub))
        );
      })
    )
  );

  /**
   * Listens to model conversion events on the orchestrator hub and delegates
   * to ModelsApi (success, failure, progress updates).
   */
  listenToOrchestratorHubEvents$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(ngrxSignalr.signalrHubUnstarted),
      filter((action) => action.hubName === ORCHESTRATOR_HUB_NAME),
      ngrxSignalr.switchMapHubToAction(({ hub }) => {
        const modelConversionCompleted$ = hub
          .on<ModelConversionResponse>(ORCHESTRATOR_HUB_EVENTS.ModelConversionCompleted)
          .pipe(
            tap((response: ModelConversionResponse) =>
              this.modelsApi.handleModelConversionSuccess(response.jobModelId)
            ),
            ignoreElements()
          );

        const modelConversionFailed$ = hub.on<any>(ORCHESTRATOR_HUB_EVENTS.ModelConversionFailed).pipe(
          tap((response: any) => this.modelsApi.handleModelConversionFailure(response.jobModelId)),
          ignoreElements()
        );

        const modelConversionProgress$ = hub
          .on<ModelConversionProgress>(ORCHESTRATOR_HUB_EVENTS.ModelConversionProgressUpdated)
          .pipe(
            tap((progress: ModelConversionProgress) => {
              const percentage = STAGE_PROGRESS_MAP[progress.currentStage] || 0;
              this.modelsApi.updateModelConversionInProgress(percentage);
            }),
            ignoreElements()
          );

        return merge(
          modelConversionCompleted$,
          modelConversionFailed$,
          modelConversionProgress$,
          of(ngrxSignalr.startSignalRHub(hub))
        );
      })
    )
  );

  /**
   * Logs SignalR errors for both hubs.
   */
  hubError$ = createEffect(
    () =>
      this.actionsHub$.pipe(
        ofType(ngrxSignalr.signalrError),
        filter((action) => action.hubName === QTO_HUB_NAME || action.hubName === ORCHESTRATOR_HUB_NAME),
        tap((status) => {
          console.error(`SignalR Hub Error [${status.hubName}]:`, status.error);
        })
      ),
    { dispatch: false }
  );
}
