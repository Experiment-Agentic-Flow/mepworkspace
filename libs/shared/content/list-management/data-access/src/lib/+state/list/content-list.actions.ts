import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { createAction, props } from '@ngrx/store';

export const loadLists = createAction(
  '[Content List Management] Load Lists By Categories and Entity Id',
  props<{ categories: string[]; entityId: string | undefined }>()
);

export const cancelExistingCategoryEffects = createAction('[Content List Management] Cancel Existing Category Effects');

export const listSelected = createAction(
  '[Content List Management] List Selected',
  props<{ selectedList: ContentList }>()
);

export const checkListExists = createAction(
  '[Content List Management] Check List Exists',
  props<{ description: string; categories: string[]; parentId: string; entityId?: string; requestId?: string }>()
);

export const checkListExistsComplete = createAction(
  '[Content List Management] Check List Exists Complete',
  props<{
    exists: boolean;
    description: string;
    categories: string[];
    parentId: string;
    entityId?: string;
    requestId?: string;
  }>()
);

export const checkListExistsFailure = createAction(
  '[Content List Management] Check List Exists Failure',
  props<{ description: string; categories: string[]; parentId: string }>()
);

export const listCollapsed = createAction('[Content List Management] List Collapsed', props<{ listId: string }>());

export const listExpanded = createAction('[Content List Management] List Expanded', props<{ listId: string }>());

export const expandedListsLoadedSuccess = createAction(
  '[Content List Management] Expanded Lists Loaded Success',
  props<{ loadedLists: ContentList[] }>()
);

export const listExpandedSuccess = createAction(
  '[Content List Management] List Expanded Success',
  props<{ loadedLists: ContentList[] }>()
);

export const getListNameExists = createAction(
  '[Content List Management] Get List Name Exists',
  props<{ listName: string }>()
);

export const listExpandedFailure = createAction('[Content List Management] List Expanded Failure');

export const listsLoadedFailure = createAction('[Content List Management] Lists Loaded Failure');

export const listAdded = createAction(
  '[Content List Management] List Added',
  props<{ categories: string[]; list: ContentList }>()
);

export const listAddedSuccess = createAction(
  '[Content List Management] List Added Success',
  props<{ list: ContentList }>()
);

export const listAddedDuplicateNameFailure = createAction(
  '[Content List Management] List Added Duplicate Name Failure'
);

export const listAddedFailure = createAction('[Content List Management] List Added Failure');

export const listDeleted = createAction('[Content List Management] List Deleted', props<{ listId: string }>());

export const listDeletedSuccess = createAction(
  '[Content List Management] List Deleted Success',
  props<{ listId: string }>()
);

export const listDeletedFailure = createAction('[Content List Management] List Deleted Failure');

export const listDeletedRejected = createAction('[Content List Management] List Deleted Rejected');

export const listMoved = createAction(
  '[Content List Management] List Moved',
  props<{ sourceListId: string; lowerBoundId?: string; upperBoundId?: string; destinationListId?: string }>()
);

export const listMovedSuccess = createAction(
  '[Content List Management] List Moved Success',
  props<{ listId: string }>()
);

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

export const listRenamedDuplicateNameFailure = createAction(
  '[Content List Management] List Renamed Duplicate Name Failure'
);

export const listRenamedFailure = createAction('[Content List Management] List Renamed Failure');
