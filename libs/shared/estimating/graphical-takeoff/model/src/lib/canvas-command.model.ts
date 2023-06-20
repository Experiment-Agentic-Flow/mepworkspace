import { KEY_BINDING_ACTION } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { CanvasTool } from './canvas-tool';

export interface CanvasCommand {
  id?: string;
  name?: string;
  type: TOOL_TYPE;
  category: TOOL_CATEGORY;
  command?: COMMAND;
  commandsCombo?: COMMAND[];
  commandArgs?: any;
  tool?: CanvasTool;
  takeoff?: boolean;
  executed?: boolean;
  cssIcon?: string;
  svgIcon?: string;
  enabled?: boolean;
  callback?: () => void;
  default?: boolean;
  active?: boolean;
  allowAnnotations?: boolean;
  hotkey?: KEY_BINDING_ACTION;
  hotkeysCombo?: KEY_BINDING_ACTION[];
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
  custom = 'custom',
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
  toggleAutomateTakeoffPanel = 'toggleAutomateTakeoffPanel',
  toggleMode = 'toggleMode',
  toggleAnnotations = 'toggleAnnotations',
  toggleShadows = 'toggleShadows',
  toggleCrosshair = 'toggleCrosshair',
  toggleLegend = 'toggleLegend',
  togglePolar = 'togglePolar',
  togglePolarOverride = 'togglePolarOverride',
  togglePointText = 'togglePointText',
  toggleAddersAndElevations = 'toggleAddersAndElevations',
  toolActivationRequested = 'toolActivationRequested',
  startRun = 'startRun',
  endRun = 'endRun',
  endCurrentPageRun = 'endCurrentPageRun',
  cancelRun = 'cancelRun',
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
   * @fires CANVAS_CALLBACK_NAME.svgExported
   */
  svgExport = 'svgExport',
  resetActiveTool = 'resetActiveTool',
  updateObjectCountById = 'updateObjectCountById',
  updateObjectLengthById = 'updateObjectLengthById',
  updateObjectLayer = 'updateObjectLayer',
  drawReviewResults = 'drawReviewResults',
  drawSearchResults = 'drawSearchResults',
  drawQuickCountResults = 'drawQuickCountResults',
  updateTotalIsoLength = 'updateTotalIsoLength',
  toggleDebugTools = 'toggleDebugTools',
  toggleDisconnect = 'toggleDisconnect',
  toggleUncounted = 'toggleUncounted',
  copy = 'copy',
  paste = 'paste',
  undo = 'undo',
  addToRun = 'addToRun',
  nextDrawing = 'nextDrawing',
  previousDrawing = 'previousDrawing',
  previouslySelectedDrawing = 'previouslySelectedDrawing',
  nextSelectedDrawing = 'nextSelectedDrawing',
  openStyleSelector = 'openStyleSelector',
  openLayerSelector = 'openLayerSelector',
  updateAnnotationProperties = 'updateAnnotationProperties',
  renameCurrentDrawing = 'renameCurrentDrawing',
  measurementSummary = 'measurementSummary',
  downloadActiveDrawing = 'downloadActiveDrawing',
  drawingCompare = 'drawingCompare',
  drawingCompareReset = 'drawingCompareReset',
}
