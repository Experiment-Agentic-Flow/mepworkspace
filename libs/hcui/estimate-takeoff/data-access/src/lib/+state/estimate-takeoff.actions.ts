import { createAction, props, union } from '@ngrx/store';
import { EstimateLineItem } from '../models/estimate-line-item';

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

const estimateTakeoffActions = union({
  setActivateTakeoff,
  toggleAddTakeoffItemSlider,
  setSelectedEstimateLineItem
});

export type EstimateTakeoffActionsUnion = typeof estimateTakeoffActions;
