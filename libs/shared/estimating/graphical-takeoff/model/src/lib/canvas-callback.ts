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
  cancelDrawingCompareCallBack = 'cancelDrawingCompareCallBack',
  copyAnnotationsCallback = 'copyAnnotationsCallback',
  createWorkspaceCallback = 'createWorkspaceCallback',
  deleteAnnotationCallBack = 'deleteAnnotationCallBack',
  deletePreventedCallBack = 'deletePreventedCallBack',
  displayTooltipCallBack = 'displayTooltipCallBack',
  changeDrawingCallBack = 'changeDrawingCallBack',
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
