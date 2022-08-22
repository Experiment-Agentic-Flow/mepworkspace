import { Inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { createSignalRHub, stopSignalRHub } from 'ngrx-signalr-core';
import { TakeoffOrchestratorConfig } from '../config/takeoff-orchestrator.config';
import { TakeoffOrchestratorPartialState } from './takeoff-orchestrator.reducer';

export const ngrxSignalr = {
  createSignalRHub,
  stopSignalRHub,
};

@Injectable({
  providedIn: 'root',
})
export class TakeoffOrchestratorFacade {
  constructor(
    @Inject(TakeoffOrchestratorConfig) private takeoffOrchestratorConfig: TakeoffOrchestratorConfig,
    private store: Store<TakeoffOrchestratorPartialState>
  ) {}

  createTakeoffHubConnection(estimateId: string, userId: string) {
    const hub = {
      url: `${this.takeoffOrchestratorConfig.takeoffSagaHubConfig.url}?estimateId=${estimateId}&userId=${userId}`,
      hubName: this.takeoffOrchestratorConfig.takeoffSagaHubConfig.hubName,
    };
    this.store.dispatch(ngrxSignalr.createSignalRHub(hub));
  }

  disconnectTakeoffHub(estimateId: string, userId: string) {
    const hub = {
      url: `${this.takeoffOrchestratorConfig.takeoffSagaHubConfig.url}?estimateId=${estimateId}&userId=${userId}`,
      hubName: this.takeoffOrchestratorConfig.takeoffSagaHubConfig.hubName,
    };
    this.store.dispatch(ngrxSignalr.stopSignalRHub(hub));
  }
}
