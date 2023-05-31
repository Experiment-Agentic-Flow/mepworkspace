import { createAction, props } from '@ngrx/store';
import { QuantityTakeoffItem } from '@hcworkspace/viconext/qty-takeoff/model';

export const updateQuantityTakeoffItemDescription = createAction('[Quantity Takeoff] Update Item Description', props<{ value: string }>());

export const updateQuantityTakeoffItemType = createAction(
  '[QuantityTakeoff] Update Item Type',
  props<{ value: string }>()
);

export const commitQuantityTakeoff = createAction('[Quantity Takeoff] Commit', props<{ value: QuantityTakeoffItem }>());

export const cancelQuantityTakeoff = createAction('[Quantity Takeoff] Cancel');


export const quantityTakeoffCommitSuccess = createAction('[Quantity Takeoff] Commit Success',  props<{payload: QuantityTakeoffItem}>());

export const quantityTakeoffCommitFailure = createAction('[Quantity Takeoff] Commit Failure');

export const activateQuantityTakeoffPanel = createAction('[Quantity Takeoff] Activate Quantity Takeoff Panel');