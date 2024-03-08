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

export const ListItemActions = {
  itemCreated,
  itemCreatedSuccess,
  itemCreatedFailure
}