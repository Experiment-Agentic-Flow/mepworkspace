import { EditTypicalRequest, UpdateTakeoffSagaRequest } from '@hcworkspace/hcui/takeoff/orchestrator/model';
import { TakeoffAnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { createAction, props, union } from '@ngrx/store';

export const updateTakeoff = createAction(
  '[TakeoffOrchestrator API] Update Takeoff',
  props<{ updateTakeoffInformation: UpdateTakeoffSagaRequest }>()
);

export const editTypical = createAction(
  '[TakeoffOrchestrator API] Edit Typical',
  props<{ editTypicalRequest: EditTypicalRequest }>()
);

export const setTakeoffAnnotationGroups = createAction(
  '[TakeoffOrchestrator API] Set Takeoff Annotation Groups',
  props<{ annotationGroups: TakeoffAnnotationGroup[] }>()
);

export const TakeoffOrchestratorCommands = {
  updateTakeoff,
  editTypical,
  setTakeoffAnnotationGroups,
};

const allTakeoffOrchestratorCommands = union(TakeoffOrchestratorCommands);
export type TakeoffOrchestratorCommandsUnion = typeof allTakeoffOrchestratorCommands;
