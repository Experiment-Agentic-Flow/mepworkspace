import { ResolvedListItem, ContentListItem } from "@hcworkspace/shared/content/list-management/model";
import { createAction, props } from "@ngrx/store";

const itemCreated = createAction('[Content List Management] Item Created', props<{ item: ResolvedListItem }>());

const itemCreatedSuccess = createAction(
  '[Content List Management] Item Created Success',
  props<{ item: ContentListItem }>()
);

const itemCreatedFailure = createAction(
  '[Content List Management] Item Created Failure',
  props<{ item: ResolvedListItem }>()
);

const itemUpdated = createAction('[Content List Management] Item Updated', props<{ itemId: string, updates: Partial<ContentListItem> }>());

const itemUpdatedSuccess = createAction(
  '[Content List Management] Item Updated Success',
  props<{ item: ContentListItem }>()
);

const itemUpdatedFailure = createAction(
  '[Content List Management] Item Updated Failure',
  props<{ itemId: string }>()
);

export const ListItemActions = {
  itemCreated,
  itemCreatedSuccess,
  itemCreatedFailure,
  itemUpdated,
  itemUpdatedSuccess,
  itemUpdatedFailure
}