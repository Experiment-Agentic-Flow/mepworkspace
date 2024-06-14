import { Injectable } from '@angular/core';
import { TakeoffOrchestratorApi } from '@hcworkspace/takeoff/orchestrator/api';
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

  constructor(private takeoffOrchestratorFacade: TakeoffOrchestratorFacade) {
  }

  createTakeoffHubConnection(estimateId: string, userId: string) {
    this.takeoffOrchestratorFacade.createTakeoffHubConnection(estimateId, userId);
  }
  disconnectTakeoffHub(estimateId: string, userId: string) {
    this.takeoffOrchestratorFacade.disconnectTakeoffHub(estimateId, userId);
  }

}
