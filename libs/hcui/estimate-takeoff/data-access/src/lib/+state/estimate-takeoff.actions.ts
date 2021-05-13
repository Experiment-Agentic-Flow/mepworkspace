import { createAction, props, union } from '@ngrx/store';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { AssemblyPriceLabor } from '../models/assembly-price-labor.model';
import { PriceLaborTotalResponse } from '../models/price-labor-total-response';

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

export const assemblyQuantityChangedCalculationSuccess = createAction(
  '[EstimateTakeoff] Assembly Quantity Changed Calculation Success',
  props<{ calculated: AssemblyPriceLabor }>()
);

export const assemblyQuantityChangedCalculationFailed = createAction(
  '[EstimateTakeoff] Assembly Quantity Changed Calculation Failed'
);

export const clearSelectedEstimateLineItem = createAction('[EstimateTakeoff] Clear Selected EstimateLineItem');

export const updateEstimateLineItemQuantity = createAction(
  '[EstimateTakeoff] Update EstimateLineItem',
  props<{ itemId: string, quantity: number }>()
);

export const updateEstimateLineItemQuantitySuccess = createAction(
  '[EstimateTakeoff] Update EstimateLineItem Quantity Success'
);

export const deleteEstimateLineItem = createAction(
  '[EstimateTakeoff] Delete EstimateLineItem',
  props<{ itemId: string }>()
);

export const deleteEstimateLineItemSuccess = createAction(
  '[EstimateTakeoff] Delete EstimateLineItem Success'
);

export const deleteEstimateLineItemReloadSuccess = createAction(
  '[EstimateTakeoff] Delete EstimateLineItem Reload Success'
);

export const graphicalQuantityChanged = createAction(
  '[EstimateTakeoff] Graphical Quantity Changed',
  props<{ priceLaborQuantity: PriceLaborTotalResponse }>()
);

const estimateTakeoffActions = union({
  setActivateTakeoff,
  toggleAddTakeoffItemSlider,
  setSelectedEstimateLineItem,
  setSelectedEstimateLineItemMeasureType,
  estimateTakeoffError,
  clearSelectedEstimateLineItem,
  fetchLuckinsItemPrice,
  createEstimateLineItem,
  createEstimateLineItemSuccess,
  takeoffQuantityChanged,
  assemblyQuantityChangedCalculationSuccess,
  assemblyQuantityChangedCalculationFailed,
  updateEstimateLineItemQuantity,
  updateEstimateLineItemQuantitySuccess,
  deleteEstimateLineItem,
  deleteEstimateLineItemSuccess,
  deleteEstimateLineItemReloadSuccess,
  graphicalQuantityChanged
});

export type EstimateTakeoffActionsUnion = typeof estimateTakeoffActions;
