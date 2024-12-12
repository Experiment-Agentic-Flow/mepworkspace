export type CanvasCallback = {
  name: CANVAS_CALLBACK_NAME;
  type: CANVAS_CALLBACK_TYPE;
  action?: 'deleteLinkedViews' | 'saveGroups';
  data?: any;
};

export enum CANVAS_CALLBACK_NAME {
  addersOrElevationsModeCallback = 'addersOrElevationsModeCallback',
  cancelDrawingCompareCallBack = 'cancelDrawingCompareCallBack',
  deleteAnnotationCallBack = 'deleteAnnotationCallBack',
  deletePreventedCallBack = 'deletePreventedCallBack',
  displayTooltipCallBack = 'displayTooltipCallBack',
  changeDrawingCallBack = 'changeDrawingCallBack',
  endRunCallBack = 'endRunCallBack',
  linkedViewPointPlaced = 'linkedViewPointPlaced',
  nextOnDrawingCompareCallBack = 'nextOnDrawingCompareCallBack',
  patternSearchAreaCallBack = 'patternSearchAreaCallBack',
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
