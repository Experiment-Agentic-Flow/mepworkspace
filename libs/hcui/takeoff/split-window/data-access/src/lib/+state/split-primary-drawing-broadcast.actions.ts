import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { TakeoffMode } from '@hcworkspace/hcui/takeoff/core/model';
import {
  AnnotationGroup,
  AnnotationGroupSaveObject,
  AnnotationGroupType,
} from '@hcworkspace/shared/estimating/annotations/model';
import { createAction, props } from '@ngrx/store';

export const broadcastCombinePrimaryDrawing = createAction('[Split Primary Drawing Broadcast] Combine Primary Drawing');

export const broadcastLinkAnnotation = createAction(
  '[Split Primary Drawing Broadcast] Link Annotation',
  (payload: { selectedLineItemId: string; itemDescription: string; lineItemType: AnnotationGroupType }) => ({ payload })
);

export const broadcastLinkLineItemAnnotation = createAction(
  '[Split Primary Drawing Broadcast] Link LineItem Annotation',
  (payload: {
    linkItem: {
      annotationGroupId: string;
      count: number;
      estimateId: string;
      estimateLineItemId: string;
      length: number;
      itemDescription: string;
      annotationSourceName: string;
    };
  }) => ({ payload })
);

export const broadcastLinkLineItemAnnotationFailed = createAction(
  '[Split Primary Drawing Broadcast] Link LineItem Annotation Failed'
);

export const broadcastUnlinkAnnotationFailed = createAction(
  '[Split Primary Drawing Broadcast] Unlink Annotation Failed'
);

export const broadcastUpdateScale = createAction(
  '[Split Primary Drawing Broadcast] Update Scale',
  (payload: { drawingId: string; scaleMultiplier: number }) => ({ payload })
);

export const broadcastSetActiveTakeoff = createAction(
  '[Split Primary Drawing Broadcast] Set Active Takeoff',
  (payload: {
    estimateLineItemId: string;
    measureType: ItemMeasureType;
    itemDescription: string;
    isAssembly: boolean;
    mode: TakeoffMode;
  }) => ({ payload })
);

export const broadcastChangeMeasureType = createAction(
  '[Split Primary Drawing Broadcast] Change Measure Type',
  (payload: { measureType: ItemMeasureType }) => ({ payload })
);

export const broadcastStartDeleteTakeoff = createAction(
  '[Split Primary Drawing Broadcast] Start DeleteTakeoff',
  (payload: { estimateLineItemId: string; annotationGroupId: string; estimateId: string }) => ({ payload })
);

export const broadcastDeleteTakeoffFailed = createAction(
  '[Split Primary Drawing Broadcast] Delete Takeoff Failed',
  (payload: { annotationGroupId: string }) => ({ payload })
);

export const broadcastFinishTakeoffFromSplitTakeoff = createAction(
  '[Split Primary Drawing Broadcast] Finish Takeoff From Split Takeoff'
);

export const broadcastCommitTakeoffFromSplitDrawing = createAction(
  '[Split Primary Drawing Broadcast] Commit Takeoff From Split Drawing'
);

export const broadcastCancelTakeoffFromSplitDrawing = createAction(
  '[Split Primary Drawing Broadcast] Cancel Takeoff From Split Drawing'
);

export const broadcastSelectAnnotationByEstimateLineItemId = createAction(
  '[Split Primary Drawing Broadcast] Select Annotation By Estimate Line Item Id',
  (payload: { selectedLineItemId: string }) => ({ payload })
);

export const broadcastSetCurrentAnnotationGroup = createAction(
  '[Split Primary Drawing Broadcast] Set Current Annotation',
  (payload: { currentAnnotation: AnnotationGroup }) => ({ payload })
);

export const broadcastCountCleared = createAction('[Split Primary Drawing Broadcast Takeoff Measure] Count Cleared');

export const broadcastLengthCleared = createAction('[Split Primary Drawing Broadcast Takeoff Measure] Length Cleared');

export const broadcastUpdateLineItemByChangingAnnotationGroup = createAction(
  '[Split Primary Drawing Broadcast] Update Line Item By Changing Annotation Group',
  (payload: {
    itemIds: string[];
    annotationDetails: { annotationGroup: AnnotationGroup; countedCount: number; countedLength: number };
  }) => ({ payload })
);

export const broadcastUpdateLineItemByChangingAnnotationGroupSuccess = createAction(
  '[Split Primary Drawing Broadcast] Update Line Item Annotation Group Success'
);

export const broadcastUpdateLineItemByChangingAnnotationGroupFailure = createAction(
  '[Split Primary Drawing Broadcast] Update Line Item Annotation Group Failure'
);

export const broadcastCancelLinkAnnotation = createAction('[Split Primary Drawing Broadcast] Cancel Link Annotation');

export const broadcastToggleTakeoffOnDrawingCompare = createAction(
  '[Split Primary Drawing Broadcast] Toggle Takeoff on Drawing Compare',
  (payload: { toggleTakeoff: boolean }) => ({ payload })
);

export const broadcastTakeoffSuccess = createAction(
  '[Split Primary Drawing Broadcast] Takeoff Success',
  props<{ description: string }>()
);

export const broadcastTakeoffThroughSagaSuccess = createAction(
  '[Split Primary Drawing Broadcast] Takeoff Through Saga Success',
  props<{ itemDescription: string }>()
);

export const broadcastTakeoffThroughSagaWithAutomaticFittingsSuccess = createAction(
  '[Split Primary Drawing Broadcast] Takeoff Through Saga With Automatic Fittings Success',
  props<{ itemDescription: string; numberOfFittings: number }>()
);

export const broadcastTakeoffFailure = createAction('[Split Primary Drawing Broadcast] Takeoff Commit Failure');

export const broadcastSaveAnnotationGroups = createAction(
  '[Split Primary Drawing Broadcast] Save Annotation Groups',
  (payload: AnnotationGroupSaveObject[]) => ({ payload })
);

export const broadcastSetIsPrimaryDrawingDisabled = createAction(
  '[Split Primary Drawing Broadcast] Set Is Primary Drawing Disabled',
  (payload: { isPrimaryDrawingDisabled: boolean }) => ({ payload })
);

export const broadcastSetIsPrimaryDrawingLoaded = createAction(
  '[Split Primary Drawing Broadcast] Set Is Primary Drawing Loaded',
  props<{ isPrimaryDrawingLoaded: boolean }>()
);
