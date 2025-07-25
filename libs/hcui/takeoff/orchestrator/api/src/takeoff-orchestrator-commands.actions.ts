import { createAction, props, union } from '@ngrx/store';
import { UpdateTakeoffSagaRequest } from '@hcworkspace/takeoff/orchestrator/data-access';
import { ActionType } from '@hcworkspace/shared/estimating/annotations/model';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { EditTypicalRequest } from '@hcworkspace/hcui/takeoff/orchestrator/model';

export const updateTakeoff = createAction(
  '[TakeoffOrchestrator API] Update Takeoff',
  props<{ updateTakeoffInformation: UpdateTakeoffSagaRequest; actionType: ActionType }>()
);

export const updateTakeoffByScaleChange = createAction(
  '[TakeoffOrchestrator API] Update Takeoff By Scale Change',
  props<{ estimateId: string; newScale: Scale; drawingId: string; scaleMultiplierRatio: number }>()
);

export const editTypical = createAction(
  '[TakeoffOrchestrator API] Edit Typical',
  props<{ editTypicalRequest: EditTypicalRequest }>()
);

export const TakeoffOrchestratorCommands = {
  updateTakeoff,
  updateTakeoffByScaleChange,
  editTypical,
};

const allTakeoffOrchestratorCommands = union(TakeoffOrchestratorCommands);
export type TakeoffOrchestratorCommandsUnion = typeof allTakeoffOrchestratorCommands;
