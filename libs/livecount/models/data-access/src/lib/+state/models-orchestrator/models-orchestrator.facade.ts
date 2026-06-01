import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as ModelsOrchestratorActions from './models-orchestrator.actions';

@Injectable({
  providedIn: 'root',
})
export class ModelsOrchestratorFacade {
  constructor(private store: Store<any>) {}

  createHubConnection(): void {
    this.store.dispatch(ModelsOrchestratorActions.createHubConnection());
  }

  disconnectHubConnection(): void {
    this.store.dispatch(ModelsOrchestratorActions.disconnectHubConnection());
  }
}