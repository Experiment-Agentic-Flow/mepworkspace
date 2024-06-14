import { createAction, props } from '@ngrx/store';

export const quantityTakeoffItemDescriptionUpdated = createAction(
  '[Quantity Takeoff Item] Item Description Updated',
  props<{ value: string }>()
);

export const quantityTakeoffItemTypeUpdated = createAction(
  '[Quantity Takeoff Item] Item Type Updated',
  props<{ value: string }>()
);

export const clearItemDetails = createAction('[Quantity Takeoff Item] Clear Item Details');

export const updateQuantityTakeoffItemFileIds = createAction(
  '[Quantity Takeoff Item] File Ids Update',
  props<{ referenceId: string; instanceId: string }>()
);

export const updateParentId = createAction(
  '[Quantity Takeoff Item] update Parent Id',
  props<{ parentId: string; }>()
);