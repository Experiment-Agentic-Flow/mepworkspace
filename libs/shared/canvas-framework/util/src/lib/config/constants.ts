export default class Constants {
  static KEY_CODES = {
    E: 69,
    I: 73,
    Enter: 13,
    Backspace: 8,
    Delete: 46,
    Escape: 27,
    spacebar: 32,
  };

  static GROUP_TYPE = {
    arrow: 'arrow',
    calibrationLine: 'calibrationLine',
    circle: 'circle',
    connectedLine: 'connectedLine',
    connectedPolygon: 'connectedPolygon',
    dimensionLine: 'dimensionLine',
    highlighter: 'highlighter',
    highlighterLine: 'highlighterLine',
    linkedView: 'linkedView',
    pointGroup: 'pointGroup',
    rectangle: 'rectangle',
    rectangleWorkspace: 'rectangleWorkspace',
    searchBox: 'searchBox',
    stickyNote: 'stickyNote',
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
    toolChangedCallBack: 'toolChangedCallBack',
    openContextMenuCallBack: 'openContextMenuCallBack',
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
  };

  static EVENTS = {
    startRun: 'custom:startRun',
    endRun: 'custom:endRun',
    cancelRun: 'custom:cancelRun',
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
