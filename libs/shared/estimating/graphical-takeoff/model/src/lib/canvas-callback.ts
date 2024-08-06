export type CanvasCallback = {
  name: CANVAS_CALLBACK_NAME;
  type: CANVAS_CALLBACK_TYPE;
  action?: 'deleteLinkedViews' | 'saveGroups';
  data?: any;
};

export enum CANVAS_CALLBACK_NAME {
  activateMergeModeCallback = 'activateMergeModeCallback',
  activateSplitModeCallback = 'activateSplitModeCallback',
  addersOrElevationsModeCallback = 'addersOrElevationsModeCallback',
  calibrateWorkspaceCallback = 'calibrateWorkspaceCallback',
  calibrationCompleteCallBack = 'calibrationCompleteCallBack',
  cancelDrawingCompareCallBack = 'cancelDrawingCompareCallBack',
  cancelRunCallBack = 'cancelRunCallBack',
  continueRunCallBack = 'continueRunCallBack',
  copyAnnotationsCallback = 'copyAnnotationsCallback',
  createWorkspaceCallback = 'createWorkspaceCallback',
  deleteAnnotationCallBack = 'deleteAnnotationCallBack',
  deletePreventedCallBack = 'deletePreventedCallBack',
  displayTooltipCallBack = 'displayTooltipCallBack',
  changeDrawingCallBack = 'changeDrawingCallBack',
  drawingLoadedCallback = 'drawingLoadedCallback',
  drawingsLoadedForCompareCallBack = 'drawingsLoadedForCompareCallBack',
  endRunCallBack = 'endRunCallBack',
  filterAnnotationByTakeoffIds = 'filterAnnotationByTakeoffIds',
  foregroundCanvasCallback = 'foregroundCanvasCallback',
  getCurrentRunCallBack = 'getCurrentRunCallBack',
  linkedViewPointPlaced = 'linkedViewPointPlaced',
  nextOnDrawingCompareCallBack = 'nextOnDrawingCompareCallBack',
  objectsSelectedCallBack = 'objectsSelectedCallBack',
  pasteAnnotationsCallback = 'pasteAnnotationsCallback',
  patternSearchAreaCallBack = 'patternSearchAreaCallBack',
  presentCalibratedScaleCallBack = 'presentCalibratedScaleCallBack',
  resetViewportCallback = 'resetViewportCallback',
  runContinuedSuccessfullyCallBack = 'runContinuedSuccessfullyCallBack',
  saveLinkedAnnotationGroupsCallBack = 'saveLinkedAnnotationGroupsCallBack',
  saveAnnotationsCallBack = 'saveAnnotationsCallBack',
  saveLegendPositionCallBack = 'saveLegendPositionCallBack',
  selectionClearedCallBack = 'selectionClearedCallBack',
  sortLegendCallBack = 'sortLegendCallBack',
  toggleAutoCountResultsCallback = 'toggleAutoCountResultsCallback',
  toggleDebugToolsCallback = 'toggleDebugToolsCallback',
  updateAnnotationReviewCallback = 'updateAnnotationReviewCallback',
  toggleLegend = 'toggleLegend',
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
