import { ResolvedListItem, ContentListItem } from '@hcworkspace/shared/content/list-management/model';
import { createAction, props } from '@ngrx/store';

export const itemCreated = createAction('[Content List Management] Item Created', props<{ item: ResolvedListItem }>());

export const itemCreatedSuccess = createAction(
  '[Content List Management] Item Created Success',
  props<{ item: ContentListItem }>()
);

export const itemCreatedFailure = createAction(
  '[Content List Management] Item Created Failure',
  props<{ item: ResolvedListItem }>()
);

export const itemUpdated = createAction(
  '[Content List Management] Item Updated',
  props<{ itemId: string; updates: Partial<ContentListItem> }>()
);

export const itemUpdatedSuccess = createAction(
  '[Content List Management] Item Updated Success',
  props<{ itemId: string }>()
);

export const itemUpdatedFailure = createAction(
  '[Content List Management] Item Updated Failure',
  props<{ itemId: string }>()
);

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

export const itemDeleted = createAction(
  '[Content List Management] Item Deleted',
  props<{ listId: string; itemId: string }>()
);

export const itemDeletedSuccess = createAction('[Content List Management] Item Deleted Success');

export const itemDeletedFailure = createAction('[Content List Management] Item Deleted Failure');

export const loadItems = createAction('[Content List Management] Load Items', props<{ listId: string }>());

export const loadItemsSuccess = createAction(
  '[Content List Management] List Items Success',
  props<{ items: ContentListItem[] }>()
);

export const loadItemsFailure = createAction(
  '[Content List Management] Load Items Failure',
  props<{ listId: string }>()
);

export const loadCustomDataSuccess = createAction(
  '[Content List Management] Load Custom Data Success',
  props<{ customData: any[] }>()
);

export const loadCustomDataFailure = createAction(
  '[Content List Management] Load Custom Data Failure',
  props<{ error: any }>()
);
