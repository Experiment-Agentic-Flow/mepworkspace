export type CanvasCallback = {
  name: CANVAS_CALLBACK_NAME;
  type: CANVAS_CALLBACK_TYPE;
  action?: 'deleteLinkedViews' | 'saveGroups';
  data?: any;
};

export enum CANVAS_CALLBACK_NAME {
  deleteAnnotationCallBack = 'deleteAnnotationCallBack',
  deletePreventedCallBack = 'deletePreventedCallBack',
  toggleDebugToolsCallback = 'toggleDebugToolsCallback',
}

export enum CANVAS_CALLBACK_TYPE {
  input = 'input',
  notify = 'notify',
  other = 'other',
}
