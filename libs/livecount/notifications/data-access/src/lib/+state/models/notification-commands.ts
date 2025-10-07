export enum NOTIFICATION_COMMANDS {
  // general
  appState = 'appState',
  changeRouterState = 'changeRouterState',

  //authentication
  updateAccessToken = 'updateAccessToken',

  // job commands
  setJobActive = 'setJobActive',
  updateJob = 'updateJob',

  // drawing commands
  setDrawingActive = 'setDrawingActive',
  setDrawingDeleted = 'setDrawingDeleted',
  rejectDrawingDelete = 'rejectDrawingDelete',
  drawingLoaded = 'drawingLoaded',
  drawingUnloaded = 'drawingUnloaded',
  drawingUpdated = 'drawingUpdated',
  refresh = 'refresh',
  filterChanged = 'filterChanged',
  notifyFilterUpdated = 'notifyFilterUpdated',

  // takeoff commands
  selectTakeoff = 'selectTakeoff',
  updateTakeoffData = 'updateTakeoffData',
  addTakeoff = 'addTakeoff',
  editTakeoff = 'editTakeoff',
  cancelTakeoff = 'cancelTakeoff',
  /** possibly deprecated */
  deleteTakeoff = 'deleteTakeoff',
  /** possibly deprecated */
  setTakeoffDeleted = 'setTakeoffDeleted',
  filterTakeoff = 'filterTakeoff',
  softDeleteTakeoff = 'softDeleteTakeoff',
  softDeleteTakeoffsOnDrawings = 'softDeleteTakeoffsOnDrawings',
  restoreTakeoff = 'restoreTakeoff',
  restoreTakeoffsOnDrawings = 'restoreTakeoffsOnDrawings',
  enableTakeoffEditing = 'enableTakeoffEditing',
  disableTakeoffEditing = 'disableTakeoffEditing',
  connectionReady = 'connectionReady',
  unlinkTakeoff = 'unlinkTakeoff',
  scaleChanged = 'scaleChanged',
  lockCanvas = 'lockCanvas',
  unlockCanvas = 'unlockCanvas',
  setTakeoffState = 'setTakeoffState',
  addToRun = 'addToRun',
  updateDescription = 'updateDescription',
  deleteMeasurement = 'deleteMeasurement',
  restoreMeasurement = 'restoreMeasurement',
  updateDescriptionsByTakeoffIds = 'updateDescriptionsByTakeoffIds',
  annotationsPasted = 'annotationsPasted',

  // signalR
  updateSignalRConnectionCount = 'updateSignalRConnectionCount',
  annotationsReload = 'annotationsReload',
  reloadLayers = 'reloadLayers',
  reloadStyles = 'reloadStyles',

  // layers commands
  addAndSelectLayer = 'addAndSelectLayer',

  // unknown/legacy
  systemsUpdated = 'systemsUpdated',
}
