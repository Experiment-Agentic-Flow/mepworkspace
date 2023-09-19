import { ContentList, ListItem } from '@hcworkspace/shared/content/list-management/model';
import { createAction, props } from '@ngrx/store';

export const categoriesUpdated = createAction(
  '[Content List Management] Update Categories',
  props<{ categories: string[] }>()
);

export const selectedContentListUpdated = createAction(
  '[Content List Management] Update Selected Content List',
  props<{ selectedContentList: ContentList }>()
);

export const loadContentListsSuccess = createAction(
  '[Content List Management] Load Content Lists Success',
  props<{ loadedContentLists: ContentList[] }>()
);

export const loadContentListsFailure = createAction(
  '[Content List Management] Load Content Lists Failure',
  props<{ error: any }>()
);

export const loadItemsSuccess = createAction(
  '[Content List Management] Load Items Success',
  props<{ loadedItems: ListItem[] }>()
);

export const loadItemsFailure = createAction(
  '[Content List Management] Load Items Failure',
  props<{ error: any }>()
);

export const clearState = createAction('[Content List Management] Clear state');
