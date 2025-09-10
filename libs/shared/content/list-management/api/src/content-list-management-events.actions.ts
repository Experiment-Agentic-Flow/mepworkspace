import { createAction,  props } from '@ngrx/store';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';

export const listAddedSuccess = createAction(
  '[Content List Management API] Content List Added Success',
    props<{ list: ContentList }>()
);
