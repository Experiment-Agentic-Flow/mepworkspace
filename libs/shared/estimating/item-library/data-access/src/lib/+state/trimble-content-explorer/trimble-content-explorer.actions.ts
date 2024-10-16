import { createAction, props } from '@ngrx/store';
import {
  TrimbleContentListItem,
  TrimbleContentListItemCreation,
  TrimbleContentProps,
} from '../../models/trimble-content-list-item.model';

export const getExtendedData = createAction(
  '[Trimble Content Explorer] Get Extended Data',
  props<{ topazIds: string[] }>()
);

export const getExtendedDataSuccess = createAction(
  '[Trimble Content Explorer] Get Extended Data Success',
  props<{ extendedData: TrimbleContentListItem[] }>()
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
  props<{ item: TrimbleContentListItem }>()
);

export const createExtendedDataItemFailure = createAction(
  '[Trimble Content Explorer] Create Extended Data Item Failure'
);

export const updateExtendedDataItem = createAction(
  '[Trimble Content Explorer] Update Extended Data Item',
  props<{
    itemId: string;
    updatedItemProps: Partial<TrimbleContentProps>;
    deletedItemProps: Partial<TrimbleContentProps>;
  }>()
);

export const updateExtendedDataItemSuccess = createAction(
  '[Trimble Content Explorer] Update Extended Data Item Success',
  props<{ id: string; itemProps: Partial<TrimbleContentProps> }>()
);

export const updateExtendedDataItemFailure = createAction(
  '[Trimble Content Explorer] Update Extended Data Item Failure'
);

export const deleteExtendedDataItem = createAction(
  '[Trimble Content Explorer] Delete Extended Data Item',
  props<{ itemId: string }>()
);

export const deleteExtendedDataItemSuccess = createAction(
  '[Trimble Content Explorer] Delete Extended Data Item Success',
  props<{ itemId: string }>()
);

export const deleteExtendedDataItemFailure = createAction(
  '[Trimble Content Explorer] Delete Extended Data Item Failure'
);

export const loadList = createAction('[Trimble Content Explorer] Load List');

export const loadListSuccess = createAction(
  '[Trimble Content Explorer] Load List Success',
  props<{ listId: string }>()
);

export const loadListFailure = createAction('[Trimble Content Explorer] Load List Failure');

export const createListSuccess = createAction(
  '[Trimble Content Explorer] Create List Success',
  props<{ listId: string }>()
);

export const resetLoadedExtendedDataSuccessfully = createAction(
  '[Trimble Content Explorer] Reset Loaded ExtendedData Successfully'
);

export const createListFailure = createAction('[Trimble Content Explorer] Create List Failure');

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
  deleteExtendedDataItemSuccess,
  deleteExtendedDataItemFailure,
  loadList,
  loadListSuccess,
  loadListFailure,
  createListSuccess,
  createListFailure,
  resetLoadedExtendedDataSuccessfully,
};
