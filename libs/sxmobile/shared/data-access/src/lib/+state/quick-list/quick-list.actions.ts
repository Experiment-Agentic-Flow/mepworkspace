import { createAction, props } from '@ngrx/store';
import { CreateRequisitionRequest, ProductItem } from '@hcworkspace/sxmobile/shared/model';

export const setActiveQuickList = createAction('[Quick List] setActiveQuickList', props<{ activeQuickList: string }>());
export const resetActiveQuickList = createAction('[Quick List] resetActiveQuickList');

export const addToQuickList = createAction(
  '[Quick List] Add to quick list',
  props<{ projectId: string; productItem: ProductItem }>()
);

export const updateCustomQuickListItemDescription  = createAction(
  '[Quick List] Update custom item description',
  props<{ projectId: string; productItem: ProductItem; description: string }>()
);

export const updateRequisitionName = createAction(
  '[Quick List] Update requisition name',
  props<{ projectId: string; name: string }>()
);

export const removeFromQuickList = createAction(
  '[Quick List] Remove from quick list',
  props<{ projectId: string; productId: string }>()
);

export const changeProductQuantity = createAction(
  '[Quick List] Change product quantity in quick list',
  props<{ projectId: string; productId: string; quantity: number }>()
);

export const addQuickListItemComment = createAction(
  '[Quick List] Add quick list item comment',
  props<{ projectId: string; productItem: ProductItem; comment: string }>()
);

export const updateQuickListComment = createAction(
  '[Quick List] Update quick list comment',
  props<{ projectId: string; comment: string }>()
);

export const removeQuickListItemComment = createAction(
  '[Quick List] Remove quick list item comment',
  props<{ projectId: string; productItem: ProductItem; }>()
);

export const updateQuickListDate = createAction(
  '[Quick List] Update quick list date',
  props<{ projectId: string; date: number }>()
);

export const updateQuickListDeliveryAddress = createAction(
  '[Quick List] Update quick list delivery address',
  props<{ projectId: string; address: string }>()
);

export const submitQuickList = createAction(
  '[Quick List] Submit Quick List',
  props<{
    requisitionPayload: CreateRequisitionRequest;
  }>()
);

export const submitQuickListSuccess = createAction(
  '[Quick List] Submit Quick List Success',
  props<{
    projectId: string;
  }>()
);

export const submitQuickListFailure = createAction(
  '[Quick List] Submit Quick List Failure',
  props<{
    errorMessage: any;
  }>()
);

export const quickListStateUpdateInit = createAction('[Quick List] Quick List State Update Init');
export const updateQuickListState = createAction(
  '[Quick List] Update Quick List State',
  props<{ restoredState: any }>()
);

export const resetState = createAction('[Quick List] Reset Quick List State');
