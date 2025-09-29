import { Inject, Injectable, signal, Signal } from '@angular/core';
import { createSignalRHub, stopSignalRHub } from 'ngrx-signalr-core';
import { ModelsOrchestratorApi } from '@hcworkspace/livecount/models/api';
import { MODEL_QUANTITY_TAKEOFF_SAGA_HUB_HOST_BASE_URI } from '@hcworkspace/livecount/models/tokens';
import * as signalR from '@microsoft/signalr';

export const ngrxSignalr = {
  createSignalRHub,
  stopSignalRHub,
};

@Injectable({
  providedIn: 'root',
})
export class ModelsOrchestratorApiService implements ModelsOrchestratorApi {
  transactionIdSignal: Signal<string>;
  notificationGroupIdSignal: Signal<string>;

  constructor(@Inject(MODEL_QUANTITY_TAKEOFF_SAGA_HUB_HOST_BASE_URI) private modelSagaHubURI) {}

  public createHubConnection(userId: string, transactionId: string) {
    const hub = {
      url: `${this.modelSagaHubURI.url}?userId=${userId}&transactionId=${transactionId}`,
      hubName: this.modelSagaHubURI.hubName,
      automaticReconnect: true,
      options: {
        // Configure timeouts
        timeout: 300000, // 5 minutes
      } as signalR.IHttpConnectionOptions,
    };

    this.transactionIdSignal = signal(transactionId);
    const notificationGroupId: string = userId + '_' + transactionId;
    this.notificationGroupIdSignal = signal(notificationGroupId);
    return ngrxSignalr.createSignalRHub(hub);
  }

  public disconnectHub(userId: string, transactionId: string) {
    const hub = {
      url: `${this.modelSagaHubURI.url}?userId=${userId}&transactionId=${transactionId}`,
      hubName: this.modelSagaHubURI.hubName,
    };

    this.transactionIdSignal = signal('');
    return ngrxSignalr.stopSignalRHub(hub);
  }
}