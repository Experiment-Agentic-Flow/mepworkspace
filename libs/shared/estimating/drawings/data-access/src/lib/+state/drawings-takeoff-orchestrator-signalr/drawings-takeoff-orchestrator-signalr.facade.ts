import { Injectable } from "@angular/core";;
import { Store } from "@ngrx/store";
import * as DrawingsTakeoffOrchestratorSignalRActions from "./drawings-takeoff-orchestrator-signalr.actions";

@Injectable({
  providedIn: 'root',
})
export class DrawingsTakeoffOrchestratorSignalRFacade {
  constructor(
    private store: Store<any>
  ) {}

  createTakeoffHubConnection(estimateId: string, userId: string, transactionId: string) {
    this.store.dispatch(DrawingsTakeoffOrchestratorSignalRActions.createTakeoffHubConnection({ estimateId, userId, transactionId }));
  }

  disconnectTakeoffHub(estimateId: string, userId: string, transactionId: string) {
    this.store.dispatch(DrawingsTakeoffOrchestratorSignalRActions.disconnectTakeoffHub({ estimateId, userId, transactionId }));
  }
}
