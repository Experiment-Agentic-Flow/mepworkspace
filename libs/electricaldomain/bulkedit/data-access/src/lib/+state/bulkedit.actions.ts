import { createAction, props } from '@ngrx/store';
import { BulkEditEntity } from './bulkedit.models';

export const initBulkEdit = createAction('[BulkEdit Page] Init');

export const loadBulkEditSuccess = createAction(
  '[BulkEdit/API] Load BulkEdit Success',
  props<{ bulkEdit: BulkEditEntity[] }>()
);

export const loadBulkEditFailure = createAction('[BulkEdit/API] Load BulkEdit Failure', props<{ error: any }>());
