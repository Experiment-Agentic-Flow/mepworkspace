import { Inject, Injectable, signal, Signal } from '@angular/core';
import { TAKEOFF_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/hcui/takeoff/orchestrator/tokens';
import { TakeoffAnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { TakeoffOrchestratorApi, TakeoffOrchestratorEvents } from '@hcworkspace/takeoff/orchestrator/api';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { createSignalRHub, stopSignalRHub } from 'ngrx-signalr-core';
import { map } from 'rxjs';
import * as TakeoffOrchestratorActions from '../+state/takeoff-orchestrator.actions';
import { TakeoffOrchestratorFacade } from '../+state/takeoff-orchestrator.facade';
import { TakeoffOrchestratorPartialState } from '../+state/takeoff-orchestrator.reducer';
import { takeoffOrchestratorQuery } from '../+state/takeoff-orchestrator.selectors';

/**
 * `TakeoffOrchestratorApiService`
 * Implements the TakeoffOrchestratorApi interface that provides access to takeoff orchestrator related state and operations
 *
 */
@Injectable({
  providedIn: 'root',
})
export class TakeoffOrchestratorApiService implements TakeoffOrchestratorApi {
  transactionIdSignal: Signal<string>;
  readonly isChangeScaleInProgress = this.takeoffOrchestratorFacade.isChangeScaleInProgress;

  constructor(
    @Inject(TAKEOFF_SAGA_HUB_HOST_URI_BASE) private takeoffSagaHub: { url: string; hubName: string },
    private store: Store<TakeoffOrchestratorPartialState>,
    private takeoffOrchestratorFacade: TakeoffOrchestratorFacade,
    private actions$: Actions
  ) {}

  linkSuccessResult$ = this.store.select(takeoffOrchestratorQuery.getLinkSuccessResult);
  isDeleteTakeoffSuccessfully$ = this.store.select(takeoffOrchestratorQuery.getDeleteTakeoffSuccessResult);
  deleteErrorInformation$ = this.store.select(takeoffOrchestratorQuery.getDeleteErrorInformation);
  linkErrorInformation$ = this.takeoffOrchestratorFacade.linkErrorInformation$.pipe(map(() => {}));
  unlinkErrorInformation$ = this.takeoffOrchestratorFacade.unlinkErrorInformation$.pipe(map(() => {}));
  isUnlinkedSuccessfully$ = this.store.select(takeoffOrchestratorQuery.getUnlinkSuccessResult);
  updateTakeoffByScaleChangeSuccess$ = this.actions$.pipe(
    ofType(TakeoffOrchestratorActions.updateTakeoffByScaleChangeSuccess),
    map((action) => ({
      drawingId: action.updateInformation.drawingId,
    }))
  );
  updateTakeoffSuccess$ = this.actions$.pipe(
    ofType(TakeoffOrchestratorEvents.updateTakeoffSuccess),
    map((action) => ({ estimateLineItemIds: action.estimateLineItemIds }))
  );

  createTakeoffHubConnection(estimateId: string, userId: string, transactionId: string) {
    const hub = {
      url: `${this.takeoffSagaHub.url}?estimateId=${estimateId}&userId=${userId}&transactionId=${transactionId}`,
      hubName: this.takeoffSagaHub.hubName,
      automaticReconnect: true,
    };

    this.transactionIdSignal = signal(transactionId);

    this.store.dispatch(createSignalRHub(hub));
  }

  disconnectTakeoffHub(estimateId: string, userId: string, transactionId: string) {
    const hub = {
      url: `${this.takeoffSagaHub.url}?estimateId=${estimateId}&userId=${userId}&transactionId=${transactionId}`,
      hubName: this.takeoffSagaHub.hubName,
    };

    this.transactionIdSignal = signal('');

    this.store.dispatch(stopSignalRHub(hub));
  }

  startDeleteTakeoff(deleteItems: {
    estimateLineItemIdList: string[];
    annotationGroupIdList: string[];
    estimateId: string;
  }) {
    this.takeoffOrchestratorFacade.startDeleteTakeoff(deleteItems);
  }

  unlinkLineItemAnnotation(unlinkItem: { estimateLineItemId: string; estimateId: string; annotationGroupId: string }) {
    this.takeoffOrchestratorFacade.unlinkLineItemAnnotation(unlinkItem);
  }

  setTakeoffAnnotationGroups(annotationGroups: TakeoffAnnotationGroup[]) {
    this.takeoffOrchestratorFacade.setTakeoffAnnotationGroups(annotationGroups);
  }
}
