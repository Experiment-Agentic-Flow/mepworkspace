import { createAction, props, union } from '@ngrx/store';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { AssemblyPriceLabor } from '../models/assembly-price-labor.model';
import { PriceLaborTotalResponse } from '../models/price-labor-total-response';

export const assemblyQuantityChangedCalculationSuccess = createAction(
  '[EstimateTakeoff] Assembly Quantity Changed Calculation Success',
  props<{ calculated: AssemblyPriceLabor }>()
);

export const assemblyQuantityChangedCalculationFailed = createAction(
  '[EstimateTakeoff] Assembly Quantity Changed Calculation Failed'
);

export const clearSelectedLineItem = createAction('[EstimateTakeoff] Clear Selected Line Item');

export const createLineItem = createAction('[EstimateTakeoff] Create Line Item', props<{ item: EstimateLineItem }>());

export const createLineItemSuccess = createAction(
  '[EstimateTakeoff] Create Line Item Success',
  props<{ item: EstimateLineItem }>()
);

export const deleteLineItem = createAction('[EstimateTakeoff] Delete Line Item', props<{ itemId: string }>());

export const deleteLineItemSuccess = createAction('[EstimateTakeoff] Delete Line Item Success');

export const deleteLineItemReloadSuccess = createAction('[EstimateTakeoff] Delete Line Item Reload Success');

export const estimateTakeoffError = createAction('[EstimateTakeoff] Error');

export const fetchLuckinsItemPrice = createAction(
  '[EstimateTakeoff] Fetch the Price for a Luckins Item',
  props<{ item: EstimateLineItem }>()
);

export const graphicalQuantityChanged = createAction(
  '[EstimateTakeoff] Graphical Quantity Changed',
  props<{ priceLaborQuantity: PriceLaborTotalResponse }>()
);

export const setActivateTakeoff = createAction(
  '[EstimateTakeoff] Set Activate Takeoff',
  props<{ activated: boolean }>()
);

export const setSelectedLineItem = createAction(
  '[EstimateTakeoff] Set Selected Line Item',
  props<{ item: EstimateLineItem }>()
);

export const setSelectedLineItemMeasureType = createAction(
  '[EstimateTakeoff] Set Selected Line Item Measure Type',
  props<{ measureType: string }>()
);

export const updateSelectedLineItemQuantity = createAction(
  '[EstimateTakeoff] Update Selected Line Item Quantity',
  props<{ quantity: number }>()
);

export const toggleAddTakeoffItemSlider = createAction(
  '[EstimateTakeoff] Toggle Add to Takeoff Item Slider',
  props<{ opened: boolean }>()
);

export const updateLineItemQuantity = createAction(
  '[EstimateTakeoff] Update Line Item Quantity',
  props<{ itemId: string; quantity: number }>()
);

export const updateLineItemQuantitySuccess = createAction('[EstimateTakeoff] Update Line Item Quantity Success');

export const loadTotalLaborFromEstimateLineItem = createAction(
  '[EstimateTakeoff] Load Total Labor From Estimate Line Item',
  props<{ selectedEstimateId: string }>()
);

export const loadTotalLaborFromEstimateLineItemSuccess = createAction(
  '[EstimateTakeoff] Load Total Labor From Estimate Line Item Success',
  props<{ labor: number }>()
);

export const loadLaborDetailFromEstimateLineItem = createAction(
  '[EstimateTakeoff] Load Labor Detail From Estimate Line Item',
  props<{ selectedEstimateId: string }>()
);

export const loadLaborDetailFromEstimateLineItemSuccess = createAction(
  '[EstimateTakeoff] Load Labor Detail From Estimate Line Item Success',
  props<{ breakdowns: any }>()
);

export const loadTotalPriceFromEstimateLineItem = createAction(
  '[EstimateTakeoff] Load Total Price From Estimate Line Item',
  props<{ selectedEstimateId: string }>()
);

export const loadTotalPriceFromEstimateLineItemSuccess = createAction(
  '[EstimateTakeoff] Load Total Price From Estimate Line Item Success',
  props<{ price: number }>()
);

const estimateTakeoffActions = union({
  assemblyQuantityChangedCalculationSuccess,
  assemblyQuantityChangedCalculationFailed,
  clearSelectedLineItem,
  createLineItem,
  createLineItemSuccess,
  deleteLineItem,
  deleteLineItemSuccess,
  deleteLineItemReloadSuccess,
  estimateTakeoffError,
  fetchLuckinsItemPrice,
  graphicalQuantityChanged,
  setActivateTakeoff,
  setSelectedLineItem,
  setSelectedLineItemMeasureType,
  toggleAddTakeoffItemSlider,
  updateSelectedLineItemQuantity,
  updateLineItemQuantity,
  updateLineItemQuantitySuccess,
  loadTotalLaborFromEstimateLineItem,
  loadTotalLaborFromEstimateLineItemSuccess,
  loadLaborDetailFromEstimateLineItem,
  loadLaborDetailFromEstimateLineItemSuccess,
  loadTotalPriceFromEstimateLineItem,
  loadTotalPriceFromEstimateLineItemSuccess
});

export type EstimateTakeoffActionsUnion = typeof estimateTakeoffActions;

