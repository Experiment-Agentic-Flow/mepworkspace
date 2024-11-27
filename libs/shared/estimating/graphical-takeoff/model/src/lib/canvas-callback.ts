export type CanvasCallback = {
  name: CANVAS_CALLBACK_NAME;
  type: CANVAS_CALLBACK_TYPE;
  action?: 'deleteLinkedViews' | 'saveGroups';
  data?: any;
};

export enum CANVAS_CALLBACK_NAME {
  addersOrElevationsModeCallback = 'addersOrElevationsModeCallback',
  calibrateWorkspaceCallback = 'calibrateWorkspaceCallback',
  cancelDrawingCompareCallBack = 'cancelDrawingCompareCallBack',
  createWorkspaceCallback = 'createWorkspaceCallback',
  deleteAnnotationCallBack = 'deleteAnnotationCallBack',
  deletePreventedCallBack = 'deletePreventedCallBack',
  displayTooltipCallBack = 'displayTooltipCallBack',
  changeDrawingCallBack = 'changeDrawingCallBack',
  endRunCallBack = 'endRunCallBack',
  getCurrentRunCallBack = 'getCurrentRunCallBack',
  linkedViewPointPlaced = 'linkedViewPointPlaced',
  nextOnDrawingCompareCallBack = 'nextOnDrawingCompareCallBack',
  patternSearchAreaCallBack = 'patternSearchAreaCallBack',
  presentCalibratedScaleCallBack = 'presentCalibratedScaleCallBack',
  resetViewportCallback = 'resetViewportCallback',
  saveLinkedAnnotationGroupsCallBack = 'saveLinkedAnnotationGroupsCallBack',
  saveAnnotationsCallBack = 'saveAnnotationsCallBack',
  toggleAutoCountResultsCallback = 'toggleAutoCountResultsCallback',
  toggleDebugToolsCallback = 'toggleDebugToolsCallback',
}

export enum CANVAS_CALLBACK_TYPE {
  data = 'data',
  input = 'input',
  notify = 'notify',
  other = 'other',
}
