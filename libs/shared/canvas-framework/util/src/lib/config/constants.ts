import { CIRCLE_STYLES } from '@hcworkspace/data-models/estimate-models';

export enum MODES {
  crosshair = 'crosshair',
  pan = 'pan',
  select = 'select',
}

export enum TOOLS {
  autoCount = 'Auto Count',
}

export enum CURSORS {
  default = 'default',
  pan = 'grab',
  panning = 'grabbing',
  hover = 'move',
  activeTool = 'crosshair',
}

export enum REVIEW_COLOR {
  yellow = 'rgba(255,255,0,0.4)',
  green = 'rgba(0,255,0,0.4)',
  red = 'rgba(255,0,0,0.4)',
}

/** @see https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/button */
export enum MOUSE_EVENT_BUTTONS {
  /** Main button pressed, usually the left button or the un-initialized state */
  left = 0,
  /** Auxiliary button pressed, usually the wheel button or the middle button (if present) */
  middle = 1,
  /** Secondary button pressed, usually the right button */
  right = 2,
  /** MaFourth button, typically the Browser Back button */
  fourth = 3,
  /** Fifth button, typically the Browser Forward button */
  fifth = 4,
}

/** @see https://pretagteam.com/question/fabricjs-right-mouse-click */
export enum FABRIC_MOUSE_EVENT_BUTTONS {
  /** left button */
  left = 1,
  /** middle button */
  middle = 2,
  /** right button */
  right = 3,
}

export default class Constants {
  static KEY_CODES = {
    E: 69,
    I: 73,
    Enter: 13,
    Backspace: 8,
    Delete: 46,
    Escape: 27,
    spacebar: 32,
    C: 67,
    V: 86,
  };

  static CALLBACK = {
    saveAnnotationsCallBack: 'saveAnnotationsCallBack',
    notifyActionPreventedCallBack: 'notifyActionPreventedCallBack',
    startLoadScreenCallBack: 'startLoadScreenCallBack',
    completeLoadScreenCallBack: 'completeLoadScreenCallBack',
    annotationsLoadedCallback: 'annotationsLoadedCallback',
    drawingLoadedCallback: 'drawingLoadedCallback',
    unloadAnnotationsCallback: 'unloadAnnotationsCallback',
    objectsSelectedCallBack: 'objectsSelectedCallBack',
    deleteAnnotationCallBack: 'deleteAnnotationCallBack',
    deletePreventedCallBack: 'deletePreventedCallBack',
    toolChangedCallBack: 'toolChangedCallBack',
    closeContextMenuCallBack: 'closeContextMenuCallBack',
    selectionClearedCallBack: 'selectionClearedCallBack',
    displayTooltipCallBack: 'displayTooltipCallBack',
    patternSearchAreaCallBack: 'patternSearchAreaCallBack',
    AutoCountAreaCallBack: 'AutoCountAreaCallBack',
    calibrationCompleteCallBack: 'calibrationCompleteCallBack',
    presentCalibratedScaleCallBack: 'presentCalibratedScaleCallBack',
    getCurrentRunCallBack: 'getCurrentRunCallBack',
    continueRunCallBack: 'continueRunCallBack',
    cancelRunCallBack: 'cancelRunCallBack',
    endRunCallBack: 'endRunCallBack',
    displayVerticalInputCallback: 'displayVerticalInputCallback',
    linkedViewPointPlaced: 'linkedViewInitialPointPlaced',
    updateAnnotationReviewCallback: 'updateAnnotationReviewCallback',
    svgExportedCallback: 'svgExportedCallback',
    annotationsExtracted: 'annotationsExtracted',
    createWorkspaceCallback: 'createWorkspaceCallback',
    calibrateWorkspaceCallback: 'calibrateWorkspaceCallback',
    copyAnnotationsCallback: 'copyAnnotationsCallback',
    pasteAnnotationsCallback: 'pasteAnnotationsCallback',
    toggleAutoCountResultsCallback: 'toggleAutoCountResultsCallback',
    addersOrElevationsModeCallback: 'addersOrElevationsModeCallback',
    activateMergeModeCallback: 'activateMergeModeCallback',
    activateSplitModeCallback: 'activateSplitModeCallback',
    runContinuedSuccessfullyCallBack: 'runContinuedSuccessfullyCallBack',
    updateCountCallback: 'updateCountCallback',
    toggleDebugToolsCallback: 'toggleDebugToolsCallback',
    drawingsLoadedForCompareCallBack: 'drawingsLoadedForCompareCallBack',
    filterAnnotationByTakeoffIds: 'filterAnnotationByTakeoffIds',
    cancelDrawingCompareCallBack: 'cancelDrawingCompareCallBack',
    drawingChangedCallBack: 'drawingChangedCallBack',
    sortLegendCallBack: 'sortLegendCallBack',
    saveLegendPositionCallBack: 'saveLegendPositionCallBack'
  };

  static EVENTS = {
    startRun: 'custom:startRun',
    endRun: 'custom:endRun',
    cancelRun: 'custom:cancelRun',
    undoInRun: 'custom:undoInRun',
    setElevation: 'custom:setElevation',
    calculateCalibration: 'custom:calculateCalibration',
    cleanupCalibration: 'custom:cleanupCalibration',
    newObjectAdded: 'custom:newObjectAdded',
    endCurrentPageRun: 'custom:endCurrentPageRun',
  };

  static CIRCLE_STYLES = CIRCLE_STYLES;
}
