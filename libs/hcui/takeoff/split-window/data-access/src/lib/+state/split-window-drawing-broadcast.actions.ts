import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { TakeoffMode } from '@hcworkspace/hcui/takeoff/core/model';
import {
  ActionType,
  AnnotationGroup,
  AnnotationGroupSaveObject,
  AnnotationGroupType,
} from '@hcworkspace/shared/estimating/annotations/model';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { createAction, props } from '@ngrx/store';
import { UpdateTakeoffSagaRequest } from 'libs/hcui/takeoff/orchestrator/model/src/lib/models/update-takeoff-saga-request';

export const broadcastCombineWindowDrawing = createAction('[Split Window Drawing Broadcast] Combine Window Drawing');

export const broadcastLinkAnnotation = createAction(
  '[Split Window Drawing Broadcast] Link Annotation',
  (payload: { selectedLineItemId: string; itemDescription: string; lineItemType: AnnotationGroupType }) => ({ payload })
);

export const broadcastLinkLineItemAnnotation = createAction(
  '[Split Window Drawing Broadcast] Link LineItem Annotation',
  (payload: {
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
  }) => ({ payload })
);

export const broadcastLinkLineItemAnnotationFailed = createAction(
  '[Split Window Drawing Broadcast] Link LineItem Annotation Failed'
);

export const broadcastUnlinkAnnotationFailed = createAction(
  '[Split Window Drawing Broadcast] Unlink Annotation Failed'
);

export const broadcastSetActiveTakeoff = createAction(
  '[Split Window Drawing Broadcast] Set Active Takeoff',
  (payload: {
    estimateLineItemId: string;
    measureType: ItemMeasureType;
    itemDescription: string;
    isAssembly: boolean;
    mode: TakeoffMode;
  }) => ({ payload })
);

export const broadcastChangeMeasureType = createAction(
  '[Split Window Drawing Broadcast] Change Measure Type',
  (payload: { measureType: ItemMeasureType }) => ({ payload })
);

export const broadcastStartDeleteTakeoff = createAction(
  '[Split Window Drawing Broadcast] Start DeleteTakeoff',
  (payload: { estimateLineItemIdList: string[]; annotationGroupIdList: string[]; estimateId: string }) => ({ payload })
);

export const broadcastDeleteTakeoffFailed = createAction(
  '[Split Window Drawing Broadcast] Delete Takeoff Failed',
  (payload: { annotationGroupIdList: string[] }) => ({ payload })
);

export const broadcastFinishTakeoffFromSplitTakeoff = createAction(
  '[Split Window Drawing Broadcast] Finish Takeoff From Split Takeoff'
);

export const broadcastCommitTakeoffFromSplitDrawing = createAction(
  '[Split Window Drawing Broadcast] Commit Takeoff From Split Drawing',
  (payload: AnnotationGroup[]) => ({ payload })
);

export const broadcastCancelTakeoffFromSplitDrawing = createAction(
  '[Split Window Drawing Broadcast] Cancel Takeoff From Split Drawing'
);

export const broadcastSelectAnnotationByEstimateLineItemId = createAction(
  '[Split Window Drawing Broadcast] Select Annotation By Estimate Line Item Id',
  (payload: { selectedLineItemId: string }) => ({ payload })
);

export const broadcastSetCurrentAnnotationGroup = createAction(
  '[Split Window Drawing Broadcast] Set Current Annotation',
  (payload: { currentAnnotation: AnnotationGroup }) => ({ payload })
);

export const broadcastCountCleared = createAction('[Split Window Drawing Broadcast Takeoff Measure] Count Cleared');

export const broadcastLengthCleared = createAction('[Split Window Drawing Broadcast Takeoff Measure] Length Cleared');

export const broadcastUpdateLineItemsByChangingAnnotationGroups = createAction(
  '[Split Window Drawing Broadcast] Update Line Items By Changing Annotation Groups',
  (payload: {
    batchToSend: {
      itemIds: string[];
      annotationDetails: { annotationGroup: AnnotationGroup; countedCount: number; countedLength: number };
    }[];
    actionType: ActionType;
  }) => ({ payload })
);

export const broadcastUpdateTakeoffWithSaga = createAction(
  '[Split Window Drawing Broadcast] Update Takeoff With Saga',
  (payload: { updateTakeoffInformation: UpdateTakeoffSagaRequest; actionType: ActionType }) => ({ payload })
);

export const broadcastUpdateAnnotationGroupsSuccess = createAction(
  '[Split Window Drawing Broadcast] Update Annotation Groups Success',
  (payload: { annotationGroups: AnnotationGroup[] }) => ({ payload })
);

export const broadcastUpdateTakeoffSuccess = createAction(
  '[Split Window Drawing Broadcast] Update Takeoff Success',
  (payload: AnnotationGroupSaveObject[]) => ({ payload })
);

export const broadcastDeleteLineItemsByAnnotationsSuccess = createAction(
  '[Split Window Drawing Broadcast] Delete Line Items By Annotations Success'
);

export const broadcastUpdateLineItemsByChangingAnnotationGroupsFailure = createAction(
  '[Split Window Drawing Broadcast] Update Line Item Annotation Group Failure'
);

export const broadcastCancelLinkAnnotation = createAction('[Split Window Drawing Broadcast] Cancel Link Annotation');

export const broadcastToggleTakeoffOnDrawingCompare = createAction(
  '[Split Window Drawing Broadcast] Toggle Takeoff on Drawing Compare',
  (payload: { toggleTakeoff: boolean }) => ({ payload })
);

export const broadcastTakeoffSuccess = createAction(
  '[Split Window Drawing Broadcast] Takeoff Success',
  props<{ description: string }>()
);

export const broadcastTakeoffThroughSagaSuccess = createAction(
  '[Split Window Drawing Broadcast] Takeoff Through Saga Success',
  props<{ itemDescription: string }>()
);

export const broadcastTakeoffThroughSagaWithAutomaticFittingsSuccess = createAction(
  '[Split Window Drawing Broadcast] Takeoff Through Saga With Automatic Fittings Success',
  props<{ itemDescription: string; numberOfFittings: number }>()
);

export const broadcastTakeoffFailure = createAction('[Split Window Drawing Broadcast] Takeoff Commit Failure');

export const broadcastSaveAnnotationGroupsSuccess = createAction(
  '[Split Window Drawing Broadcast] Save Annotation Groups Success',
  props<{ annotationGroups: AnnotationGroupSaveObject[] }>()
);

export const broadcastSetIsWindowDrawingDisabled = createAction(
  '[Split Window Drawing Broadcast] Set Is Window Drawing Disabled',
  props<{ isWindowDrawingDisabled: boolean }>()
);

export const broadcastSetIsWindowDrawingLoaded = createAction(
  '[Split Window Drawing Broadcast] Set Is Window Drawing Loaded',
  props<{ isWindowDrawingLoaded: boolean }>()
);

export const broadcastTakeoffCreated = createAction(
  '[Split Window Drawing Broadcast] Takeoff Created',
  props<{ annotationGroups: AnnotationGroup[] }>()
);

export const broadcastUnlinkLineItemAnnotationSuccess = createAction(
  '[Split Window Drawing Broadcast] Unlink Line Item Annotation Success',
  props<{ estimateLineItemId: string }>()
);

export const broadcastLinkLineItemAnnotationSuccess = createAction(
  '[Split Window Drawing Broadcast] Link Line Item Annotation Success',
  props<{ estimateLineItemId: string; measurementId: string; itemDescription: string }>()
);

export const broadcastDeleteTakeoffSuccess = createAction(
  '[Split Window Drawing Broadcast] Delete Takeoff Success',
  props<{ annotationGroupIdList: string[] }>()
);

export const broadcastDeleteAnnotationGroupsByItemIdsFromTypicalSuccess = createAction(
  '[Split Window Drawing Broadcast] Delete Annotation Groups By Item Ids From Typical Success',
  (deletedLineItemIdsWithLinkedAnnotations: string[]) => ({ deletedLineItemIdsWithLinkedAnnotations })
);

export const broadcastUpdateTakeoffByScaleChange = createAction(
  '[Split Window Drawing Broadcast] Update Takeoff By Scale Change',
  props<{ estimateId: string; scale: Scale; drawingId: string; scaleMultiplier: number }>()
);

export const broadcastUpdateTakeoffByScaleChangeSuccess = createAction(
  '[Split Window Drawing Broadcast] Update Takeoff By Scale Change Success',
  props<{ drawingId: string; newScale: Scale }>()
);

export const broadcastUpdateTakeoffByScaleChangeFailed = createAction(
  '[Split Window Drawing Broadcast] Update Takeoff By Scale Change Failed',
  props<{ drawingId: string }>()
);

export const broadcastEndRunThroughCanvasManager = createAction(
  '[Split Window Drawing Broadcast] End Run Through Canvas Manager'
);

export const broadcastEditTypicalSuccess = createAction(
  '[Split Window Drawing Broadcast] Edit Typical Success',
  props<{ annotationGroupIdList: string[] }>()
);

export const SplitWindowBroadcastActions = {
  broadcastCombineWindowDrawing,
  broadcastLinkAnnotation,
  broadcastLinkLineItemAnnotation,
  broadcastLinkLineItemAnnotationFailed,
  broadcastUnlinkAnnotationFailed,
  broadcastSetActiveTakeoff,
  broadcastChangeMeasureType,
  broadcastStartDeleteTakeoff,
  broadcastDeleteTakeoffFailed,
  broadcastFinishTakeoffFromSplitTakeoff,
  broadcastCommitTakeoffFromSplitDrawing,
  broadcastCancelTakeoffFromSplitDrawing,
  broadcastSelectAnnotationByEstimateLineItemId,
  broadcastSetCurrentAnnotationGroup,
  broadcastCountCleared,
  broadcastLengthCleared,
  broadcastUpdateLineItemsByChangingAnnotationGroups,
  broadcastUpdateTakeoffWithSaga,
  broadcastDeleteLineItemsByAnnotationsSuccess,
  broadcastUpdateLineItemsByChangingAnnotationGroupsFailure,
  broadcastCancelLinkAnnotation,
  broadcastToggleTakeoffOnDrawingCompare,
  broadcastTakeoffSuccess,
  broadcastTakeoffThroughSagaSuccess,
  broadcastTakeoffThroughSagaWithAutomaticFittingsSuccess,
  broadcastTakeoffFailure,
  broadcastSaveAnnotationGroupsSuccess,
  broadcastSetIsWindowDrawingDisabled,
  broadcastSetIsWindowDrawingLoaded,
  broadcastTakeoffCreated,
  broadcastUnlinkLineItemAnnotationSuccess,
  broadcastLinkLineItemAnnotationSuccess,
  broadcastDeleteTakeoffSuccess,
  broadcastDeleteAnnotationGroupsByItemIdsFromTypicalSuccess,
  broadcastUpdateTakeoffByScaleChange,
  broadcastUpdateAnnotationGroupsSuccess,
  broadcastUpdateTakeoffSuccess,
  broadcastUpdateTakeoffByScaleChangeSuccess,
  broadcastUpdateTakeoffByScaleChangeFailed,
  broadcastEndRunThroughCanvasManager,
  broadcastEditTypicalSuccess,
};
