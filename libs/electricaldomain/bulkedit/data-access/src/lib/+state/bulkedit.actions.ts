import { createAction, props } from '@ngrx/store';
import { BulkEditEntity, DisplayableViewCable } from './bulkedit.models';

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