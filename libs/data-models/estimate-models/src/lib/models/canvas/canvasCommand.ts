export interface CanvasCommandRequest {
  command: string;
  commandArgs: any;
  message: string;
}

export interface CanvasCallback {
  name: CANVAS_CALLBACK;
  type: CANVAS_CALLBACK_TYPE;
  data: any;
}

export enum CANVAS_INPUT {
  edit = 'edit',
  search = 'search',
  notSelectable = 'notSelectable',
}

export enum CANVAS_CALLBACK {
  closeContextMenuCallBack = 'closeContextMenuCallBack',
  toolChangedCallBack = 'toolChangedCallBack',
  objectsSelectedCallBack = 'objectsSelectedCallBack',
  selectionClearedCallBack = 'selectionClearedCallBack',
  continueRunCallBack = 'continueRunCallBack',
  displayTooltipCallBack = 'displayTooltipCallBack',
  runContinuedSuccessfullyCallBack = 'runContinuedSuccessfullyCallBack',
  linkedViewPointPlaced = 'linkedViewPointPlaced',
  notifyActionPreventedCallBack = 'notifyActionPreventedCallBack',
  saveAnnotationsCallBack = 'saveAnnotationsCallBack',
  cancelRunCallBack = 'cancelRunCallBack',
  endRunCallBack = 'endRunCallBack',
  presentCalibratedScaleCallBack = 'presentCalibratedScaleCallBack',
  calibrationCompleteCallBack = 'calibrationCompleteCallBack',
  startLoadScreenCallBack = 'startLoadScreenCallBack',
  completeLoadScreenCallBack = 'completeLoadScreenCallBack',
  unloadAnnotationsCallback = 'unloadAnnotationsCallback',
  annotationsLoadedCallback = 'annotationsLoadedCallback',
  drawingLoadedCallback = 'drawingLoadedCallback',
  getCurrentRunCallBack = 'getCurrentRunCallBack',
  /** Expected data: {svg: string} */
  svgExportedCallback = 'svgExportedCallback',
  deleteAnnotationCallBack = 'deleteAnnotationCallBack',
  deletePreventedCallBack = 'deletePreventedCallBack',
  createWorkspaceCallback = 'createWorkspaceCallback',
  calibrateWorkspaceCallback = 'calibrateWorkspaceCallback',
  copyAnnotationsCallback = 'copyAnnotationsCallback',
  pasteAnnotationsCallback = 'pasteAnnotationsCallback',
  foregroundCanvasCallback = 'foregroundCanvasCallback',
  toggleAutoCountResultsCallback = 'toggleAutoCountResultsCallback',
  addersOrElevationsModeCallback = 'addersOrElevationsModeCallback',
  patternSearchAreaCallBack = 'patternSearchAreaCallBack',
  activateMergeModeCallback = 'activateMergeModeCallback',
  activateSplitModeCallback = 'activateSplitModeCallback',
  updateAnnotationReviewCallback = 'updateAnnotationReviewCallback',
  updateCountCallback = 'updateCountCallback',
  toggleDebugToolsCallback = 'toggleDebugToolsCallback',
  saveAnnotationGroupsCallBack = 'saveAnnotationGroupsCallBack',
  drawingsLoadedForCompareCallBack = 'drawingsLoadedForCompareCallBack',
  filterAnnotationByTakeoffIds = 'filterAnnotationByTakeoffIds',
  cancelDrawingCompareCallBack = 'cancelDrawingCompareCallBack',
  drawingChangedCallBack = 'drawingChangedCallBack',
  sortLegendCallBack = 'sortLegendCallBack',
  saveLegendPositionCallBack = 'saveLegendPositionCallBack',
}

export enum CANVAS_CALLBACK_TYPE {
  data = 'data',
  input = 'input',
  notify = 'notify',
  keyboard = 'keyboard',
  switchCanvas = 'switchCanvas',
  other = 'other',
  legend = 'legend',
}
