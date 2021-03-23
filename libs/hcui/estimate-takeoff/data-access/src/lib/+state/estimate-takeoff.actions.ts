import { createAction, props, union } from '@ngrx/store';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { CalculateAssemblyPriceLaborResponse } from '../models/price-labor-calculation.response';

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
  '[EstimateTakeoff] Set Selected EstimateLineItem',
  props<{ item: EstimateLineItem }>()
);

export const setSelectedEstimateLineItemMeasureType = createAction(
  '[EstimateTakeoff] Set Selected EstimateLineItem Measure Type',
  props<{ measureType: string }>()
);

export const fetchLuckinsItemPrice = createAction(
  '[EstimateTakeoff] Fetch the Price for a Luckins Item',
  props<{ item: EstimateLineItem }>()
);

export const createEstimateLineItem = createAction(
  '[EstimateTakeoff] Create EstimateLineItem',
  props<{ item: EstimateLineItem }>()
);

export const createEstimateLineItemSuccess = createAction(
  '[EstimateTakeoff] Create EstimateLineItem Success',
  props<{ item: EstimateLineItem }>()
);

export const takeoffQuantityChanged = createAction(
  '[EstimateTakeoff] Takeoff Quantity Changed',
  props<{ quantity: number }>()
);

export const takeoffQuantityChangedCalculationSuccess = createAction(
  '[EstimateTakeoff] Takeoff Quantity Change Calculation Success',
  props<{ response: CalculateAssemblyPriceLaborResponse }>()
);

export const takeoffQuantityChangedCalculationFailed = createAction(
  '[EstimateTakeoff] Takeoff Quantity Change Calculation Failed'
);

export const resetSelectedEstimateLineItem = createAction('[EstimateTakeoff] Reset Selected EstimateLineItem');

const estimateTakeoffActions = union({
  setActivateTakeoff,
  toggleAddTakeoffItemSlider,
  setSelectedEstimateLineItem,
  setSelectedEstimateLineItemMeasureType,
  estimateTakeoffError,
  resetSelectedEstimateLineItem,
  fetchLuckinsItemPrice,
  createEstimateLineItem,
  createEstimateLineItemSuccess,
  takeoffQuantityChanged,
  takeoffQuantityChangedCalculationSuccess,
  takeoffQuantityChangedCalculationFailed,
});

export type EstimateTakeoffActionsUnion = typeof estimateTakeoffActions;