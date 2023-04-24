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

export const unlinkLineItemsAnnotation = createAction(
  '[TakeoffOrchestrator] Unlink Line Items Annotation',
  props<{ unlinkItem: { estimateLineItemId: string; annotationGroupId: string; estimateId: string } }>()
);

export const unlinkLineItemsAnnotationSuccess = createAction(
  '[TakeoffOrchestrator] Unlink Line Items Annotation Success',
  props<{ unlinkInformation: { success: boolean }; }>()
);

export const unlinkAnnotationFailed = createAction('[TakeoffOrchestrator] Unlink Annotation Failed');
export const unlinkAnnotationCompleted = createAction('[TakeoffOrchestrator] Unlink Annotation Completed');

export const startDeleteTakeoff = createAction(
  '[TakeoffOrchestrator] Start Delete Takeoff',
  props<{ deleteItem: { estimateLineItemId: string; annotationGroupId: string; estimateId: string } }>()
);

export const deleteTakeoff = createAction(
  '[TakeoffOrchestrator] Delete Takeoff',
  props<{ deleteItem: { estimateLineItemIdList: string []; annotationGroupId: string; estimateId: string } }>()
);

export const deleteTakeoffSuccess = createAction(
  '[TakeoffOrchestrator] Delete Takeoff Success',
  props<{ deleteInformation: { success: boolean, annotationGroupId: string }; }>()
);

export const deleteTakeoffFailed = createAction('[TakeoffOrchestrator] Delete Takeoff Failed');
export const deleteTakeoffCompleted = createAction('[TakeoffOrchestrator] Delete Takeoff Completed');

export const linkLineItemsAnnotation = createAction(
  '[TakeoffOrchestrator] Link Line Items Annotation',
  props<{ linkItem: { 
    annotationGroupId: string, 
    count: number,
    estimateId: string,
    estimateLineItemId: string,  
    length: number } }>()
);

export const linkLineItemsAnnotationSuccess = createAction(
  '[TakeoffOrchestrator] Link Line Items Annotation Success',
  props<{ linkInformation: { success: boolean }; }>()
);

export const linkAnnotationFailed = createAction('[TakeoffOrchestrator] Link Annotation Failed');
export const linkAnnotationCompleted = createAction('[TakeoffOrchestrator] Link Annotation Completed');

const takeoffOrchestratorActions = union({
  takeoffOrchestratorConnected,
  takeoffOrchestratorDisconnected,
  takeoffCreated,
  takeoffError,
  saveTakeoff,
  unlinkLineItemsAnnotation,
  unlinkLineItemsAnnotationSuccess,
  unlinkAnnotationFailed,
  unlinkAnnotationCompleted,
  startDeleteTakeoff,
  deleteTakeoff,
  deleteTakeoffSuccess,
  deleteTakeoffFailed,
  deleteTakeoffCompleted
});

export type TakeoffOrchestratorActions = typeof takeoffOrchestratorActions;
