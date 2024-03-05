import { ContentList, ContentListItem, ResolvedListItem } from '@hcworkspace/shared/content/list-management/model';
import { createAction, props } from '@ngrx/store';

export const itemSelectedToAdd = createAction(
  '[Content List Management] Item Selected To Add',
  props<{ itemProvider: string; itemId: string }>()
);

export const itemAddedToListSuccess = createAction(
  '[Content List Management] Add List Item Success',
  props<{ item: ContentListItem }>()
);

export const itemAddedToListFailure = createAction('[Content List Management] Add List Item Failure');

export const itemResolveSuccess = createAction(
  '[Content List Management] Item Resolve Success',
  props<{ item: ResolvedListItem }>()
);

export const itemResolveFailure = createAction('[Content List Management] Item Resolve Failure');

export const itemCreated = createAction('[Content List Management] Item Created', props<{ item: ResolvedListItem }>());

export const itemCreatedSuccess = createAction(
  '[Content List Management] Item Created Success',
  props<{ item: ContentListItem }>()
);

export const itemCreatedFailure = createAction(
  '[Content List Management] Item Created Failure',
  props<{ item: ResolvedListItem }>()
);

export const itemDeleted = createAction(
  '[Content List Management] Item Deleted',
  props<{ listId: string; itemId: string }>()
);

export const itemDeletedSuccess = createAction('[Content List Management] Item Deleted Success');

export const itemDeletedFailure = createAction('[Content List Management] Item Deleted Failure');

export const loadLists = createAction(
  '[Content List Management] Load Lists By Categories',
  props<{ categories: string[] }>()
);

export const cancelExistingCategoryEffects = createAction('[Content List Management] Cancel Existing Category Effects');

export const listSelected = createAction(
  '[Content List Management] List Selected',
  props<{ selectedList: ContentList }>()
);

export const listCollapsed = createAction('[Content List Management] List Collapsed', props<{ listId: string }>());

export const listExpanded = createAction('[Content List Management] List Expanded', props<{ listId: string }>());

export const expandedListsLoadedSuccess = createAction(
  '[Content List Management] Expanded Lists Loaded Success',
  props<{ loadedLists: ContentList[] }>()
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

export const listRenamed = createAction(
  '[Content List Management] List Renamed',
  props<{ listId: string; newDescription: string }>()
);

export const listRenamedSuccess = createAction(
  '[Content List Management] List Renamed Success',
  props<{ listId: string; newDescription: string }>()
);

export const listRenamedFailure = createAction('[Content List Management] List Renamed Failure');

export const listsReloadedFailure = createAction('[Content List Management] Lists Reloaded Failure');

export const clearState = createAction('[Content List Management] Clear state');

export const listsItemsLoadSuccess = createAction(
  '[Content List Management] Lists Items Load Success',
  props<{ items: ContentListItem[] }>()
);

export const listsItemsLoadFailure = createAction('[Content List Management] Lists Items Load Failure');
