import { ContentList, ListItem } from '@hcworkspace/shared/content/list-management/model';
import { createAction, props } from '@ngrx/store';

export const categoriesUpdated = createAction(
  '[Content List Management] Update Categories',
  props<{ categories: string[] }>()
);

export const listSelected = createAction(
  '[Content List Management] Update Selected List',
  props<{ selectedList: ContentList }>()
);

export const listsLoaded = createAction(
  '[Content List Management] Load Lists',
  props<{ categories: string[]; parentId: string }>()
);

export const listsLoadedSuccess = createAction(
  '[Content List Management] Load Lists Success',
  props<{ loadedLists: ContentList[] }>()
);

export const listsLoadedFailure = createAction('[Content List Management] Load Lists Failure');

export const listAdded = createAction(
  '[Content List Management] Add List',
  props<{ categories: string[]; list: ContentList }>()
);

export const listAddedSuccess = createAction(
  '[Content List Management] Add List Success',
  props<{ list: ContentList }>()
);

export const listAddedFailure = createAction('[Content List Management] Add List Failure');

export const itemsLoadedSuccess = createAction(
  '[Content List Management] Load Items Success',
  props<{ loadedItems: ListItem[] }>()
);

export const itemsLoadedFailure = createAction('[Content List Management] Load Items Failure');

export const clearState = createAction('[Content List Management] Clear state');
