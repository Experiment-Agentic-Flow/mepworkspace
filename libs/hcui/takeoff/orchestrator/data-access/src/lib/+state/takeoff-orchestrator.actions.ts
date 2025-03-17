import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { createAction, props, union } from '@ngrx/store';

export const generateLineItem = createAction(
  '[TakeoffOrchestrator] Generate Line Item',
  props<{ estimateLineItem: Partial<EstimateLineItem> }>()
);

export const editLineItem = createAction(
  '[TakeoffOrchestrator] Edit Line Item',
  props<{ estimateLineItem: Partial<EstimateLineItem> }>()
);

export const takeoffOrchestratorConnected = createAction('[TakeoffOrchestrator] Takeoff Orchestrator Connected');

export const takeoffOrchestratorDisconnected = createAction('[TakeoffOrchestrator] Takeoff Orchestrator Disconnected');

export const takeoffCreated = createAction(
  '[TakeoffOrchestrator] Takeoff Created',
  props<{
    takeoffInformation: { estimateLineItems: EstimateLineItem[]; annotationGroup: AnnotationGroup };
  }>()
);

export const takeoffThroughSagaWithAutomaticFittingsSuccess = createAction(
  '[TakeoffOrchestrator] Takeoff Through Saga With Automatic Fittings Success',
  props<{ itemDescription: string; numberOfFittings: number }>()
);

export const takeoffThroughSagaSuccess = createAction(
  '[TakeoffOrchestrator] Takeoff Through Saga Success',
  props<{ itemDescription: string }>()
);

export const takeoffError = createAction(
  '[TakeoffOrchestrator] Takeoff Error',
  props<{
    takeoffErrorInformation: { descriptionNotUniqueError?: boolean; errorMessage?: string };
  }>()
);

export const createLineItemsAnnotations = createAction(
  '[TakeoffOrchestrator] Create Line Items Annotations',
  props<{ lineItems: EstimateLineItem[]; annotationGroup: AnnotationGroup; inLinkingMode?: boolean }>()
);

export const unlinkLineItemAnnotation = createAction(
  '[TakeoffOrchestrator] Unlink Line Item Annotation',
  props<{ unlinkItem: { estimateLineItemId: string; estimateId: string; annotationGroupId: string } }>()
);

export const unlinkLineItemAnnotationSuccess = createAction(
  '[TakeoffOrchestrator] Unlink Line Item Annotation Success',
  props<{ unlinkInformation: { success: boolean; estimateLineItemId: string } }>()
);

export const unlinkAnnotationFailed = createAction(
  '[TakeoffOrchestrator] Unlink Annotation Failed',
  props<{
    unlinkErrorInformation: { errorMessage?: string };
  }>()
);
export const unlinkLineItemAnnotationCompleted = createAction(
  '[TakeoffOrchestrator] Unlink Line Item Annotation Completed'
);

export const startDeleteTakeoff = createAction(
  '[TakeoffOrchestrator] Start Delete Takeoff',
  props<{ deleteItems: { estimateLineItemIdList: string[]; annotationGroupIdList: string[]; estimateId: string } }>()
);

export const deleteTakeoff = createAction(
  '[TakeoffOrchestrator] Delete Takeoff',
  props<{ deleteItems: { estimateLineItemIdList: string[]; annotationGroupIdList: string[]; estimateId: string } }>()
);

export const deleteTakeoffSuccess = createAction(
  '[TakeoffOrchestrator] Delete Takeoff Success',
  props<{ deleteInformation: { success: boolean; annotationGroupIdList: string[] } }>()
);

export const deleteTakeoffFailed = createAction(
  '[TakeoffOrchestrator] Delete Takeoff Failed',
  props<{ deleteErrorInformation: { errorMessage?: string; annotationGroupIdList?: string[] } }>()
);

export const deleteTakeoffCompleted = createAction('[TakeoffOrchestrator] Delete Takeoff Completed');

export const linkLineItemAnnotation = createAction(
  '[TakeoffOrchestrator] Link LineItem Annotation',
  props<{
    linkItem: {
      annotationGroupId: string;
      count: number;
      estimateId: string;
      estimateLineItemId: string;
      length: number;
      itemDescription: string;
      annotationSourceName: string;
    };
  }>()
);

export const linkLineItemAnnotationSuccess = createAction(
  '[TakeoffOrchestrator] Link LineItem Annotation Success',
  props<{
    linkInformation: {
      success: boolean;
      estimateLineItemId: string;
      annotationGroupId: string;
      itemDescription: string;
    };
  }>()
);

export const linkLineItemAnnotationFailed = createAction(
  '[TakeoffOrchestrator] Link LineItem Annotation Failed',
  props<{
    linkErrorInformation: { errorMessage?: string };
  }>()
);
export const linkLineItemAnnotationCompleted = createAction('[TakeoffOrchestrator] Link LineItem Annotation Completed');

export const updateScale = createAction(
  '[TakeoffOrchestrator] Update Estimate Line Items Scale',
  props<{ drawingId: string; scaleMultiplierRatio: number }>()
);

export const updateScaleSuccess = createAction(
  '[TakeoffOrchestrator] Update Estimate Line Items Scale Success',
  props<{ drawingId: string }>()
);

export const updateScaleFailure = createAction(
  '[TakeoffOrchestrator] Update Estimate Line Items Scale Failure',
  props<{ message: any }>()
);

export const updateScaleCompleted = createAction('[TakeoffOrchestrator] Update Estimate Line Items Scale Completed');

export const updateTakeoff = createAction(
  '[TakeoffOrchestrator] Update Takeoff',
  props<{ updateTakeoffInformation: {
    estimateId: string;
    estimateLineItemQuantityUpdates: { estimateLineItemId: string; lenght: number; count: number }[];
    //annotationsUpdates: { annotationGroup: AnnotationGroup; countedCount: number; countedLength: number };
  } }>()
);

export const updateTakeoffCompleted = createAction('[TakeoffOrchestrator] Update Takeoff Completed');

export const updateTakeoffSuccess = createAction(
  '[TakeoffOrchestrator] Update Takeoff Success',
  props<{ updateInformation: { success: boolean; annotationGroupIdList: string[] } }>()
);

export const updateTakeoffFailed = createAction(
  '[TakeoffOrchestrator] Update Takeoff Failed',
  props<{ updateErrorInformation: { errorMessage?: string; annotationGroupIdList?: string[] } }>()
);

const takeoffOrchestratorActions = union({
  takeoffOrchestratorConnected,
  takeoffOrchestratorDisconnected,
  takeoffCreated,
  takeoffThroughSagaWithAutomaticFittingsSuccess,
  takeoffThroughSagaSuccess,
  takeoffError,
  createLineItemsAnnotations,
  unlinkLineItemAnnotation,
  unlinkLineItemAnnotationSuccess,
  unlinkAnnotationFailed,
  unlinkLineItemAnnotationCompleted,
  startDeleteTakeoff,
  deleteTakeoff,
  deleteTakeoffSuccess,
  deleteTakeoffFailed,
  deleteTakeoffCompleted,
  updateScale,
  updateScaleSuccess,
  updateScaleFailure,
  updateScaleCompleted,
  updateTakeoff,
  updateTakeoffSuccess,
  updateTakeoffFailed,
  updateTakeoffCompleted,
});

export type TakeoffOrchestratorActions = typeof takeoffOrchestratorActions;
