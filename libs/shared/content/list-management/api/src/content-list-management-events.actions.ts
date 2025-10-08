import { createAction,  props } from '@ngrx/store';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';

export const checkListExistsComplete = createAction(
  '[Content List Management API] Check List Exists Complete',
  props<{ exists: boolean, description: string, categories: string[], parentId?: string, entityId?: string }>()
);

export const listAddedSuccess = createAction(
  '[Content List Management API] Content List Added Success',
    props<{ list: ContentList }>()
);
