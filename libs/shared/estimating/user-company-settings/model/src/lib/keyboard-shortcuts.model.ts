export enum KEY_BINDING_ACTION {
  pan = 'pan',
  select = 'select',
  rectangularWorkspace = 'rectangularWorkspace',
  polygonWorkspace = 'polygonWorkspace',
  count = 'count',
  length = 'length',
  polygon = 'polygon',
  search = 'search',
  disconnect = 'disconnect',
  uncount = 'uncount',
  polar = 'polar',
  undo = 'undo',
  cancelRun = 'cancelRun',
  copy = 'copy',
  paste = 'paste',
  fitToWindow = 'fitToWindow',
  crosshairs = 'crosshairs',
  addToRun = 'addToRun',
  nextDrawing = 'nextDrawing',
  previousDrawing = 'previousDrawing',
  previouslySelectedDrawing = 'previouslySelectedDrawing',
  nextSelectedDrawing = 'nextSelectedDrawing',
  setActiveStyle = 'setActiveStyle',
  setActiveLayer = 'setActiveLayer',
  toggleAddersAndElevations = 'toggleAddersAndElevations',
  renameDrawing = 'renameDrawing',
  lineHighlighter = 'lineHighlighter',
  freehandHighlighter = 'freehandHighlighter',
  pen = 'pen',
  dimension = 'dimension',
  note = 'note',
  rectangle = 'rectangle',
  circle = 'circle',
  arrow = 'arrow',
  actualSize = 'actualSize',
  textSearch = 'textSearch',
}

export type KeyboardShortcuts = {
  [key in KEY_BINDING_ACTION]?: { key?: string; triggerOption?: KeyboardShortcutTriggerOption };
};

export enum KeyboardShortcutTriggerOption {
  press = 'pressKeys',
  hold = 'holdKeys',
}
