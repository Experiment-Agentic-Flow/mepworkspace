import { AnnotationGroup, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  CanvasTool,
  MultiPageRunInfo,
  scaleCalibrationToolName,
  SelectionRectangle,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Action, createReducer, on } from '@ngrx/store';
import { SharedGraphicalTakeoffActions } from './shared-graphical-takeoff.actions';

export const SHARED_GRAPHICAL_TAKEOFF_FEATURE_KEY = 'sharedGraphicalTakeoff';

export interface SharedGraphicalTakeoffState {
  isMigratingCompanyStylesInProgress: boolean;
  showAddImageNoProjectPopup: boolean;
  canvasTool: CanvasTool;
  verticalLengthEnabled: boolean;
  loadedDrawing: Drawing;
  dpi: number;
  takeoffEditingEnabled: boolean;
  isInitializedCanvasManager: boolean;
  isCanvasViewportSet: boolean;
  pointText: 'always' | 'whenSelected' | 'never';
  segmentLength: 'always' | 'whenSelected' | 'never';
  verticalLength: 'always' | 'whenSelected' | 'never';
  loadedAnnotationGroups: AnnotationGroup[];
  areAnnotationsHidden: boolean;
  takeoffInProgress: TakeoffInProgress;
  multiPageRunInfo: MultiPageRunInfo;
  mergeMode: boolean;
  splitMode: boolean;
  selectionRectangles: SelectionRectangle[];
}

export interface SharedGraphicalTakeoffPartialState {
  readonly [SHARED_GRAPHICAL_TAKEOFF_FEATURE_KEY]: SharedGraphicalTakeoffState;
}

export const initialSharedGraphicalTakeoffState: SharedGraphicalTakeoffState = {
  isMigratingCompanyStylesInProgress: false,
  showAddImageNoProjectPopup: false,
  canvasTool: undefined,
  verticalLengthEnabled: false,
  loadedDrawing: null,
  dpi: 96,
  takeoffEditingEnabled: true,
  isInitializedCanvasManager: false,
  isCanvasViewportSet: false,
  pointText: 'always',
  segmentLength: 'whenSelected',
  verticalLength: 'always',
  loadedAnnotationGroups: [],
  areAnnotationsHidden: false,
  takeoffInProgress: null,
  multiPageRunInfo: null,
  mergeMode: false,
  splitMode: false,
  selectionRectangles: [],
};

const reducer = createReducer(
  initialSharedGraphicalTakeoffState,
  on(SharedGraphicalTakeoffActions.setCanvasTool, (state, action) => {
    return { ...state, canvasTool: action.canvasTool, mergeMode: false, splitMode: false };
  }),
  on(SharedGraphicalTakeoffActions.resetCanvasTool, (state) => {
    return { ...state, canvasTool: undefined, verticalLengthEnabled: false };
  }),
  on(SharedGraphicalTakeoffActions.toggleAddersAndElevations, (state) => {
    const isIsometric = state.loadedDrawing?.scale.scaleType === ScaleType.NoScale;
    if (state.canvasTool?.name !== AnnotationGroupType.lengthTakeoff || isIsometric) {
      return state;
    }

    return { ...state, verticalLengthEnabled: !state.verticalLengthEnabled };
  }),
  on(SharedGraphicalTakeoffActions.migrateCompanyStyles, (state) => {
    return { ...state, isMigratingCompanyStylesInProgress: true };
  }),
  on(SharedGraphicalTakeoffActions.migrateCompanyStylesSuccess, (state) => {
    return { ...state, isMigratingCompanyStylesInProgress: false };
  }),
  on(SharedGraphicalTakeoffActions.migrateCompanyStylesFailure, (state) => {
    return { ...state, isMigratingCompanyStylesInProgress: false };
  }),
  on(SharedGraphicalTakeoffActions.toggleAddImageNoProjectPopup, (state, action) => {
    return { ...state, showAddImageNoProjectPopup: action.showAddImageNoProjectPopup };
  }),
  on(SharedGraphicalTakeoffActions.setLoadedDrawing, (state, action) => {
    return { ...state, loadedDrawing: action.drawing, mergeMode: false, splitMode: false };
  }),
  on(SharedGraphicalTakeoffActions.setDpi, (state, action) => {
    return { ...state, dpi: action.dpi };
  }),
  on(SharedGraphicalTakeoffActions.enableTakeoffEditing, (state) => {
    return { ...state, takeoffEditingEnabled: true };
  }),
  on(SharedGraphicalTakeoffActions.disableTakeoffEditing, (state) => {
    return { ...state, takeoffEditingEnabled: false };
  }),
  on(SharedGraphicalTakeoffActions.toggleIsInitializedCanvasManager, (state, action) => {
    return action.initialize
      ? { ...state, isInitializedCanvasManager: true }
      : {
          ...state,
          isInitializedCanvasManager: false,
          loadedAnnotations: [],
        };
  }),
  on(SharedGraphicalTakeoffActions.toggleIsCanvasViewportSet, (state, action) => {
    return { ...state, isCanvasViewportSet: action.isSet };
  }),
  on(SharedGraphicalTakeoffActions.saveSelectionRectangle, (state, action) => {
    const filteredRectangles = state.selectionRectangles.filter((rect) => rect.id !== action.rectangleToSave.id);

    return {
      ...state,
      selectionRectangles: [...filteredRectangles, { ...action.rectangleToSave }],
    };
  }),
  on(SharedGraphicalTakeoffActions.cancelSelectionRectangle, (state, action) => {
    const filteredRectangles = state.selectionRectangles.filter((rect) => rect.id !== action.rectangleId);
    return {
      ...state,
      selectionRectangles: [...filteredRectangles],
    };
  }),
  on(SharedGraphicalTakeoffActions.cancelAllSelectionRectangles, (state) => {
    return {
      ...state,
      selectionRectangles: [],
    };
  }),
  on(SharedGraphicalTakeoffActions.updateSelectionRectangleStatus, (state, action) => {
    return {
      ...state,
      selectionRectangles: state.selectionRectangles.map((rect) =>
        rect.id === action.rectangleId
          ? { ...rect, status: action.status, text: action.text, itemId: action.itemId }
          : rect
      ),
    };
  }),
  on(SharedGraphicalTakeoffActions.setPendingCalibrationScale, (state, action) => {
    if (!state.canvasTool || state.canvasTool.name !== scaleCalibrationToolName) {
      return state;
    }

    const canvasTool = {
      ...state.canvasTool,
      pendingCalibration: { ...state.canvasTool.pendingCalibration, scale: action.pendingCalibrationScale },
    };
    return { ...state, canvasTool };
  }),
  on(SharedGraphicalTakeoffActions.setPointText, (state, action) => {
    return { ...state, pointText: action.showPointText };
  }),
  on(SharedGraphicalTakeoffActions.setSegmentLength, (state, action) => {
    return { ...state, segmentLength: action.showSegmentLengths };
  }),
  on(SharedGraphicalTakeoffActions.setVerticalLength, (state, action) => {
    return { ...state, verticalLength: action.showVerticalLengths };
  }),
  on(SharedGraphicalTakeoffActions.annotationGroupsLoaded, (state, action) => {
    return { ...state, loadedAnnotationGroups: action.annotationGroups };
  }),
  on(SharedGraphicalTakeoffActions.toggleAnnotations, (state) => {
    return { ...state, areAnnotationsHidden: !state.areAnnotationsHidden };
  }),
  on(SharedGraphicalTakeoffActions.setTakeoffInProgress, (state, action) => {
    return { ...state, takeoffInProgress: action.takeoffInProgress };
  }),
  on(SharedGraphicalTakeoffActions.clearTakeoffInProgress, (state, action) => {
    return { ...state, takeoffInProgress: null };
  }),
  on(SharedGraphicalTakeoffActions.setMultiPageRunInfo, (state, action) => {
    return { ...state, multiPageRunInfo: action.multiPageRunInfo };
  }),
  on(SharedGraphicalTakeoffActions.clearMultiPageRunInfo, (state, action) => {
    return { ...state, multiPageRunInfo: null };
  }),
  on(SharedGraphicalTakeoffActions.setMergeMode, (state, action) => {
    return { ...state, mergeMode: action.isMerged };
  }),
  on(SharedGraphicalTakeoffActions.setSplitMode, (state, action) => {
    return { ...state, splitMode: action.isSplit };
  })
);

export function sharedGraphicalTakeoffReducer(state: SharedGraphicalTakeoffState | undefined, action: Action) {
  return reducer(state, action);
}
