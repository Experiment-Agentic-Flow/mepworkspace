export enum QuantityTakeoffOrchestratorActionTypes {
  DummyAction = '[Orchestrator] Dummy Action'
}

export class DummyAction {
  readonly type = QuantityTakeoffOrchestratorActionTypes.DummyAction;
}
