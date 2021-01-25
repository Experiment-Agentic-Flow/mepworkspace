import { EstimateLineItem } from './../models/estimate-line-item';
import { createAction, props, union } from '@ngrx/store';

export const estimateTakeoffError = createAction('[EstimateTakeoff] Error');

export const setActivateTakeoff = createAction(
  '[EstimateTakeoff] Set Activate Takeoff',
  props<{ activated: boolean }>()
);
export const toggleAddTakeoffItemSlider = createAction(
  '[EstimateTakeoff] Toggle Add to Takeoff Item Slider',
  props<{ opened: boolean }>()
);

export const addEstimateLineItem = createAction('[EstimateTakeoff] Add EstimateLineItem', props<{ estimateLineItem: EstimateLineItem }>());

export const addEstimateLineItemSuccess = createAction('[EstimateTakeoff] Add EstimateLineItem Success', props<{ isItemAdded: boolean }>());

const estimateTakeoffActions = union({
  setActivateTakeoff,
  toggleAddTakeoffItemSlider,
  addEstimateLineItem,
  addEstimateLineItemSuccess,
  estimateTakeoffError
});

export type EstimateTakeoffActionsUnion = typeof estimateTakeoffActions;
