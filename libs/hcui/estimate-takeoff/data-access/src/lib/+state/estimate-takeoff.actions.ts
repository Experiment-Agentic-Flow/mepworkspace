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

export const setSelectedEstimateLineItem = createAction(
  '[EstimateTakeoff] Set Selected Estimate Line Item',
  props<{ item: EstimateLineItem }>()
);

export const fetchLuckinsItemPrice = createAction(
  '[EstimateTakeoff] Fetch the Price for a Luckins Item',
  props<{ item: EstimateLineItem }>()
);

export const resetSelectedEstimateLineItem = createAction('[EstimateTakeoff] Reset Selected Estimate Line Item');

export const addItem = createAction('[EstimateTakeoff] Add Item', props<{ estimateLineItem: EstimateLineItem }>());

export const addItemSuccess = createAction('[EstimateTakeoff] Add Item Success', props<{ isItemAdded: boolean }>());

const estimateTakeoffActions = union({
  setActivateTakeoff,
  toggleAddTakeoffItemSlider,
  setSelectedEstimateLineItem,
  addItem,
  addItemSuccess,
  estimateTakeoffError,
  resetSelectedEstimateLineItem,
  fetchLuckinsItemPrice,
});

export type EstimateTakeoffActionsUnion = typeof estimateTakeoffActions;
