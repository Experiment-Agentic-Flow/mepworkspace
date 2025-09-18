import { EditTypicalRequest, UpdateTakeoffSagaRequest } from '@hcworkspace/hcui/takeoff/orchestrator/model';
import { ActionType, AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { createAction, props, union } from '@ngrx/store';
import { Scale } from 'libs/shared/estimating/drawing-scales/model/src/lib/models/scales.model';

export const generateLineItem = createAction(
  '[TakeoffOrchestrator] Generate Line Item',
  props<{ estimateLineItem: Partial<EstimateLineItem>; annotationGroups?: AnnotationGroup[] }>()
);

export const editLineItem = createAction(
  '[TakeoffOrchestrator] Edit Line Item',
  props<{ estimateLineItem: Partial<EstimateLineItem> }>()
);

export const takeoffOrchestratorDisconnected = createAction('[TakeoffOrchestrator] Takeoff Orchestrator Disconnected');

export const takeoffCreated = createAction(
  '[TakeoffOrchestrator] Takeoff Created',
  props<{
    takeoffInformation: { estimateLineItems: EstimateLineItem[]; annotationGroups: AnnotationGroup[] };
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

export const createComponentLineItemsAnnotations = createAction(
  '[TakeoffOrchestrator] Create Component Line Items Annotations',
  props<{ lineItems: EstimateLineItem[]; annotationGroups: AnnotationGroup[] }>()
);

export const createAssemblyLineItemAnnotations = createAction(
  '[TakeoffOrchestrator] Create Assembly Line Item Annotations',
  props<{ lineItem: EstimateLineItem; annotationGroups: AnnotationGroup[] }>()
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
  props<{
    deleteItems: {
      estimateLineItemIdList: string[];
      annotationGroupIdList: string[];
      estimateId: string;
    };
  }>()
);

export const deleteTakeoff = createAction(
  '[TakeoffOrchestrator] Delete Takeoff',
  props<{
    deleteItems: {
      estimateLineItemIdList: string[];
      annotationGroupIdList: string[];
      estimateId: string;
    };
  }>()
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
      measurementId: string;
      count: number;
      estimateId: string;
      estimateLineItemId: string;
      length: number;
      itemDescription: string;
      annotationSourceName: string;
      drawingId: string;
    };
  }>()
);

export const linkLineItemAnnotationSuccess = createAction(
  '[TakeoffOrchestrator] Link LineItem Annotation Success',
  props<{
    linkInformation: {
      success: boolean;
      estimateLineItemId: string;
      measurementId: string;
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

export const updateTakeoffByScaleChange = createAction(
  '[TakeoffOrchestrator] Update Takeoff By Scale Change',
  props<{
    updateByScaleChange: { estimateId: string; newScale: Scale; drawingId: string; scaleMultiplierRatio: number };
  }>()
);

export const updateTakeoffByScaleChangeSuccess = createAction(
  '[TakeoffOrchestrator] Update Takeoff By Scale Change Success',
  props<{
    updateInformation: {
      drawingId: string;
      newScale: Scale;
    };
  }>()
);

export const updateTakeoffByScaleChangeFailed = createAction(
  '[TakeoffOrchestrator] Update Takeoff By Scale Change Failed',
  props<{ errorMessage: any; drawingId: string }>()
);

export const updateTakeoff = createAction(
  '[TakeoffOrchestrator] Update Takeoff',
  props<{ updateTakeoffInformation: UpdateTakeoffSagaRequest; actionType: ActionType }>()
);

export const addToRun = createAction(
  '[TakeoffOrchestrator] Add To Run',
  props<{ updateTakeoffInformation: UpdateTakeoffSagaRequest }>()
);

export const addToRunFailed = createAction(
  '[TakeoffOrchestrator] Add To Run Failed',
  props<{ errorMessage: string }>()
);

export const addPoint = createAction(
  '[TakeoffOrchestrator] Add Point',
  props<{ updateTakeoffInformation: UpdateTakeoffSagaRequest }>()
);

export const addPointFailed = createAction('[TakeoffOrchestrator] Add Point Failed', props<{ errorMessage: string }>());

export const deleteAnnotations = createAction(
  '[TakeoffOrchestrator] Delete Annotations',
  props<{ updateTakeoffInformation: UpdateTakeoffSagaRequest }>()
);

export const deleteAnnotationsFailed = createAction(
  '[TakeoffOrchestrator] Delete Annotations Failed',
  props<{ errorMessage: string }>()
);

export const excludeAnnotation = createAction(
  '[TakeoffOrchestrator] Exclude Annotation',
  props<{ updateTakeoffInformation: UpdateTakeoffSagaRequest }>()
);

export const excludeAnnotationFailed = createAction(
  '[TakeoffOrchestrator] Exclude Annotation Failed',
  props<{ errorMessage: string }>()
);

export const updateWorkspaceScale = createAction(
  '[TakeoffOrchestrator] Update Workspace Scale',
  props<{ updateTakeoffInformation: UpdateTakeoffSagaRequest }>()
);

export const updateWorkspaceScaleFailed = createAction(
  '[TakeoffOrchestrator] Update Workspace Scale Failed',
  props<{ errorMessage: string }>()
);

export const editTypical = createAction(
  '[TakeoffOrchestrator] Edit Typical',
  props<{ editTypicalRequest: EditTypicalRequest }>()
);

export const editTypicalSuccess = createAction(
  '[TakeoffOrchestrator] Edit Typical Success',
  props<{ success: boolean; typicalHeaderId: string; deletedAnnotationGroupIds: string[] }>()
);

export const editTypicalFailed = createAction(
  '[TakeoffOrchestrator] Edit Typical Failed',
  props<{ errorMessage: string }>()
);

export const includeAnnotation = createAction(
  '[TakeoffOrchestrator] Include Annotation',
  props<{ updateTakeoffInformation: UpdateTakeoffSagaRequest }>()
);

export const includeAnnotationFailed = createAction(
  '[TakeoffOrchestrator] Include Annotation Failed',
  props<{ errorMessage: string }>()
);

export const modifyAnnotations = createAction(
  '[TakeoffOrchestrator] Modify Annotations',
  props<{ updateTakeoffInformation: UpdateTakeoffSagaRequest }>()
);

export const modifyAnnotationsFailed = createAction(
  '[TakeoffOrchestrator] Modify Annotations Failed',
  props<{ errorMessage: string }>()
);

const takeoffOrchestratorActions = union({
  takeoffOrchestratorDisconnected,
  takeoffCreated,
  takeoffThroughSagaWithAutomaticFittingsSuccess,
  takeoffThroughSagaSuccess,
  takeoffError,
  unlinkLineItemAnnotation,
  unlinkLineItemAnnotationSuccess,
  unlinkAnnotationFailed,
  unlinkLineItemAnnotationCompleted,
  startDeleteTakeoff,
  deleteTakeoff,
  deleteTakeoffSuccess,
  deleteTakeoffFailed,
  deleteTakeoffCompleted,
  updateTakeoff,
  addToRun,
  addToRunFailed,
  addPoint,
  addPointFailed,
  deleteAnnotations,
  deleteAnnotationsFailed,
  updateTakeoffByScaleChange,
  updateTakeoffByScaleChangeSuccess,
  updateTakeoffByScaleChangeFailed,
  editTypical,
  editTypicalSuccess,
  editTypicalFailed,
  modifyAnnotations,
  modifyAnnotationsFailed,
});

export type TakeoffOrchestratorActions = typeof takeoffOrchestratorActions;
