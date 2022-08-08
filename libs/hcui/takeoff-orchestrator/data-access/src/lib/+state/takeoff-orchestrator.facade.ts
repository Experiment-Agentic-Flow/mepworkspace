import { Inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { createSignalRHub, stopSignalRHub } from 'ngrx-signalr-core';
import { Observable } from 'rxjs';
import { TakeoffOrchestratorConfig } from '../config/takeoff-orchestrator.config';
import { TakeoffOrchestratorPartialState } from './takeoff-orchestrator.reducer';
import * as TakeoffOrchestratorSelectors from './takeoff-orchestrator.selectors';

@Injectable({
  providedIn: 'root',
})
export class TakeoffOrchestratorFacade {
  hub$: Observable<{hubName: string; url: string }> = this.store.select(TakeoffOrchestratorSelectors.getHub);

  constructor(
    @Inject(TakeoffOrchestratorConfig) private takeoffOrchestratorConfig: TakeoffOrchestratorConfig,
    private store: Store<TakeoffOrchestratorPartialState>
  ) {}

  createTakeoffHubConnection(estimateId: string) {
    const hub = {
      url: this.takeoffOrchestratorConfig.takeoffSagaHubConfig.url + '?estimateId=' + estimateId,
      hubName: this.takeoffOrchestratorConfig.takeoffSagaHubConfig.hubName,
    };
    this.store.dispatch(createSignalRHub(hub));
  }

  disconnectTakeoffHub(estimateId: string) {
    const hub = {
      url: this.takeoffOrchestratorConfig.takeoffSagaHubConfig.url + '?estimateId=' + estimateId,
      hubName: this.takeoffOrchestratorConfig.takeoffSagaHubConfig.hubName,
    };
    this.store.dispatch(stopSignalRHub(hub));
  }
}
