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

// export const updateQuantityTakeoffCount = createAction(
//   '[Quantity Takeoff] Update Quantity Takeoff Count',
//   props<{ quantity: QuantityValue }>()
// );

// export const updateQuantityTakeoffWidth = createAction(
//   '[Quantity Takeoff] Update Quantity Takeoff Width',
//   props<{ quantity: QuantityValue }>()
// );

// export const updateQuantityTakeoffHeight = createAction(
//   '[Quantity Takeoff] Update Quantity Takeoff Height',
//   props<{ quantity: QuantityValue }>()
// );

// export const updateQuantityTakeoffPerimeter = createAction(
//   '[Quantity Takeoff] Update Quantity Takeoff Perimeter',
//   props<{ quantity: QuantityValue }>()
// );

// export const updateQuantityTakeoffElementSurfaceArea = createAction(
//   '[Quantity Takeoff] Update Quantity Takeoff Element Surface Area',
//   props<{ quantity: QuantityValue }>()
// );

export const updateTakeoffQuantitiesInfo = createAction(
  '[Quantity Takeoff] Update Quantity Takeoff Height',
  props<{ quantityName: string, quantity: QuantityValue }>()
);

export const quantityResolved = createAction('[Quantity Takeoff] Quantity Resolved', props<{ quantityName: string }>());