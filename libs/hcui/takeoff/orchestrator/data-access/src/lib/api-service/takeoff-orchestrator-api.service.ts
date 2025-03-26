import { Inject, Injectable } from '@angular/core';
import { TakeoffOrchestratorApi } from '@hcworkspace/takeoff/orchestrator/api';
import { Store } from '@ngrx/store';
import { TAKEOFF_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/hcui/takeoff/orchestrator/tokens';
import { TakeoffOrchestratorPartialState } from '../+state/takeoff-orchestrator.reducer';
import { createSignalRHub, stopSignalRHub } from 'ngrx-signalr-core';
import { TakeoffOrchestratorFacade } from '../+state/takeoff-orchestrator.facade';


/**
 * `TakeoffOrchestratorApiService`
 * Implements the TakeoffOrchestratorApi interface that provides access to takeoff orchestrator related state and operations
 *
 */
@Injectable({
  providedIn: 'root',
})
export class TakeoffOrchestratorApiService implements TakeoffOrchestratorApi {

  constructor(@Inject(TAKEOFF_SAGA_HUB_HOST_URI_BASE) private takeoffSagaHub,
    private store: Store<TakeoffOrchestratorPartialState>,
    private takeoffOrchestratorFacade: TakeoffOrchestratorFacade
  ) { }

  createTakeoffHubConnection(estimateId: string, userId: string) {
    const hub = {
      url: `${this.takeoffSagaHub.url}?estimateId=${estimateId}&userId=${userId}`,
      hubName: this.takeoffSagaHub.hubName,
      automaticReconnect: true,
    };
    this.store.dispatch(createSignalRHub(hub));
  }

  disconnectTakeoffHub(estimateId: string, userId: string) {
    const hub = {
      url: `${this.takeoffSagaHub.url}?estimateId=${estimateId}&userId=${userId}`,
      hubName: this.takeoffSagaHub.hubName,
    };
    this.store.dispatch(stopSignalRHub(hub));
  }

  updateTakeoffByScaleChange(drawingId: string, scaleMultiplierRatio: number) {
    return this.takeoffOrchestratorFacade.updateTakeoffByScaleChange({ drawingId, scaleMultiplierRatio });
  }
}
