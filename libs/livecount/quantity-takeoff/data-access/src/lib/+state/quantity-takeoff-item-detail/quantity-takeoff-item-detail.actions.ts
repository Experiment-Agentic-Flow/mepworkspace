import { QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { createAction, props } from '@ngrx/store';

export const quantityTakeoffItemDescriptionUpdated = createAction('[Quantity Takeoff Item] Item Description Updated', props<{ value: string }>());

export const quantityTakeoffItemTypeUpdated = createAction(
  '[Quantity Takeoff Item] Item Type Updated',
  props<{ value: QuantityTakeoffItemType }>()
);

export const setIsItemDescriptionUniqueError = createAction(
  '[Quantity Takeoff Item] Set Item Description Unique Error',
  props<{ isError: boolean }>()
);

export const clearItemDetails = createAction('[Quantity Takeoff Item] Clear Item Details');