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

export const loadLists = createAction(
  '[Content List Management] Load Lists',
  props<{ categories: string[]; parentId: string }>()
);

export const loadListsSuccess = createAction(
  '[Content List Management] Load Lists Success',
  props<{ loadedContentLists: ContentList[] }>()
);

export const loadListsFailure = createAction('[Content List Management] LoadLists Failure');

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
