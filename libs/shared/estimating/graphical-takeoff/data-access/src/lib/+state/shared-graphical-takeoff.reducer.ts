import { AnnotationGroupType, UngroupedAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  CanvasTool,
  MODES,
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
  canvasMode: MODES;
  canvasTool: CanvasTool;
  verticalLengthEnabled: boolean;
  loadedDrawing: Drawing;
  dpi: number;
  takeoffEditingEnabled: boolean;
  isInitializedCanvasManager: boolean;
  isCanvasViewportSet: boolean;
  pointText: boolean;
  loadedAnnotations: UngroupedAnnotation[];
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
  canvasMode: MODES.select,
  canvasTool: undefined,
  verticalLengthEnabled: false,
  loadedDrawing: null,
  dpi: 96,
  takeoffEditingEnabled: true,
  isInitializedCanvasManager: false,
  isCanvasViewportSet: false,
  pointText: false,
  loadedAnnotations: [],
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
  on(SharedGraphicalTakeoffActions.changeCanvasMode, (state, action) => {
    return { ...state, canvasMode: action.mode };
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
    const filteredRectangles = state.selectionRectangles.filter(rect => rect.id !== action.rectangleToSave.id);
    
    return {
      ...state, 
      selectionRectangles: [...filteredRectangles, {...action.rectangleToSave}],
    };
  }),
  on(SharedGraphicalTakeoffActions.cancelSelectionRectangle, (state, action) => {
    const filteredRectangles = state.selectionRectangles.filter(rect => rect.id !== action.rectangleId);
    return { 
      ...state, 
      selectionRectangles: [...filteredRectangles], 
    };
  }),
   on(SharedGraphicalTakeoffActions.cancelAllSelectionRectangles, (state) => {   
    return {
      ...state, 
      selectionRectangles: [],
      selectionRectangleInProgress: null
    };
  }),
  on(SharedGraphicalTakeoffActions.updateSelectionRectangleStatus, (state, action) => {
    const selectedRectangles = state.selectionRectangles.map(rect => {
      if (rect.id === action.rectangleId) {
        return { 
          ...rect, 
          status: action.status,
          text: action.text 
        };
      }
      return rect;
    });

    return { 
      ...state, 
      selectionRectangles: [...selectedRectangles] 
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
    return { ...state, pointText: action.isActive };
  }),
  on(SharedGraphicalTakeoffActions.annotationsLoaded, (state, action) => {
    return { ...state, loadedAnnotations: action.annotations };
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
