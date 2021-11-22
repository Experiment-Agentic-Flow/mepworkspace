import { createAction, props, union } from '@ngrx/store';
import { ContentItemSize, EstimateLineItem, WbsNode, WbsNodeExtended } from '@hcworkspace/data-models/estimate-models';
import { AssemblyPriceLabor } from '../models/assembly-price-labor.model';
import { PriceLaborTotalResponse } from '../models/price-labor-total-response';

export const addAssemblyItem = createAction(
  '[EstimateTakeoff]  Add an Assembly Item',
  props<{ assemblyItem: EstimateLineItem }>()
);

export const cacheLineItemToCreate = createAction(
  '[EstimateTakeoff] Cache Line Item To Create',
  props<{ lineItem: EstimateLineItem; node: WbsNode }>()
);

export const calculateAssemblyPriceLaborSuccess = createAction(
  '[EstimateTakeoff] Assembly Quantity Changed Calculation Success',
  props<{ calculated: AssemblyPriceLabor }>()
);

export const calculateAssemblyPriceLaborFailed = createAction(
  '[EstimateTakeoff] Assembly Quantity Changed Calculation Failed'
);

export const clearSelectedLineItem = createAction('[EstimateTakeoff] Clear Selected Line Item');

export const createLineItem = createAction('[EstimateTakeoff] Create Line Item', props<{ item: EstimateLineItem }>());

export const createLineItemSuccess = createAction(
  '[EstimateTakeoff] Create Line Item Success',
  props<{ item: EstimateLineItem }>()
);

export const deleteAssemblyItem = createAction(
  '[EstimateTakeoff] Deleting an Assembly Item',
  props<{ assemblyItem: EstimateLineItem }>()
);

export const deleteLineItem = createAction('[EstimateTakeoff] Delete Line Item', props<{ itemId: string }>());

export const deleteLineItemSuccess = createAction('[EstimateTakeoff] Delete Line Item Success');

export const estimateTakeoffError = createAction('[EstimateTakeoff] Error');

export const fetchLuckinsItemPrice = createAction(
  '[EstimateTakeoff] Fetch the Price for a Luckins Item',
  props<{ item: EstimateLineItem }>()
);

export const graphicalQuantityChanged = createAction(
  '[EstimateTakeoff] Graphical Quantity Changed',
  props<{ priceLaborQuantity: PriceLaborTotalResponse }>()
);

export const saveLineItem = createAction(
  '[EstimateTakeoff] Save Line Item',
  props<{ estimateItem: EstimateLineItem; node: WbsNode }>()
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

export const updateSelectedLineItemDescription = createAction(
  '[EstimateTakeoff] Update Selected Line Item Description',
  props<{ description: string }>()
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

export const setIsLineItemDescriptionUniqueError = createAction(
  '[EstimateTakeoff] Set Line Item Description Unique Error',
  props<{ isError: boolean }>()
);

export const replaceLineItem = createAction(
  '[EstimateTakeoff] Replace Line Item',
  props<{ itemId: string; estimateLineItem: EstimateLineItem }>()
);

export const replaceLineItemSuccess = createAction('[EstimateTakeoff] Replace Line Item Success');

export const updateAssemblyItem = createAction(
  '[EstimateTakeoff]  Updating an Assembly Item',
  props<{ assemblyItem: EstimateLineItem }>()
);

export const buildLineItem = createAction(
  '[EstimateTakeoff] Build Line Item',
  props<{ estimateLineItem: EstimateLineItem; wbsNodes: WbsNodeExtended[] }>()
);

export const resetIsAuditTrailLoaded = createAction('[EstimateTakeoff] Reset Is Audit Trail Loaded');

export const auditTrailLoadedSuccess = createAction('[EstimateTakeoff] Audit Trail Loaded Success');

const estimateTakeoffActions = union({
  addAssemblyItem,
  cacheLineItemToCreate,
  calculateAssemblyPriceLaborSuccess,
  calculateAssemblyPriceLaborFailed,
  clearSelectedLineItem,
  createLineItem,
  createLineItemSuccess,
  deleteAssemblyItem,
  deleteLineItem,
  deleteLineItemSuccess,
  estimateTakeoffError,
  fetchLuckinsItemPrice,
  graphicalQuantityChanged,
  saveLineItem,
  setActivateTakeoff,
  setSelectedLineItem,
  setSelectedLineItemMeasureType,
  toggleAddTakeoffItemSlider,
  updateSelectedLineItemDescription,
  updateSelectedLineItemQuantity,
  updateLineItemQuantity,
  updateLineItemQuantitySuccess,
  setAvailableLineItemSizes,
  setSelectedLineItemSize,
  setIsLineItemDescriptionUniqueError,
  updateAssemblyItem,
  setIsAuditTrailLoaded: resetIsAuditTrailLoaded,
  auditTrailLoadedSuccess,
  replaceLineItem,
  replaceLineItemSuccess,
});

export type EstimateTakeoffActionsUnion = typeof estimateTakeoffActions;
