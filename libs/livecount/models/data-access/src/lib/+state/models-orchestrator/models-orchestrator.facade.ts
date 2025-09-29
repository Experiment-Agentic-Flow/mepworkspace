import { Injectable } from '@angular/core';
import { Store, select } from '@ngrx/store';
import { ModelsOrchestratorQuery } from './models-orchestrator.selectors';
import * as ModelsOrchestratorActions from './models-orchestrator.actions';

@Injectable({
  providedIn: 'root',
})
export class ModelsOrchestratorFacade {
  isHubConnected$ = this.store.pipe(select(ModelsOrchestratorQuery.getHubConnectionStatus));
  isModelConversionInProgress$ = this.store.pipe(select(ModelsOrchestratorQuery.isModelConversionInProgress));

  constructor(private store: Store<any>) {}

  disconnectHub() {
    this.store.dispatch(ModelsOrchestratorActions.disconnectHubConnection());
  }

  resetHubConnection() {
    this.store.dispatch(ModelsOrchestratorActions.resetHubConnection());
  }
}