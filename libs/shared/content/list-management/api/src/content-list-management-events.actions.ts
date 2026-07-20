import { createAction, props } from '@ngrx/store';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';

export const checkListExistsComplete = createAction(
  '[Content List Management API] Check List Exists Complete',
  props<{
    exists: boolean;
    description: string;
    categories: string[];
    parentId?: string;
    entityId?: string;
    requestId?: string;
  }>()
);

export const listAddedSuccess = createAction(
  '[Content List Management API] Content List Added Success',
  props<{ list: ContentList }>()
);

export const expandedListsLoadedSuccess = createAction(
  '[Content List Management API] Expanded Lists Loaded Success',
  props<{ loadedLists: ContentList[] }>()
);

export const listsLoadedFailure = createAction('[Content List Management API] Lists Loaded Failure');

export const listDeletedSuccess = createAction(
  '[Content List Management API] List Deleted Success',
  props<{ listId: string }>()
);
