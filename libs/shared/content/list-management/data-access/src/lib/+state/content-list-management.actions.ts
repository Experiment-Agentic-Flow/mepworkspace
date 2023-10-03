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

export const loadRootContentListsSuccess = createAction(
  '[Content List Management] Load Root Content Lists Success',
  props<{ loadedContentLists: ContentList[] }>()
);

export const loadRootContentListsFailure = createAction('[Content List Management] Load Root Content Lists Failure');

export const loadContentSubLists = createAction(
  '[Content List Management] Load Content SubLists',
  props<{ categories: string[]; parentId: string }>()
);

export const loadContentSubListsSuccess = createAction(
  '[Content List Management] Load Content SubLists Success',
  props<{ loadedContentLists: ContentList[] }>()
);

export const loadContentSubListsFailure = createAction('[Content List Management] Load Content SubLists Failure');

export const contentListAdded = createAction(
  '[Content List Management] Add Content List',
  props<{ categories: string[]; contentList: ContentList }>()
);

export const contentListAddedSuccess = createAction(
  '[Content List Management] Add Content List Success',
  props<{ contentList: ContentList }>()
);

export const contentListAddedFailure = createAction('[Content List Management] Add Content List Failure');

export const loadItemsSuccess = createAction(
  '[Content List Management] Load Items Success',
  props<{ loadedItems: ListItem[] }>()
);

export const loadItemsFailure = createAction('[Content List Management] Load Items Failure');

export const clearState = createAction('[Content List Management] Clear state');
