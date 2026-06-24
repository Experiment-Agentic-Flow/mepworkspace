import { getDefaultScale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import {
  CMMULTIPLIER,
  scaleCalibrationToolName,
  SelectionRectangleStatus,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SHARED_GRAPHICAL_TAKEOFF_FEATURE_KEY, SharedGraphicalTakeoffState } from './shared-graphical-takeoff.reducer';

export const getSharedGraphicalTakeoffState = createFeatureSelector<SharedGraphicalTakeoffState>(
  SHARED_GRAPHICAL_TAKEOFF_FEATURE_KEY
);

export const getMigratingCompanyStylesProgress = createSelector(
  getSharedGraphicalTakeoffState,
  (state: SharedGraphicalTakeoffState) => state.isMigratingCompanyStylesInProgress
);

export const getMergeMode = createSelector(getSharedGraphicalTakeoffState, (state) => state.mergeMode);

export const getSplitMode = createSelector(getSharedGraphicalTakeoffState, (state) => state.splitMode);

export const getShowAddImageNoProjectPopup = createSelector(
  getSharedGraphicalTakeoffState,
  (state) => state.showAddImageNoProjectPopup
);

export const getCanvasTool = createSelector(getSharedGraphicalTakeoffState, (state) => state.canvasTool);

export const getVerticalLengthEnabled = createSelector(
  getSharedGraphicalTakeoffState,
  (state) => state.verticalLengthEnabled
);

export const getPendingCalibration = createSelector(getCanvasTool, (canvasTool) =>
  canvasTool?.name === scaleCalibrationToolName ? canvasTool.pendingCalibration : undefined
);

export const getLoadedDrawing = createSelector(getSharedGraphicalTakeoffState, (state) => state.loadedDrawing);
export const getSelectionRectangles = createSelector(
  getSharedGraphicalTakeoffState,
  (state) => state.selectionRectangles
);
export const getSelectionRectangleInProgress = createSelector(
  getSharedGraphicalTakeoffState,
  (state) => state.selectionRectangles.find((r) => r.status === SelectionRectangleStatus.InProgress || r.status === SelectionRectangleStatus.NoResultsFound) || null
);

export const getLoadedDrawingName = createSelector(
  getSharedGraphicalTakeoffState,
  (state) => state.loadedDrawing?.name
);

export const getLoadedDrawingScale = createSelector(getSharedGraphicalTakeoffState, (state) => {
  const drawingScale = state.loadedDrawing?.scale;

  if (!drawingScale) {
    return getDefaultScale('noScaleText');
  }

  return drawingScale;
});

export const getDpi = createSelector(getSharedGraphicalTakeoffState, (state) => state.dpi);

export const getLoadedDrawingScaleMultiplier = createSelector(getLoadedDrawingScale, getDpi, (scale, dpi) => {
  if (scale && scale.scaleType !== ScaleType.NoScale) {
    const lengthInInches = scale.drawingLength / scale.screenLength / dpi;

    if (scale.screenUoM.isMetric) {
      return parseFloat((lengthInInches * CMMULTIPLIER).toString());
    } else {
      return parseFloat(lengthInInches.toString());
    }
  }
  return 1; //default scale multiplier
});

export const getTakeoffEditingEnabled = createSelector(
  getSharedGraphicalTakeoffState,
  (state: SharedGraphicalTakeoffState) => state.takeoffEditingEnabled
);

export const getIsInitializedCanvasManager = createSelector(
  getSharedGraphicalTakeoffState,
  (state: SharedGraphicalTakeoffState) => state.isInitializedCanvasManager
);

export const getIsCanvasViewportSet = createSelector(
  getSharedGraphicalTakeoffState,
  (state: SharedGraphicalTakeoffState) => state.isCanvasViewportSet
);

export const getPointText = createSelector(
  getSharedGraphicalTakeoffState,
  (state: SharedGraphicalTakeoffState) => state.pointText
);

export const getSegmentLength = createSelector(
  getSharedGraphicalTakeoffState,
  (state: SharedGraphicalTakeoffState) => state.segmentLength
);

export const getVerticalLength = createSelector(
  getSharedGraphicalTakeoffState,
  (state: SharedGraphicalTakeoffState) => state.verticalLength
);

export const getLoadedAnnotationGroups = createSelector(
  getSharedGraphicalTakeoffState,
  (state: SharedGraphicalTakeoffState) => state.loadedAnnotationGroups
);

export const getAreAnnotationsHidden = createSelector(
  getSharedGraphicalTakeoffState,
  (state: SharedGraphicalTakeoffState) => state.areAnnotationsHidden
);

export const getTakeoffInProgress = createSelector(
  getSharedGraphicalTakeoffState,
  (state: SharedGraphicalTakeoffState) => state.takeoffInProgress
);

export const getMultiPageRunInfo = createSelector(
  getSharedGraphicalTakeoffState,
  (state: SharedGraphicalTakeoffState) => state.multiPageRunInfo
);

export const getIsMultiPageRunInProgress = createSelector(getMultiPageRunInfo, (multiPageRunInfo) =>
  Boolean(multiPageRunInfo?.groupId)
);
