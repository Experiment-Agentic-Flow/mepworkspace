import { createAction, props } from "@ngrx/store";
import { TrimbleContentListItem, TrimbleContentListItemCreation, TrimbleContentProps } from "../../models/trimble-content-list-item.model";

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

export const createExtendedDataItem = createAction(
  '[Trimble Content Explorer] Create Extended Data Item',
  props<{ item: TrimbleContentListItemCreation }>()
);

export const createExtendedDataItemSuccess = createAction(
  '[Trimble Content Explorer] Create Extended Data Item Success',
  props<{ item: TrimbleContentListItem  }>()
);

export const createExtendedDataItemFailure = createAction(
  '[Trimble Content Explorer] Create Extended Data Item Failure',
  props<{ error: any }>()
);

export const updateExtendedDataItem = createAction(
  '[Trimble Content Explorer] Update Extended Data Item',
  props<{ itemId: string, itemProps: Partial<TrimbleContentProps> }>()
);

export const updateExtendedDataItemSuccess = createAction(
  '[Trimble Content Explorer] Update Extended Data Item Success',
  props<{ id: string, itemProps: Partial<TrimbleContentProps> }>()
);

export const updateExtendedDataItemFailure = createAction(
  '[Trimble Content Explorer] Update Extended Data Item Failure',  
  props<{ error: any }>()
);

export const deleteExtendedDataItem = createAction(
  '[Trimble Content Explorer] Delete Extended Data Item',
  props<{ itemId: string }>()
);

export const itemDeletedSuccess = createAction(
  '[Trimble Content Explorer] Item Deleted Success',
  props<{ itemId: string }>()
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

export const TrimbleContentExplorerActions = {
  getExtendedData,
  getExtendedDataSuccess,
  getExtendedDataFailure,
  createExtendedDataItem,
  createExtendedDataItemSuccess,
  createExtendedDataItemFailure,
  updateExtendedDataItem,
  updateExtendedDataItemSuccess,
  updateExtendedDataItemFailure,
  deleteExtendedDataItem,
  itemDeletedSuccess,
  itemDeletedFailure,
  loadList,
  loadListIdSuccess,
  loadListIdFailure
};
