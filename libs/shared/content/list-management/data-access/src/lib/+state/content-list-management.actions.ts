import { ContentList, ListItem } from '@hcworkspace/shared/content/list-management/model';
import { createAction, props } from '@ngrx/store';

export const categoriesUpdated = createAction(
  '[Content List Management] Categories Updated',
  props<{ categories: string[] }>()
);

export const listSelected = createAction(
  '[Content List Management] List Selected',
  props<{ selectedList: ContentList }>()
);

export const listsLoaded = createAction(
  '[Content List Management] Lists Loaded',
  props<{ categories: string[]; parentId: string }>()
);

export const listsLoadedSuccess = createAction(
  '[Content List Management] Lists Loaded Success',
  props<{ loadedLists: ContentList[] }>()
);

export const listsLoadedFailure = createAction('[Content List Management] Lists Loaded Failure');

export const listAdded = createAction(
  '[Content List Management] List Added',
  props<{ categories: string[]; list: ContentList }>()
);

export const listAddedSuccess = createAction(
  '[Content List Management] List Added Success',
  props<{ list: ContentList }>()
);

export const listAddedFailure = createAction('[Content List Management] List Added Failure');

export const itemsLoadedSuccess = createAction(
  '[Content List Management] Items Loaded Success',
  props<{ loadedItems: ListItem[] }>()
);

export const listDeleted = createAction('[Content List Management] List Deleted', props<{ listId: string }>());

export const listDeletedSuccess = createAction('[Content List Management] List Deleted Success');

export const listDeletedFailure = createAction('[Content List Management] List Deleted Failure');

export const listsReloadedSuccess = createAction(
  '[Content List Management] Lists Reloaded Success',
  props<{ loadedLists: ContentList[] }>()
);

export const listMoved = createAction(
  '[Content List Management] List Moved',
  props<{ sourceListId: string; destinationListId: string }>()
);

export const listMovedSuccess = createAction('[Content List Management] List Moved Success');

export const listMovedFailure = createAction('[Content List Management] List Moved Failure');

export const listMovedDuplicateNameFailure = createAction(
  '[Content List Management] List Moved Duplicate Name Failure'
);

export const listsReloadedFailure = createAction('[Content List Management] Lists Reloaded Failure');

export const itemsLoadedFailure = createAction('[Content List Management] Items Loaded Failure');

export const clearState = createAction('[Content List Management] Clear state');
