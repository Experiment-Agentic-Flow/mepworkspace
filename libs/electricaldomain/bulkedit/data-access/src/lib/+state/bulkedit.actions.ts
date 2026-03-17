import { createAction, props } from '@ngrx/store';
import { BulkEditEntity, DisplayableViewCable } from './bulkedit.models';
import { ViewCable } from '@hcworkspace/electricaldomain/cable/data-access';

export const initBulkEdit = createAction('[BulkEdit Page] Init');

export const loadBulkEditSuccess = createAction(
  '[BulkEdit/API] Load BulkEdit Success',
  props<{ bulkEdit: BulkEditEntity[] }>()
);

export const loadBulkEditFailure = createAction('[BulkEdit/API] Load BulkEdit Failure', props<{ error: any }>());

// Bulk cables actions
export const getBulkCables = createAction('[BulkEdit] Get Bulk Cables', props<{ projectId: string }>());
export const getBulkCablesSuccess = createAction('[BulkEdit] Get Bulk Cables Success', props<{ cables: DisplayableViewCable[] }>());
export const getBulkCablesFailure = createAction('[BulkEdit] Get Bulk Cables Failure', props<{ error: any }>());

// Row options actions
export const getRowCableOptionsWithCurrentState = createAction(
  '[BulkEdit] Get Row Cable Options With Current State',
  props<{ projectId: string; cableId: string; stateHash: string; currentState: ViewCable }>()
);
export const getRowCableOptionsWithCurrentStateSuccess = createAction(
  '[BulkEdit] Get Row Cable Options With Current State Success',
  props<{ cableId: string; stateHash: string; options: any }>()
);
export const getRowCableOptionsWithCurrentStateFailure = createAction(
  '[BulkEdit] Get Row Cable Options With Current State Failure',
  props<{ cableId: string; error: any }>()
);