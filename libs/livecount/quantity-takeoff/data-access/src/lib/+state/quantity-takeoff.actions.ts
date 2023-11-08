import { QuantityTakeoffItem, QuantityValue } from '@hcworkspace/livecount/quantity-takeoff/model';
import { createAction, props } from '@ngrx/store';

export const updateQuantityTakeoffItemDescription = createAction('[Quantity Takeoff] Update Item Description', props<{ value: string }>());

export const updateQuantityTakeoffItemType = createAction(
  '[QuantityTakeoff] Update Item Type',
  props<{ value: string }>()
);

export const commitQuantityTakeoff = createAction('[Quantity Takeoff] Commit');

export const cancelQuantityTakeoff = createAction('[Quantity Takeoff] Cancel');


export const quantityTakeoffCommitSuccess = createAction('[Quantity Takeoff] Commit Success',  props<{payload: QuantityTakeoffItem}>());

export const quantityTakeoffCommitFailure = createAction('[Quantity Takeoff] Commit Failure');

export const activateQuantityTakeoffPanel = createAction('[Quantity Takeoff] Activate Quantity Takeoff Panel');

export const updateTakeoffQuantity = createAction(
  '[Quantity Takeoff] Update Takeoff Quantity Details',
  props<{ quantityName: string, quantity: QuantityValue }>()
);

export const quantityResolved = createAction('[Quantity Takeoff] Quantity Resolved', props<{ quantityName: string }>());