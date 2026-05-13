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
  private transactionId: string;
  notificationGroupIdSignal: Signal<string>;

  constructor(@Inject(MODEL_QUANTITY_TAKEOFF_SAGA_HUB_HOST_BASE_URI) private modelSagaHubURI) {}

  public createHubConnection(userId: string, transactionId: string) {
    this.transactionId = transactionId;
    const hub = {
      url: `${this.modelSagaHubURI.url}?userId=${userId}&transactionId=${this.transactionId}`,
      hubName: this.modelSagaHubURI.hubName,
      automaticReconnect: true,
      options: {
        // Configure timeouts
        timeout: 300000, // 5 minutes
      } as signalR.IHttpConnectionOptions,
    };

    const notificationGroupId: string = userId + '_' + this.transactionId;
    this.notificationGroupIdSignal = signal(notificationGroupId);
    return ngrxSignalr.createSignalRHub(hub);
  }

  public disconnectHub(userId: string) {
    const hub = {
      url: `${this.modelSagaHubURI.url}?userId=${userId}&transactionId=${this.transactionId}`,
      hubName: this.modelSagaHubURI.hubName,
    };

    this.transactionId = '';
    this.notificationGroupIdSignal = signal('');
    return ngrxSignalr.stopSignalRHub(hub);
  }
}