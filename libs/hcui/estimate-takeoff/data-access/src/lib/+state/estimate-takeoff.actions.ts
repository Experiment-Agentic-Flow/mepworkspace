import { EstimateLineItem } from './../models/estimate-line-item';
import { createAction, props, union } from '@ngrx/store';

export const estimateTakeoffError = createAction('[EstimateTakeoff] Error', props<{ message: string; error: any }>());

export const setActivateTakeoff = createAction(
  '[EstimateTakeoff] Set Activate Takeoff',
  props<{ activated: boolean }>()
);
export const toggleAddTakeoffItemSlider = createAction(
  '[EstimateTakeoff] Toggle Add to Takeoff Item Slider',
  props<{ opened: boolean }>()
);

export const addItem = createAction('[EstimateTakeoff] Add Item', props<{ estimateLineItem: EstimateLineItem }>());

export const addItemSuccess = createAction('[EstimateTakeoff] Add Item Success', props<{ isItemAdded: boolean }>());

const estimateTakeoffActions = union({
  setActivateTakeoff,
  toggleAddTakeoffItemSlider,
  addItem,
  addItemSuccess,
  estimateTakeoffError
});

export type EstimateTakeoffActionsUnion = typeof estimateTakeoffActions;
