import { createAction, props, union } from '@ngrx/store';
import { UpdateTakeoffSagaRequest } from '@hcworkspace/takeoff/orchestrator/data-access';

export const updateTakeoff = createAction(
  '[TakeoffOrchestrator API] Update Takeoff',
  props<{ updateTakeoffInformation: UpdateTakeoffSagaRequest }>()
);

export const TakeoffOrchestratorCommands = {
  updateTakeoff,
};

const allTakeoffOrchestratorCommands = union(TakeoffOrchestratorCommands);
export type TakeoffOrchestratorCommandsUnion = typeof allTakeoffOrchestratorCommands;

