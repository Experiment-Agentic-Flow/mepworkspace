import { createAction, props, union } from '@ngrx/store';
import { AssemblyType, ContentItemSize } from '@hcworkspace/data-models/estimate-models';
import { AssemblyPriceLabor } from '../../../../../shared/model/src/lib/assembly-price-labor.model';
import { PriceLaborTotalResponse } from '../models/price-labor-total-response';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

export const calculateAssemblyPriceLaborSuccess = createAction(
  '[EstimateTakeoff] Assembly Price Labor Calculation Success',
  props<{ calculated: AssemblyPriceLabor }>()
);

export const calculateAssemblyPriceLaborFailed = createAction(
  '[EstimateTakeoff] Assembly Price Labor Calculation Failed'
);

export const clearSelectedLineItem = createAction('[EstimateTakeoff] Clear Selected Line Item');

export const createLineItem = createAction('[EstimateTakeoff] Create Line Item', props<{ item: EstimateLineItem }>());

export const createLineItemSuccess = createAction(
  '[EstimateTakeoff] Create Line Item Success',
  props<{ item: EstimateLineItem }>()
);

export const createAssembly = createAction(
  '[EstimateTakeoff] Create Assembly',
  props<{ assembly: EstimateLineItem }>()
);
export const createAssemblySuccess = createAction(
  '[EstimateTakeoff] Create Assembly Success',
  props<{ assembly: EstimateLineItem }>()
);

export const deleteLineItem = createAction('[EstimateTakeoff] Delete Line Item', props<{ itemId: string }>());

export const deleteLineItemsByAnnotations = createAction(
  '[EstimateTakeoff] Delete Line Items By Annotations',
  props<{
    itemIds: string[];
    annotationDetails: {
      annotationGroup: AnnotationGroup;
      countedCount: number;
      countedLength: number;
    };
  }>()
);

export const deleteLineItemsByAnnotationsSuccess = createAction(
  '[EstimateTakeoff] Delete Line Items By Annotations Success',
  props<{
    annotationDetails: {
      annotationGroup: AnnotationGroup;
      countedCount: number;
      countedLength: number;
    };
  }>()
);

export const deleteLineItemsByAnnotationGroup = createAction(
  '[EstimateTakeoff] Delete Line Items By Annotation Group',
  props<{ itemIds: string[]; fittingId: string }>()
);

export const deleteLineItemsByAnnotationGroupSuccess = createAction(
  '[EstimateTakeoff] Delete Line Items By Annotation Group Success',
  props<{ fittingId: string }>()
);

export const deleteLineItemSuccess = createAction('[EstimateTakeoff] Delete Line Item Success');

export const duplicateAssembly = createAction(
  '[EstimateTakeoff] Duplicate Assembly',
  props<{ assembly: EstimateLineItem }>()
);
export const duplicateAssemblySuccess = createAction(
  '[EstimateTakeoff] Duplicate Assembly Success',
  props<{ assembly: EstimateLineItem }>()
);

export const duplicateEstimateLineItem = createAction(
  '[EstimateTakeoff] Duplicate Estimate Line Item',
  props<{ lineItem: EstimateLineItem }>()
);
export const duplicateEstimateLineItemSuccess = createAction(
  '[EstimateTakeoff] Duplicate Estimate Line Item Success',
  props<{ lineItem: EstimateLineItem }>()
);

export const estimateTakeoffError = createAction('[EstimateTakeoff] Error');

export const graphicalQuantityChanged = createAction(
  '[EstimateTakeoff] Graphical Quantity Changed',
  props<{ priceLaborQuantity: PriceLaborTotalResponse }>()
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

export const updateSelectedAssemblyQuantities = createAction(
  '[EstimateTakeoff] Update Selected Assembly Quantities',
  props<{ assemblyLength: number; assemblyCount: number }>()
);

export const updateLineItemQuantity = createAction(
  '[EstimateTakeoff] Update Line Item Quantity',
  props<{ itemId: string; quantity: number }>()
);

export const updateLineItemQuantities = createAction(
  '[EstimateTakeoff] Update Line Item Quantities',
  props<{ itemId: string; count: number; length: number }>()
);

export const updateLineItemQuantitySuccess = createAction('[EstimateTakeoff] Update Line Item Quantity Success');

export const updateLineItemQuantitiesSuccess = createAction('[EstimateTakeoff] Update Line Item Quantities Success');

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

export const resetIsAuditTrailLoaded = createAction('[EstimateTakeoff] Reset Is Audit Trail Loaded');

export const auditTrailLoadedSuccess = createAction('[EstimateTakeoff] Audit Trail Loaded Success');

export const setIsAutoFittingsToggled = createAction(
  '[EstimateTakeoff] Set Is Auto Fittings Toggled',
  props<{ isAutoFittingsToggled: boolean }>()
);

export const generateAutoFittingsWithLineItems = createAction(
  '[EstimateTakeoff] Generate Auto Fittings With Line Items',
  props<{ estimateLineItem: EstimateLineItem }>()
);

export const createLineItems = createAction(
  '[EstimateTakeoff] Create Line Items',
  props<{ lineItems: EstimateLineItem[] }>()
);

export const createLineItemsSuccess = createAction(
  '[EstimateTakeoff] Create Line Items Success',
  props<{ lineItems: EstimateLineItem[] }>()
);

export const addAssemblyComponentItem = createAction(
  '[EstimateTakeoff] Add an Assembly Component Item',
  props<{ updates: { assemblyItem: EstimateLineItem; assemblyType: AssemblyType } }>()
);

export const deleteAssemblyComponentItem = createAction(
  '[EstimateTakeoff] Delete Assembly Component Item',
  props<{ updates: { assemblyItem: EstimateLineItem; assemblyType: AssemblyType } }>()
);

export const updateAssemblyComponentItem = createAction(
  '[EstimateTakeoff] Update Assembly Component Item',
  props<{ updates: { assemblyItem: EstimateLineItem; assemblyType: AssemblyType } }>()
);

export const saveLineItemsBySagaSuccess = createAction(
  '[EstimateTakeoff] Save Line Item By Saga Success',
  props<{ lineItems: EstimateLineItem[] }>()
);

export const saveTakeoffBySagaError = createAction('[EstimateTakeoff] Save Takeoff By Saga Error');

export const initializeStateForSagaTakeoff = createAction('[EstimateTakeoff] Initialize State For Saga Takeoff');

export const retryStateForSagaTakeoff = createAction('[EstimateTakeoff] Retry State For Saga Takeoff');

export const replaceEstimateLineItem = createAction(
  '[EstimateTakeoff] Replace Estimate Line Item',
  props<{
    estimateId: string;
    itemToReplace: EstimateLineItem;
    selectedLineItem: EstimateLineItem;
    isReplaceAllEnabled: boolean;
  }>()
);

export const replaceEstimateLineItemSuccess = createAction('[EstimateTakeoff] Replace Estimate Line Item Success');

const estimateTakeoffActions = union({
  calculateAssemblyPriceLaborSuccess,
  calculateAssemblyPriceLaborFailed,
  clearSelectedLineItem,
  createLineItem,
  createLineItemSuccess,
  createAssembly,
  createAssemblySuccess,
  deleteLineItem,
  deleteLineItemSuccess,
  deleteLineItemsByAnnotations,
  deleteLineItemsByAnnotationsSuccess,
  deleteLineItemsByAnnotationGroup,
  deleteLineItemsByAnnotationGroupSuccess,
  duplicateAssembly,
  duplicateAssemblySuccess,
  duplicateEstimateLineItem,
  duplicateEstimateLineItemSuccess,
  estimateTakeoffError,
  graphicalQuantityChanged,
  setSelectedLineItem,
  setSelectedLineItemMeasureType,
  updateLineItemQuantities,
  updateLineItemQuantitiesSuccess,
  updateSelectedLineItemDescription,
  updateSelectedLineItemQuantity,
  updateSelectedAssemblyQuantities,
  updateLineItemQuantity,
  updateLineItemQuantitySuccess,
  setAvailableLineItemSizes,
  setSelectedLineItemSize,
  setIsLineItemDescriptionUniqueError,
  resetIsAuditTrailLoaded,
  auditTrailLoadedSuccess,
  setIsAutoFittingsToggled,
  generateAutoFittingsWithLineItems,
  createLineItems,
  createLineItemsSuccess,
  addAssemblyComponentItem,
  deleteAssemblyComponentItem,
  updateAssemblyComponentItem,
  saveLineItemsBySagaSuccess,
  saveTakeoffBySagaError,
  initializeStateForSagaTakeoff,
  retryStateForSagaTakeoff,
  replaceEstimateLineItem,
  replaceEstimateLineItemSuccess
});

export type EstimateTakeoffActionsUnion = typeof estimateTakeoffActions;
