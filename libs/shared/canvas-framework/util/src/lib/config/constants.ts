export default class Constants {
  static KEY_CODES = {
    E: 69,
    I: 73,
    Enter: 13,
    Backspace: 8,
    Delete: 46,
    Escape: 27,
    spacebar: 32,
    C: 67,
    V: 86,
  };

  static CALLBACK = {
    saveAnnotationsCallBack: 'saveAnnotationsCallBack',
    notifyActionPreventedCallBack: 'notifyActionPreventedCallBack',
    startLoadScreenCallBack: 'startLoadScreenCallBack',
    completeLoadScreenCallBack: 'completeLoadScreenCallBack',
    annotationsLoadedCallback: 'annotationsLoadedCallback',
    drawingLoadedCallback: 'drawingLoadedCallback',
    unloadAnnotationsCallback: 'unloadAnnotationsCallback',
    objectsSelectedCallBack: 'objectsSelectedCallBack',
    deleteAnnotationCallBack: 'deleteAnnotationCallBack',
    deletePreventedCallBack: 'deletePreventedCallBack',
    toolChangedCallBack: 'toolChangedCallBack',
    closeContextMenuCallBack: 'closeContextMenuCallBack',
    selectionClearedCallBack: 'selectionClearedCallBack',
    displayTooltipCallBack: 'displayTooltipCallBack',
    patternSearchAreaCallBack: 'patternSearchAreaCallBack',
    AutoCountAreaCallBack: 'AutoCountAreaCallBack',
    calibrationCompleteCallBack: 'calibrationCompleteCallBack',
    presentCalibratedScaleCallBack: 'presentCalibratedScaleCallBack',
    getCurrentRunCallBack: 'getCurrentRunCallBack',
    continueRunCallBack: 'continueRunCallBack',
    cancelRunCallBack: 'cancelRunCallBack',
    endRunCallBack: 'endRunCallBack',
    displayVerticalInputCallback: 'displayVerticalInputCallback',
    linkedViewInitialPointPlaced: 'linkedViewInitialPointPlaced',
    linkedViewSecondaryPointPlaced: 'linkedViewSecondaryPointPlaced',
    reviewAnnotationsDrawnCallback: 'reviewAnnotationsDrawnCallback',
    updateAnnotationReviewCallback: 'updateAnnotationReviewCallback',
    svgExportedCallback: 'svgExportedCallback',
    annotationsExtracted: 'annotationsExtracted',
    createWorkspaceCallback: 'createWorkspaceCallback',
    calibrateWorkspaceCallback: 'calibrateWorkspaceCallback',
    copyAnnotationsCallback: 'copyAnnotationsCallback',
    pasteAnnotationsCallback: 'pasteAnnotationsCallback',
    toggleAutoCountResultsCallback: 'toggleAutoCountResultsCallback',
    toggleAdderMode: 'toggleAdderMode'
  };

  static EVENTS = {
    startRun: 'custom:startRun',
    endRun: 'custom:endRun',
    cancelRun: 'custom:cancelRun',
    undoInRun: 'custom:undoInRun',
    toggleCrosshair: 'custom:toggleCrosshair',
    setElevation: 'custom:setElevation',
    calculateCalibration: 'custom:calculateCalibration',
    cleanupCalibration: 'custom:cleanupCalibration',
    newObjectAdded: 'custom:newObjectAdded',
  };

  static CURSORS = {
    default: 'grab',
    panning: 'grabbing',
    hover: 'move',
    activeTool: 'crosshair',
  };

  static MODES = {
    pan: 'pan',
    select: 'select',
    crosshair: 'crosshair',
    pattern: 'pattern',
  };

  static CIRCLE_STYLES = {
    default: 'circle',
    circle: 'circle',
    circleOutline: 'circleOutline',
    cross: 'cross',
    crossDiagonal: 'crossDiagonal',
    square: 'square',
    squareOutline: 'squareOutline',
    triangle: 'triangle',
    triangleOutline: 'triangleOutline',
    symbolPoint: 'symbolPoint',
  };
}
