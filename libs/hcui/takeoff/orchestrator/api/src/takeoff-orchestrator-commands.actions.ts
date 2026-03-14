import { EditTypicalRequest, UpdateTakeoffSagaRequest } from '@hcworkspace/hcui/takeoff/orchestrator/model';
import { TakeoffAnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { createAction, props, union } from '@ngrx/store';

export const updateTakeoff = createAction(
  '[TakeoffOrchestrator API] Update Takeoff',
  props<{ updateTakeoffInformation: UpdateTakeoffSagaRequest }>()
);

export const updateTakeoffByScaleChange = createAction(
  '[TakeoffOrchestrator API] Update Takeoff By Scale Change',
  props<{ estimateId: string; newScale: Scale; drawingId: string; scaleMultiplierRatio: number }>()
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
  updateTakeoffByScaleChange,
  editTypical,
  setTakeoffAnnotationGroups,
};

const allTakeoffOrchestratorCommands = union(TakeoffOrchestratorCommands);
export type TakeoffOrchestratorCommandsUnion = typeof allTakeoffOrchestratorCommands;
