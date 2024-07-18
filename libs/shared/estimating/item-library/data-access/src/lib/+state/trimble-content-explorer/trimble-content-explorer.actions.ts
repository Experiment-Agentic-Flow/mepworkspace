import { createAction, props } from "@ngrx/store";
import { TrimbleContentListItemCreation, TrimbleContentProps } from "../../models/trimble-content-list-item.model";

export const getExtendedData = createAction(
  '[Trimble Content Explorer] Get Extended Data',
  props<{ topazIds: string[] }>()
);

export const getExtendedDataSuccess = createAction(
  '[Trimble Content Explorer] Get Extended Data Success',
  props<{ extendedData: any[] }>()
);

export const getExtendedDataFailure = createAction(
  '[Trimble Content Explorer] Get Extended Data Failure',
  props<{ error: any }>()
);

export const updateExtendedDataItem = createAction(
  '[Trimble Content Explorer] Update Extended Data Item',
  props<{ itemId: string, itemProps: Partial<TrimbleContentProps> }>()
);

export const createExtendedDataItem = createAction(
  '[Trimble Content Explorer] Create Extended Data Item',
  props<{ item: TrimbleContentListItemCreation }>()
);

export const deleteExtendedDataItem = createAction(
  '[Trimble Content Explorer] Delete Extended Data Item',
  props<{ itemId: string }>()
);

export const itemSavedSuccess = createAction(
  '[Trimble Content Explorer] Item Saved Success'
);

export const itemSavedFailure = createAction(
  '[Trimble Content Explorer] Item Saved Failure',
  props<{ error: any }>()
);

export const itemDeletedSuccess = createAction(
  '[Trimble Content Explorer] Item Deleted Success'
);

export const itemDeletedFailure = createAction(
  '[Trimble Content Explorer] Item Deleted Failure',
  props<{ error: any }>()
);

export const loadList = createAction(
  '[Trimble Content Explorer] Load List'
);

export const loadListIdSuccess = createAction(
  '[Trimble Content Explorer] Load List Id Success',
  props<{ ListId: string }>()
);

export const loadListIdFailure = createAction(
  '[Trimble Content Explorer] Load List Id Failure',
  props<{ error: any }>()
);