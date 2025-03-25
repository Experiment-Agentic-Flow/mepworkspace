import { createAction, props, union } from '@ngrx/store';
import { ContentItemSize } from '@hcworkspace/data-models/estimate-models';
import { AnnotationGroup, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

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
  props<{ item: EstimateLineItem }>()
);

export const editAssembly = createAction('[EstimateTakeoff] Edit Assembly', props<{ assembly: EstimateLineItem }>());
export const editAssemblySuccess = createAction(
  '[EstimateTakeoff] Edit Assembly Success',
  props<{ assembly: EstimateLineItem }>()
);

export const getAssemblyLineItemDetails  = createAction(
  '[EstimateTakeoff] Get Assembly Line Item Details',
  props<{ estimateId: string; assemblyLineItemId: string }>()
);

export const getTypicalLineItemDetails  = createAction(
  '[EstimateTakeoff] Get Typical Line Item Details',
  props<{ estimateId: string; typicalLineItemId: string }>()
);

export const auditTrailRowUpdated  = createAction(
  '[EstimateTakeoff] Audit Trail Row Updated',
  props<{ lineItemId: string }>()
);

export const clearAuditTrailExpandedRowDetails  = createAction(
  '[EstimateTakeoff] Clear Audit Trail Expanded Row Details'
);

export const expandedRowItemDetailsLoaded  = createAction(
  '[EstimateTakeoff] Expanded Row Item Details Loaded',
  props<{ items: EstimateLineItem[], rowId: string, selectedWbsCategoryName: string }>()
);

export const expandedRowItemDetailsError = createAction('[EstimateTakeoff] Expanded Row Item Details Error');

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

export const duplicateEstimateLineItems = createAction(
  '[EstimateTakeoff] Duplicate Estimate Line Items',
  props<{ estimateId: string; lineItems: EstimateLineItem[] }>()
);

export const duplicateEstimateLineItemsSuccess = createAction(
  '[EstimateTakeoff] Duplicate Estimate Line Items Success'
);

export const resetIsDuplicatedSuccessfully = createAction('[EstimateTakeoff] Reset Is Duplicated Successfully');

export const estimateTakeoffError = createAction('[EstimateTakeoff] Error');

export const setSelectedLineItem = createAction(
  '[EstimateTakeoff] Set Selected Line Item',
  props<{ item: EstimateLineItem }>()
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

export const updateLineItemQuantitiesSuccess = createAction('[EstimateTakeoff] Update Line Item Quantities Success',
  props<{ lineItemId: string }>()
);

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

export const getItemsByAnnotationGroupIds = createAction(
  '[EstimateTakeoff] Get Items By Annotation Group Ids',
  props<{ annotationGroupIds: string[] }>()
);

export const saveLineItemsSuccess = createAction(
  '[EstimateTakeoff] Save Line Item Success',
  props<{ lineItems: EstimateLineItem[] }>()
);

export const saveTakeoffError = createAction('[EstimateTakeoff] Save Takeoff Error');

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

export const linkAnnotation = createAction(
  '[EstimateTakeoff] Link Annotation',
  props<{ selectedLineItemId: string; itemDescription: string; lineItemType: AnnotationGroupType }>()
);

export const toggleTakeoff = createAction('[EstimateTakeoff] Toggle Takeoff', props<{ toggleTakeoff: boolean }>());
export const loadItemsForTypicalDialog = createAction('[EstimateTakeoff] Load Items For Typical Dialog', props<{selectedItems: EstimateLineItem[]}>());
export const typicalItemsLoadedSuccess = createAction('[EstimateTakeoff] Typical Items Loaded Success');

const estimateTakeoffActions = union({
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
  duplicateEstimateLineItems,
  duplicateEstimateLineItemsSuccess,
  resetIsDuplicatedSuccessfully,
  estimateTakeoffError,
  setSelectedLineItem,
  updateLineItemQuantity,
  updateLineItemQuantitiesSuccess,
  updateLineItemQuantitySuccess,
  setAvailableLineItemSizes,
  setSelectedLineItemSize,
  resetIsAuditTrailLoaded,
  auditTrailLoadedSuccess,
  saveLineItemsSuccess,
  saveTakeoffError,
  replaceEstimateLineItem,
  replaceEstimateLineItemSuccess,
  setIsLineItemDescriptionUniqueError,
  updateLineItemQuantities,
  editAssembly,
  editAssemblySuccess,
  linkAnnotation,
  toggleTakeoff,
  getAssemblyLineItemDetails,
  expandedRowItemDetailsLoaded,
  getItemsByAnnotationGroupIds,
  loadItemsForTypicalDialog,
  typicalItemsLoadedSuccess,
  auditTrailRowUpdated,
  clearAuditTrailExpandedRowDetails,
  getTypicalLineItemDetails
});

export type EstimateTakeoffActionsUnion = typeof estimateTakeoffActions;
