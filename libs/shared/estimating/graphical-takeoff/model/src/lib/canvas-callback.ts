export type CanvasCallback = {
  name: CANVAS_CALLBACK_NAME;
  type: CANVAS_CALLBACK_TYPE;
  action?: 'save' | 'saveGroups';
  data?: any;
};

export enum CANVAS_CALLBACK_NAME {
  activateMergeModeCallback = 'activateMergeModeCallback',
  activateSplitModeCallback = 'activateSplitModeCallback',
  addersOrElevationsModeCallback = 'addersOrElevationsModeCallback',
  annotationsExtracted = 'annotationsExtracted',
  AutoCountAreaCallBack = 'AutoCountAreaCallBack',
  calibrateWorkspaceCallback = 'calibrateWorkspaceCallback',
  calibrationCompleteCallBack = 'calibrationCompleteCallBack',
  cancelDrawingCompareCallBack = 'cancelDrawingCompareCallBack',
  cancelRunCallBack = 'cancelRunCallBack',
  closeContextMenuCallBack = 'closeContextMenuCallBack',
  completeLoadScreenCallBack = 'completeLoadScreenCallBack',
  continueRunCallBack = 'continueRunCallBack',
  copyAnnotationsCallback = 'copyAnnotationsCallback',
  createWorkspaceCallback = 'createWorkspaceCallback',
  deleteAnnotationCallBack = 'deleteAnnotationCallBack',
  deletePreventedCallBack = 'deletePreventedCallBack',
  displayTooltipCallBack = 'displayTooltipCallBack',
  displayVerticalInputCallback = 'displayVerticalInputCallback',
  changeDrawingCallBack = 'changeDrawingCallBack',
  drawingLoadedCallback = 'drawingLoadedCallback',
  drawingsLoadedForCompareCallBack = 'drawingsLoadedForCompareCallBack',
  endRunCallBack = 'endRunCallBack',
  filterAnnotationByTakeoffIds = 'filterAnnotationByTakeoffIds',
  foregroundCanvasCallback = 'foregroundCanvasCallback',
  getCurrentRunCallBack = 'getCurrentRunCallBack',
  linkedViewPointPlaced = 'linkedViewPointPlaced',
  nextOnDrawingCompareCallBack = 'nextOnDrawingCompareCallBack',
  notifyActionPreventedCallBack = 'notifyActionPreventedCallBack',
  objectsSelectedCallBack = 'objectsSelectedCallBack',
  pasteAnnotationsCallback = 'pasteAnnotationsCallback',
  patternSearchAreaCallBack = 'patternSearchAreaCallBack',
  presentCalibratedScaleCallBack = 'presentCalibratedScaleCallBack',
  runContinuedSuccessfullyCallBack = 'runContinuedSuccessfullyCallBack',
  saveAnnotationGroupsCallBack = 'saveAnnotationGroupsCallBack',
  saveAnnotationsCallBack = 'saveAnnotationsCallBack',
  saveLegendPositionCallBack = 'saveLegendPositionCallBack',
  selectionClearedCallBack = 'selectionClearedCallBack',
  sortLegendCallBack = 'sortLegendCallBack',
  startLoadScreenCallBack = 'startLoadScreenCallBack',
  /** Expected data: {svg: string} */
  svgExportedCallback = 'svgExportedCallback',
  toggleAutoCountResultsCallback = 'toggleAutoCountResultsCallback',
  toggleAutomateTakeoffPanelCallback = 'toggleAutomateTakeoffPanelCallback',
  toggleDebugToolsCallback = 'toggleDebugToolsCallback',
  toolChangedCallBack = 'toolChangedCallBack',
  updateAnnotationReviewCallback = 'updateAnnotationReviewCallback',
  updateCountCallback = 'updateCountCallback',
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
