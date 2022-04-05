export interface CanvasCommand {
  id?: string;
  name?: string;
  type: TOOL_TYPE;
  category: TOOL_CATEGORY;
  command?: COMMAND;
  commandArgs?: any;
  tool?: any;
  takeoff?: boolean;
  executed?: boolean;
  cssIcon?: string;
  svgIcon?: string;
  enabled?: boolean;
  default?: boolean;
  active?: boolean;
  allowAnnotations?: boolean;
  hotkey?: KEY_BINDING_ACTION;
  order?: number;
  offName?: string;
  offCssIcon?: string;
  offEnableTools?: boolean;
  onName?: string;
  onCssIcon?: string;
  onEnableTools?: boolean;
  state?: boolean;
  instructions?: string;
  executeImmediately?: boolean;
  blocking?: boolean;
  invisible?: boolean;
}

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

export enum TOOL_TYPE {
  view = 'view',
  mode = 'mode',
  annotation = 'annotation',
  annotationList = 'annotationList',
  toggle = 'toggle',
  drawing = 'drawing',
  simple = 'simple',
  state = 'state',
  debug = 'debug',
}

export enum CANVAS_INPUT {
  edit = 'edit',
  search = 'search',
  notSelectable = 'notSelectable',
}

export enum TOOL_CATEGORY {
  views = 'views',
  modes = 'modes',
  annotations = 'annotations',
  commands = 'commands',
  singleUseCommand = 'singleUseCommand',
  drawing = 'drawing',
  debug = 'debug',
}

export enum COMMAND {
  drawAnnotation = 'drawAnnotation',
  changeZoom = 'changeZoom',
  changeMode = 'changeMode',
  changeTool = 'changeTool',
  changeToolProperties = 'changeToolProperties',
  hideAnnotationsByTakeoffIdsOnCanvas = 'hideAnnotationsByTakeoffIdsOnCanvas',
  toggleAutoCountResults = 'toggleAutoCountResults',
  toggleMode = 'toggleMode',
  toggleAnnotations = 'toggleAnnotations',
  toggleShadows = 'toggleShadows',
  toggleCrosshair = 'toggleCrosshair',
  togglePolar = 'togglePolar',
  togglePointText = 'togglePointText',
  toolActivationRequested = 'toolActivationRequested',
  startRun = 'startRun',
  endRun = 'endRun',
  endCurrentPageRun = 'endCurrentPageRun',
  cancelRun = 'cancelRun',
  updateObjectStyle = 'updateObjectStyle',
  updateObjectNoteText = 'updateObjectNoteText',
  updateObjectPointText = 'updateObjectPointText',
  updateObjectAdderElevationValue = 'updateObjectAdderElevationValue',
  updateObjectText = 'updateObjectText',
  updateObjectTakeoff = 'updateObjectTakeoff',
  updateObjectLabel = 'updateObjectLabel',
  updateObjectDetailScale = 'updateObjectDetailScale',
  setActualSize = 'setActualSize',
  fitToViewport = 'fitToViewport',
  setDrawingScale = 'setDrawingScale',
  setElevation = 'setElevation',
  deleteAnnotationById = 'deleteAnnotationById',
  convertSVGStringToObject = 'convertSVGStringToObject',
  drawPaths = 'drawPaths',
  calibrateScaleMode = 'calibrateScaleMode',
  setCalibrateKnownLength = 'setCalibrateKnownLength',
  cleanupCalibration = 'cleanupCalibration',
  updateRun = 'updateRun',
  linkedView = 'linkedView',
  /**
   * Command to export svg markup of all annotations on canvas.
   * @fires CANVAS_CALLBACK.svgExported
   */
  svgExport = 'svgExport',
  resetActiveTool = 'resetActiveTool',
  updateObjectCountById = 'updateObjectCountById',
  updateObjectLengthById = 'updateObjectLengthById',
  updateObjectLayer = 'updateObjectLayer',
  drawReviewResults = 'drawReviewResults',
  drawSearchResults = 'drawSearchResults',
  updateTotalIsoLength = 'updateTotalIsoLength',
  toggleDebugTools = 'toggleDebugTools',
  toggleDisconnect = 'toggleDisconnect',
  toggleUncounted = 'toggleUncounted',
  copy = 'copy',
  paste = 'paste',
  undo = 'undo',
}

export enum KEY_BINDING_ACTION {
  pan = 'pan',
  select = 'select',
  count = 'count',
  length = 'length',
  polygon = 'polygon',
  search = 'search',
  disconnect = 'disconnect',
  uncount = 'uncount',
  adder = 'adder',
  polar = 'polar',
  endRun = 'endRun',
  cancelRun = 'cancelRun',
  setElevation = 'setElevation',
  undo = 'undo',
  copy = 'copy',
  paste = 'paste',
  copyAnnotations = 'copyAnnotations',
  pasteAnnotations = 'pasteAnnotations',
  fitToWindow = 'fitToWindow',
}

export enum CANVAS_CALLBACK {
  closeContextMenuCallBack = 'closeContextMenuCallBack',
  toolChangedCallBack = 'toolChangedCallBack',
  objectsSelectedCallBack = 'objectsSelectedCallBack',
  selectionClearedCallBack = 'selectionClearedCallBack',
  continueRunCallBack = 'continueRunCallBack',
  displayTooltipCallBack = 'displayTooltipCallBack',
  runContinuedSuccessfullyCallBack = 'runContinuedSuccessfullyCallBack',
  linkedViewInitialPointPlaced = 'linkedViewInitialPointPlaced',
  linkedViewSecondaryPointPlaced = 'linkedViewSecondaryPointPlaced',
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
  drawingsLoadedForCompareCallBack = 'drawingsLoadedForCompareCallBack'
}

export enum CANVAS_CALLBACK_TYPE {
  data = 'data',
  input = 'input',
  notify = 'notify',
  keyboard = 'keyboard',
  switchCanvas = 'switchCanvas',
  other = 'other',
}
