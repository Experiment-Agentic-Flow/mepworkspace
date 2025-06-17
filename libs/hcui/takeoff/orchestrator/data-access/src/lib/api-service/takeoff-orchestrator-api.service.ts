import { Inject, Injectable, signal, Signal } from '@angular/core';
import { TakeoffOrchestratorApi } from '@hcworkspace/takeoff/orchestrator/api';
import { Store } from '@ngrx/store';
import { TAKEOFF_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/hcui/takeoff/orchestrator/tokens';
import { TakeoffOrchestratorPartialState } from '../+state/takeoff-orchestrator.reducer';
import { createSignalRHub, stopSignalRHub } from 'ngrx-signalr-core';
import { TakeoffOrchestratorFacade } from '../+state/takeoff-orchestrator.facade';
import { Scale } from 'libs/shared/estimating/drawing-scales/model/src/lib/models/scales.model';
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

  constructor(
    @Inject(TAKEOFF_SAGA_HUB_HOST_URI_BASE) private takeoffSagaHub,
    private store: Store<TakeoffOrchestratorPartialState>,
    private takeoffOrchestratorFacade: TakeoffOrchestratorFacade
  ) {}

  linkSuccessResult$ = this.store.select(takeoffOrchestratorQuery.getLinkSuccessResult);
  isDeleteTakeoffSuccessfully$ = this.store.select(takeoffOrchestratorQuery.getDeleteTakeoffSuccessResult);
  deleteErrorInformation$ = this.store.select(takeoffOrchestratorQuery.getDeleteErrorInformation);
  unlinkErrorInformation$ = this.store.select(takeoffOrchestratorQuery.getUnlinkErrorInformation);
  updateScaleInformation$ = this.store.select(takeoffOrchestratorQuery.getUpdateScaleInformation);
  isUnlinkedSuccessfully$ = this.store.select(takeoffOrchestratorQuery.getUnlinkSuccessResult);  createTakeoffHubConnection(estimateId: string, userId: string, transactionId: string) {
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

  updateTakeoffByScaleChange(estimateId: string, newScale: Scale, drawingId: string, scaleMultiplierRatio: number) {
    return this.takeoffOrchestratorFacade.updateTakeoffByScaleChange({
      estimateId,
      newScale,
      drawingId,
      scaleMultiplierRatio,
    });
  }

  startDeleteTakeoff(deleteItems: { estimateLineItemIdList: string[]; annotationGroupIdList: string[]; estimateId: string }) {
    this.takeoffOrchestratorFacade.startDeleteTakeoff(deleteItems);
  }

  unlinkLineItemAnnotation(unlinkItem: { estimateLineItemId: string; estimateId: string; annotationGroupId: string }) {
    this.takeoffOrchestratorFacade.unlinkLineItemAnnotation(unlinkItem);
  }
}
