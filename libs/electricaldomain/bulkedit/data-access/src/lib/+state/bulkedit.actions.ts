import { createAction, props } from '@ngrx/store';
import { BulkEditEntity, DisplayableViewCable, ViewCablePatch, BatchUpdateCablesResponse, BatchUpdateCableResult } from './bulkedit.models';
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

// Update a single cable row in the bulk cables list after cell edit
export const updateBulkCableRow = createAction(
  '[BulkEdit] Update Bulk Cable Row',
  props<{ cableId: string; changes: Partial<DisplayableViewCable> }>()
);

// Invalidate cached row options so the next dropdown open triggers a fresh API call
export const invalidateRowOptions = createAction(
  '[BulkEdit] Invalidate Row Options',
  props<{ cableId: string }>()
);

// Batch update actions
export const batchUpdateCables = createAction(
  '[BulkEdit] Batch Update Cables',
  props<{ projectId: string; cables: ViewCable[]; patch: ViewCablePatch }>()
);
export const batchUpdateCablesSuccess = createAction(
  '[BulkEdit] Batch Update Cables Success',
  props<{ response: BatchUpdateCablesResponse }>()
);
export const batchUpdateCablesFailure = createAction(
  '[BulkEdit] Batch Update Cables Failure',
  props<{ error: any }>()
);