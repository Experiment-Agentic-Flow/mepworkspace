import { createAction, props, union } from '@ngrx/store';
import { ContentItemSize, EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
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

export const setAvailableLineItemSizes = createAction(
  '[EstimateTakeoff] Set Available Line Item Sizes',
  props<{ sizes: ContentItemSize[] }>()
);

export const setSelectedLineItemSize = createAction(
  '[EstimateTakeoff] Select Estimate Line Item Size',
  props<{ size: string }>()
);

export const updateSelectedLineItemAssemblyDetails = createAction(
  '[EstimateTakeoff]  Update Line Item Assembly Details',
  props<{ assemblyItems: EstimateLineItem[] }>()
);

export const updateSelectedLineItemAssemblyDetailsCalculationSuccess = createAction(
  '[EstimateTakeoff] Update Line Item Assembly Details Calculation Success',
  props<{ calculated: AssemblyPriceLabor }>()
);

export const updateSelectedLineItemAssemblyDetailsCalculationFailed = createAction(
  '[EstimateTakeoff] Update Line Item Assembly Details Calculation Failed'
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
  setAvailableLineItemSizes,
  setSelectedLineItemSize,
  updateSelectedLineItemAssemblyDetails,
  updateSelectedLineItemAssemblyDetailsCalculationSuccess,
  updateSelectedLineItemAssemblyDetailsCalculationFailed,
});

export type EstimateTakeoffActionsUnion = typeof estimateTakeoffActions;
