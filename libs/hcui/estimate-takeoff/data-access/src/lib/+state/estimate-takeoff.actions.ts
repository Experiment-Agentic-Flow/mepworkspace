import { EstimateLineItem } from './../models/estimate-line-item';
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
export const addItem = createAction('[EstimateTakeoff] Add Item', props<{ estimateLineItem: EstimateLineItem }>());

export const addItemSuccess = createAction('[EstimateTakeoff] Add Item Success', props<{ isItemAdded: boolean }>());

const estimateTakeoffActions = union({
  setActivateTakeoff,
  toggleAddTakeoffItemSlider,
  setSelectedEstimateLineItem,
  addItem,
  addItemSuccess,
  estimateTakeoffError
});

export type EstimateTakeoffActionsUnion = typeof estimateTakeoffActions;
