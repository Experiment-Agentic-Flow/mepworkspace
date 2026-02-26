import { createAction, props } from '@ngrx/store';

export const getPicklists = createAction('[FabShared] Get Picklists', props<{ listNames: string[] }>());
export const getPicklistsSuccess = createAction(
  '[FabShared] Get Picklists Success',
  props<{
    lists: {
      listName: string;
      list: { key: string; value: string }[];
    }[];
  }>()
);
export const getPicklistsFailure = createAction('[FabShared] Get Picklists Failure', props<{ error: any }>());
