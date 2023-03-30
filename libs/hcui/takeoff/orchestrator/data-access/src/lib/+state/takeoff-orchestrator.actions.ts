import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { createAction, props, union } from '@ngrx/store';

export const generateLineItem = createAction(
  '[TakeoffOrchestrator] Generate Line Item',
  props<{ estimateLineItem: Partial<EstimateLineItem> }>()
);

export const lineItemGenerated = createAction(
  '[TakeoffOrchestrator] LineItem Generated',
  props<{ estimateLineItem: EstimateLineItem | undefined }>()
);

export const takeoffOrchestratorConnected = createAction('[TakeoffOrchestrator] Takeoff Orchestrator Connected');

export const takeoffOrchestratorDisconnected = createAction('[TakeoffOrchestrator] Takeoff Orchestrator Disconnected');

export const takeoffCreated = createAction(
  '[TakeoffOrchestrator] Takeoff Created',
  props<{
    takeoffInformation: { estimateLineItems: EstimateLineItem[]; annotationGroup: AnnotationGroup };
  }>()
);

export const takeoffError = createAction(
  '[TakeoffOrchestrator] Takeoff Error',
  props<{
    takeoffErrorInformation: { descriptionNotUniqueError?: boolean; errorMessage?: string };
  }>()
);

export const saveTakeoff = createAction(
  '[TakeoffOrchestrator] Save Takeoff',
  props<{ lineItems: EstimateLineItem[]; annotationGroup: AnnotationGroup }>()
);

export const unlinkAnnotation = createAction(
  '[TakeoffOrchestrator] Unlink Annotation',
  props<{ unlinkItem: { estimateLineItemId: string; annotationGroupId: string; estimateId: string } }>()
);

export const unlinkAnnotationSuccess = createAction(
  '[TakeoffOrchestrator] Unlink Annotation Success',
  props<{ unlinkInformation: { success: boolean }; }>()
);

export const unlinkAnnotationFailed = createAction('[TakeoffOrchestrator] Unlink Annotation Failed');
export const unlinkAnnotationCompleted = createAction('[TakeoffOrchestrator] Unlink Annotation Completed');

export const deleteLineItemAnnotation = createAction(
  '[TakeoffOrchestrator] Delete Line Item Annotation',
  props<{ deleteItem: { estimateLineItemIdList: string []; annotationGroupId: string; estimateId: string } }>()
);

export const deleteLineItemAnnotationSuccess = createAction(
  '[TakeoffOrchestrator] Delete Line Item Annotation Success',
  props<{ deleteInformation: { success: boolean }; }>()
);

export const deleteLineItemAnnotationFailed = createAction('[TakeoffOrchestrator] Delete Line Item Annotation Failed');
export const deleteWithSagaCompleted = createAction('[TakeoffOrchestrator] Delete With Saga Completed');

const takeoffOrchestratorActions = union({
  takeoffOrchestratorConnected,
  takeoffOrchestratorDisconnected,
  takeoffCreated,
  takeoffError,
  saveTakeoff,
  unlinkAnnotation,
  unlinkAnnotationSuccess,
  unlinkAnnotationFailed,
  unlinkAnnotationCompleted,
  deleteLineItemAnnotation,
  deleteLineItemAnnotationSuccess,
  deleteLineItemAnnotationFailed,
  deleteWithSagaCompleted
});

export type TakeoffOrchestratorActions = typeof takeoffOrchestratorActions;
