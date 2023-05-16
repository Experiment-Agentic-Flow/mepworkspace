import { createAction, props } from '@ngrx/store';

export const updateQuantityTakeoffItemDescription = createAction('[QuantityTakeoff] Update QuantityTakeoff Item Description', props<{ value: string }>());

export const updateQuantityTakeoffItemType = createAction(
  '[QuantityTakeoff] Update QuantityTakeoff Item Type',
  props<{ value: string }>()
);

export const commitQuantityTakeoff = createAction('[QuantityTakeoff] Commit QuantityTakeoff');

export const cancelQuantityTakeoff = createAction('[QuantityTakeoff] Cancel QuantityTakeoff');


export const quantityTakeoffCommitSuccess = createAction('[QuantityTakeoff] QuantityTakeoff Commit Success');

export const quantityTakeoffCommitFailure = createAction('[QuantityTakeoff] QuantityTakeoff Commit Failure');
