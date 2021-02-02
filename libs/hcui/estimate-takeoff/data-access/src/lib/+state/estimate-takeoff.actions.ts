import { createAction, props, union } from '@ngrx/store';
import { EstimateLineItem } from '../models/estimate-line-item';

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
export const setSelectedEstimateLineItem = createAction(
  '[EstimateTakeoff] Set Selected EstimateLineItem',
  props<{ item: EstimateLineItem }>()
);

export const fetchLuckinsItemPrice = createAction(
  '[EstimateTakeoff] Fetch the Price for a Luckins Item',
  props<{ item: EstimateLineItem }>()
);

export const resetSelectedEstimateLineItem = createAction('[EstimateTakeoff] Reset Selected EstimateLineItem');

const estimateTakeoffActions = union({
  setActivateTakeoff,
  toggleAddTakeoffItemSlider,
  setSelectedEstimateLineItem,
  estimateTakeoffError,
  resetSelectedEstimateLineItem,
  fetchLuckinsItemPrice,
});

export type EstimateTakeoffActionsUnion = typeof estimateTakeoffActions;
