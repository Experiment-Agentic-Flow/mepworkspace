var MEPCanvas = (function (self) {
    /** Global canvas constants
     * Configure common values here
     * Use to avoid magic strings and numbers in the canvas code.
     */
 
    self.SCREEN_DPI = 96;
    self.DRAWING_DPI = 96;
    self.DPCM = 37.795276;
    self.CMMULTIPLIER = 2.54;
    self.DECIMALS = 2;
    self.SCALEMULTIPLIER = 1;
    self.PANSTEP = 25;
    self.DRAWINGSCALE = {
        scaleType: 'NoScale',
        screenLength: 1,
        screenUoM: {
            name: 'Inches',
            abbreviation: 'In',
            IsMetric: false
        },
        drawingLength: 10, 
        drawingUoM: {
            name: 'Feet',
            abbreviation: 'ft',
            IsMetric: false
        }
    };

    self.HOTKEYS = {
        E: 69,
        I: 73,
        Enter: 13,
        Backspace: 8,
        Delete: 46,
        Escape: 27,
        spacebar: 32
    };

    self.SELECT_STYLE = {
        apprentice: {
            border: '#a94442',
            borderDashArray: [4, 2], 
            corner: '#a94442',
            cornerSize: 6,
            borderScaleFactor: 2,
            padding: 2
        },
        unlinked: {
            border: 'rgba(255, 190, 0, 0.8)',
            borderDashArray: [4, 2], 
            corner: '#31708f',
            cornerSize: 6,
            borderScaleFactor: 3,
            padding: 2
        },
        linked: {
            border: 'rgba(255, 190, 0, 0.8)',
            borderDashArray: [4, 2],
            corner: '#3c763d',
            cornerSize: 6,
            borderScaleFactor: 2,
            padding: 2
        }

    };

    self.ELEVATION_INDICATOR = {
        above: [0, 0],
        below: [4, 4]
    };

    self.SELECT_SHADOW = {
        color: 'rgba(0, 67, 123, 0.9)', 
        blur: 10,
        offsetX: 0,
        offsetY: 0,
        affectStroke: true
    }; 

    self.UNLINKED_SHADOW = {
        color: 'rgba(0, 83, 239, 0.9)',
        blur: 6,
        offsetX: 0,
        offsetY: 0,
        affectStroke: true
    };

    self.GROUP_TYPE = {
        arrow: 'arrow',        
        calibrationLine: 'calibrationLine',
        circle: 'circle',
        connectedLine: 'connectedLine',
        connectedPolygon: 'connectedPolygon',
        dimensionLine: 'dimensionLine',
        highlighter: 'highlighter',
        linkedView: 'linkedView',
        pointGroup: 'pointGroup', 
        rectangle: 'rectangle',
        rectangleWorkspace: 'rectangleWorkspace',
        searchBox: 'searchBox',
        stickyNote: 'stickyNote'
    };

    self.CALLBACK = {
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
        annotationsExtracted: 'annotationsExtracted'
    };

    self.EVENTS = {
        startRun: 'custom:startRun',
        endRun: 'custom:endRun',
        cancelRun: 'custom:cancelRun',
        toggleCrosshair: 'custom:toggleCrosshair',
        setElevation: 'custom:setElevation',
        calculateCalibration: 'custom:calculateCalibration',
        cleanupCalibration: 'custom:cleanupCalibration',
        newObjectAdded: 'custom:newObjectAdded'
    };

    self.CURSORS = {
        default: 'grab',
        panning: 'grabbing',
        hover: 'move',
        activeTool: 'crosshair'
    };

    self.MODES = {
        pan: 'pan',
        select: 'select'
    };

    return self;
}(MEPCanvas || {}));
