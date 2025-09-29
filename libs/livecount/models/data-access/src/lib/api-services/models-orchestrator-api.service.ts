import { Inject, Injectable, signal, Signal } from '@angular/core';
import { Store } from '@ngrx/store';
import { createSignalRHub, stopSignalRHub } from 'ngrx-signalr-core';
import { ModelsOrchestratorApi } from '@hcworkspace/livecount/models/api';
import { MODEL_QUANTITY_TAKEOFF_SAGA_HUB_HOST_BASE_URI } from '@hcworkspace/livecount/models/tokens';

/**
 * `TakeoffOrchestratorApiService`
 * Implements the TakeoffOrchestratorApi interface that provides access to takeoff orchestrator related state and operations
 *
 */
@Injectable({
  providedIn: 'root',
})
export class ModelsOrchestratorApiService implements ModelsOrchestratorApi {
  transactionIdSignal: Signal<string>;

  constructor(
    @Inject(MODEL_QUANTITY_TAKEOFF_SAGA_HUB_HOST_BASE_URI) private modelSagaHubURI,
    private store: Store<any>,
  ) {}

  public createHubConnection(estimateId: string, userId: string, transactionId: string) {
    const hub = {
      url: `${this.modelSagaHubURI.url}?estimateId=${estimateId}&userId=${userId}&transactionId=${transactionId}`,
      hubName: this.modelSagaHubURI.hubName,
      automaticReconnect: true,
    };

    this.transactionIdSignal = signal(transactionId);

    this.store.dispatch(createSignalRHub(hub));
  }

  public disconnectHub(estimateId: string, userId: string, transactionId: string) {
    const hub = {
      url: `${this.modelSagaHubURI.url}?estimateId=${estimateId}&userId=${userId}&transactionId=${transactionId}`,
      hubName: this.modelSagaHubURI.hubName,
    };

    this.transactionIdSignal = signal('');

    this.store.dispatch(stopSignalRHub(hub));
  }
}
