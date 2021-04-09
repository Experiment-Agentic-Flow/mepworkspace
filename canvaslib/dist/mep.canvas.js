/** Partially Deprecated
 * This hotkey handler is used for isoMode and not currently enabled for Truest
 * If we do not need this for new features we should remove it and use the external hotkey handler in the angular code
 */
var HotkeyHandler;

(function() {
    HotkeyHandler = function() {
        var vm = this;
        var self = {};

        self.keys = {
            category: '',
            isCapturing: false,
            capture: ''
        };


        self.watchHandler = null;

        vm.addWatchHandler = function(handler) {
            self.watchHandler = handler;
            self.reset();
        };

        vm.removeWatchHandler = function() {
            self.watchHandler = null;
            self.reset();
        };

        vm.startCapture = function(category) {
            self.reset();
            self.keys.isCapturing = true;
            self.keys.category = category;

            self.status('start');
        };

        vm.isCapturing = function() {
            return self.keys.isCapturing;
        };

        vm.keyHandler = function(e) {
            if (self.keys.isCapturing) {
                // backspace
                if (e.keyCode === 8) {
                    if (self.keys.capture.length > 0) {
                        self.keys.capture = self.keys.capture.substr(0, self.keys.capture.length - 1);

                        self.status('status');
                    }
                }
                // escape
                else if (e.keyCode === 27) {
                    vm.cancelCapture();
                }
                // space ends capture
                else if (e.keyCode === 32 || e.keyCode === 13) {
                    vm.endCapture();
                } else if (e.keyCode === 189 || (e.keyCode >= 48 && e.keyCode <= 57) || (e.keyCode >= 65 && e.keyCode <= 90) || (e.keyCode >= 96 && e.keyCode <= 122)) {
                    self.keys.capture += e.key;
                    self.status('status');
                }
            }
        };

        vm.cancelCapture = function() {
            self.keys.isCapturing = false;
            self.keys.capture = '';

            self.status('cancel');
            self.status('end');
        };

        vm.endCapture = function() {
            self.keys.isCapturing = false;

            self.status('complete');
            self.status('end');
        };

        vm.getActiveCapture = function() {
            return self.keys.capture;
        };

        self.status = function(event) {
            if (self.watchHandler)
                self.watchHandler(event, self.keys);
        };

        self.reset = function() {
            self.keys = {
                category: '',
                isCapturing: false,
                capture: ''
            };
        };

        return vm;
    };

})();
var MEPCanvas = (function(self) {
 /** Core Annotation Manager functions including "public" API
 *  DOES WAY TOO MUCH!!!
 *  CORE API IS HERE and all the tool and mode bindings
 * Angular interacts with this file directly to control the canvas
 *  Over the years we've just dumped everything in here and it's in need of a major refactor
 * 
 * Call Init with a canvas html element reference to instantiate
 * loads annotations 
 * Sets background images
 * cooks dinner
 * walks the dog
 * you could probably fly to the moon with the functions in here
 * this file is scary
 * 
 */

  // toggles to turn event processing on or off
  self.processEvent = {
    select: true,
    added: true,
    moving: true
  };

  self.mode = {
    name: "Select"
  };
  self.annotationVersion = 1;
  self.canvasVersion = 1;
  self.activeIndustry = "";
  self.activeLayer = "";
  self.activeLayerId = "";
  self.hasTarget = false; //active mouse over target
  self.tool = {
    name: "",
    selectMode: false,
    takeoffId: null
  };
  self.runValid = false;
  self.toolProperties = {
    id: null,
    stroke: "#084a91",
    baseStroke: "#084a91",
    strokeStyle: "#000",
    strokeWidth: 3,
    vertexStroke: "#084a91",
    baseVertexStroke: "#084a91",
    radius: 3,
    smallRadius: 3,
    tinyRadius: 2,
    opacity: 1,
    fill: "#084a91",
    baseFill: "#084a91",
    label: "My Workspace",
    apprentice: false,
    counted: true,
    adder: 0,
    elevation: 0,
    isoLength: 0,
    calcLength: 0,
    detailScale: null,
    linePattern: { name: "Solid", strokeDashArray: null }
  };
  self.adderValue = 0;
  self.adderMode = false;
  self.readOnly = false;
  self.groupMode = true;
  self.renderShadows = false;
  self.contextOpen = false;
  self.activeSelectionGroupId = null;

  // TODO move these into an array and add a generic text-display builder or something, they have to be on self so we can hide and show them via different actions but copy paste per object type is blech

  self.polygonAreaText = new fabric.Text("", {
    fontSize: 16,
    fontStyle: "bold",
    padding: 6,
    backgroundColor: "#ffffff",
    selectable: false
  });

  self.circleLengthText = new fabric.Text("", {
    fontSize: 16,
    fontStyle: "bold",
    padding: 6,
    backgroundColor: "#ffffff",
    selectable: false
  });
  self.circleAreaText = new fabric.Text("", {
    fontSize: 16,
    fontStyle: "bold",
    padding: 6,
    backgroundColor: "#ffffff",
    selectable: false
  });

  self.rectangleLengthText = new fabric.Text("", {
    fontSize: 16,
    fontStyle: "bold",
    padding: 6,
    backgroundColor: "#ffffff",
    selectable: false
  });
  self.rectangleAreaText = new fabric.Text("", {
    fontSize: 16,
    fontStyle: "bold",
    padding: 6,
    backgroundColor: "#ffffff",
    selectable: false
  });

  self.tempObjects = [];

  self.keys = {
    pressedKeys: [],
    active: null,
    activeCode: null,
    shift: false,
    ctrl: false,
    alt: false,
    manager: new HotkeyHandler()
  };

  self.scale = 1;
  self.calibratingScale = false;
  self.isIsoMode = false;
  self.polarMode = false;
  self.viewport = null;
  self.currentRun = [];
  self.runInProgress = false;
  self.reviewOnDrawingInProgress = false;
  self.knownLength = { value: "", uom: "" };

  self.canvasSettings = { width: 0, height: 0, scale: 1, x: 0, y: 0 };
  self.canvasLock = false;
  self.detached = false;

  self.sendKeyboardInfo = sendKeyboardInfo;
  function sendKeyboardInfo(event, keyData) {
    var keys = [];

    var info = {
      category: keyData.category,
      event: event,
      keys: keys,
      isCapturing: keyData.isCapturing,
      capture: keyData.capture
    };
    self.callback({
      name: "inputModeCallback",
      type: "input",
      data: { info: info }
    });
  }

  self.bindConnectedObjects = function() {
    var objects = self.canvas.getObjects();

    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        //if connectee has an entering line (line1)

        if (objects[obj].connectionIds) {
          //loop through connectionIds and locate matching object by id, connect found object to object being iterated on.
          for (const key in objects[obj].connectionIds) {
            if (objects[obj].connectionIds.hasOwnProperty(key)) {
              const foundObj = objects[obj].connectionIds[key];
              const objToConnect = objects.filter(objs => objs.id === foundObj.lineId);
              if (objToConnect && objToConnect.length === 1) {
                var connection = [{ attach: foundObj.attach, line: objToConnect[0], mirror: foundObj.mirror, mirrorObj: null }];
                if (foundObj.mirror && foundObj.mirrorObjId) {
                  const mirrorObj = objects.filter(objs => objs.id === foundObj.mirrorObjId);
                  connection[0].mirrorObj = mirrorObj[0];
                }
                self.connections.connect(objects[obj], connection);
                objects[obj].updateConnections(true);
              }
            }
          }
        }
      }
    }
  };

  self.bindObjectDecorations = function() {
    var objects = self.canvas.getObjects();
    objects = _.sortBy(objects, ["groupId", "ordinal"]);
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (objects[obj].type !== "line" && objects[obj].decorations && objects[obj].decorations.length > 0) objects[obj].removeDecorations();
      }
    }

    objects = self.canvas.getObjects();

    objects = _.sortBy(objects, ["groupId", "ordinal"]);
    var currentElevation = 0;
    var currentGroupId = "";
    var elevationChanged = false;
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        //clean up old decorations if existing

        if (currentGroupId !== objects[obj].groupId) {
          currentGroupId = objects[obj].groupId;
          currentElevation = 0;
        }

        if (objects[obj].elevation !== null && objects[obj].elevation !== undefined && objects[obj].type === "circle" && !objects[obj].hidden) {
          bindElevationIndicator(objects, obj); //bind elevation indicator, x goes on point prior to change, number label goes on change point
        }

        bindDecoration(objects[obj]);

        if (objects[obj].type === "line") {
          objects[obj].sendToBack();
        }
      }
    }

    function bindElevationIndicator(objects, obj) {
      if (objects[obj].ordinal > 1 && objects[obj].elevation !== currentElevation) {
        elevationChanged = true;
      } else {
        elevationChanged = false;
      }
      currentElevation = objects[obj].elevation;
      if (elevationChanged) {
        var crossPoint = {};
        var bindInfo = {
          left: 0,
          top: 0,
          radius: 0,
          solidStroke: true,
          bindObj: {}
        };
        elevationChanged = false;

        bindInfo.left = objects[obj].left;
        bindInfo.top = objects[obj].top;
        bindInfo.radius = objects[obj].radius;
        bindInfo.bindObj = objects[obj];

        if (objects[obj].elevation !== 0) {
          var indicatorStyle = objects[obj].elevation > 0 ? self.ELEVATION_INDICATOR.above : self.ELEVATION_INDICATOR.below;
          crossPoint = self.decorations.drawCrossPoint(bindInfo.left, bindInfo.top, bindInfo.radius, indicatorStyle);
          self.decorations.attach(bindInfo.bindObj, crossPoint.line1, true);
          self.decorations.attach(bindInfo.bindObj, crossPoint.line2, true);
          var elevationText = self.decorations.drawElevationText(objects[obj].elevation, self.DRAWINGSCALE.drawingUoM.abbreviation);
          self.decorations.attach(bindInfo.bindObj, elevationText, true);
        }

        if (bindInfo.bindObj.decorations) {
          bindInfo.bindObj.updateDecorations(false);
          bindInfo.bindObj.showDecorations(true, true); //second arg flattens lines behind circle (sendtoback)
        }
      }
    }

    function bindDecoration(object) {
      if (object.type === "circle" && object.adder && object.adder > 0) {
        var adderText = self.decorations.drawAdderText(object.adder + self.DRAWINGSCALE.drawingUoM.abbreviation);
        self.decorations.attach(object, adderText, true);
        object.updateDecorations(false);
        object.showDecorations(true);
      }

      if (object.type === "line" && object.groupType === "dimensionLine") {
        var lengthText = self.decorations.drawLengthText(object.length + self.DRAWINGSCALE.drawingUoM.abbreviation);
        self.decorations.attach(object, lengthText, true);
        object.updateDecorations(false);
        object.showDecorations(true);
      }

      if (object.type === "circle" && object.multiDrawingLink && object.multiDrawingLink.linkRevisionId !== "PENDING") {
        var character = object.ordinal === 1 ? "3" : "4";
        var position = object.ordinal === 1 ? "left" : "right";
        var linkText = self.decorations.drawLink(character, {
          position: position
        });
        self.decorations.attach(object, linkText, true);
        object.updateDecorations(false);
        object.showDecorations(false);
      }
    }
  };

  self.updateAnnotationVersion = function() {
    var objects = self.canvas.getObjects();
    var objectsToUpdate = [];
    for (var objIdx in objects) {
      if (objects.hasOwnProperty(objIdx)) {
        if (!objects[objIdx].version || objects[objIdx].version < self.annotationVersion) {
          //if object does not have a version or that version is less than the global we need to update it to the latest
          //TODO: this should be factorizied with passed in functions so we can update objects if something changes in the model.
          //Version null to version 1 requires any non linked takeoff object to have it's counted property switched to true.  after updating to version 1 we no longer want to update those objects

          objectsToUpdate.push(updateToCurrentVersion(objects[objIdx]));
        }
      }
    }

    if (objectsToUpdate.length > 0) self.data.saveObjects(objectsToUpdate, { isNew: false, unCount: false, notify: false });

    function updateToCurrentVersion(object) {
      //Null to V1 change: counted property on any takeoffable object is counted by default (ignoring items that have been linked to estimating client)
      //setObjectSpecialStyle is required to normalize all the active styles.
      if (!object.takeoffId && !object.counted) {
        object.counted = true;
        self.utils.setObjectSpecialStyle(object);
      }

      object.version = self.annotationVersion;
      return object;
    }
  };

  // Public API
  self.init = init;
  self.setActiveRevisionId = setActiveRevisionId;
  self.setActiveRevisionName = setActiveRevisionName;
  self.setBackgroundImage = setBackgroundImage;
  self.setRunValid = setRunValid;
  self.loadAnnotations = loadAnnotations;
  self.loadDrawing = loadDrawing;
  self.loadAnnotationsWithoutRefresh = loadAnnotationsWithoutRefresh;
  self.rotateDrawing = rotateDrawing;
  self.clearAnnotations = clearAnnotations;
  self.changeTool = changeTool;
  self.changeMode = changeMode;
  self.changeToolProperties = changeToolProperties;
  // self.updateAnnotation = updateAnnotation;
  self.updateAnnotationReview = updateAnnotationReview;
  self.updateAnnotationTakeoffId = updateAnnotationTakeoffId;
  self.updateAnnotationCountedByGroupId = updateAnnotationCountedByGroupId;
  self.changeAnnotationZOrder = changeAnnotationZOrder;
  self.hideAnnotations = hideAnnotations;
  self.hideAnnotationsByTakeoffId = hideAnnotationsByTakeoffId;
  self.hideTakeoff = hideTakeoff;
  self.filterSearchResults = filterSearchResults;
  self.showAnnotations = showAnnotations;
  self.showAnnotationsByTakeoffId = showAnnotationsByTakeoffId;
  self.disableAll = disableAll;
  self.disableAllExcept = disableAllExcept;
  self.enableAll = enableAll;
  self.enableAllTakeoff = enableAllTakeoff;
  self.disableAllTakeoff = disableAllTakeoff;
  self.clearSelection = clearSelection;
  self.resetTools = resetTools;
  self.changeZoom = changeZoom;
  self.zoomOut = zoomOut;
  self.resetZoom = resetZoom;
  self.setPosition = setPosition;
  self.setCrosshairMode = setCrosshairMode;
  self.setIsoMode = setIsoMode;
  self.setPolarMode = setPolarMode;
  self.getCurrentRun = getCurrentRun;
  self.endRun = endRun;
  self.cancelRun = cancelRun;
  self.setElevation = setElevation;
  self.sendElevationChange = sendElevationChange;
  self.deleteAnnotation = deleteAnnotation;
  self.setUoMList = setUoMList;
  self.calibrateScaleMode = calibrateScaleMode;
  self.setDrawingScale = setDrawingScale;
  self.setDrawingRotation = setDrawingRotation;
  self.setGroupMode = setGroupMode;
  self.selectObjectsByGroupId = selectObjectsByGroupId;
  self.selectObjectsByTakeoffId = selectObjectsByTakeoffId;
  self.selectAllObjectsByTakeoffId = selectAllObjectsByTakeoffId;
  self.getObjectsByTakeoffId = getObjectsByTakeoffId;
  self.clearAnnotationTakeoffId = clearAnnotationTakeoffId;
  self.drawTestShape = drawTestShape;
  self.drawPaths = drawPaths;
  self.drawSearchResults = drawSearchResults;
  self.getAllCountedTakeoffByGroupType = getAllCountedTakeoffByGroupType;
  self.toggleShadows = toggleShadows;
  self.setCalibrateKnownLength = setCalibrateKnownLength;
  self.cleanupCalibration = cleanupCalibration;
  self.setActiveIndustry = setActiveIndustry;
  self.setActiveLayer = setActiveLayer;
  self.lockCanvas = lockCanvas;
  self.setAdder = setAdder;
  self.toggleAdderMode = toggleAdderMode;
  self.setNextLinkedView = setNextLinkedView;
  self.deleteAnnotationById = deleteAnnotationById;
  self.deleteByTakeoffId = deleteByTakeoffId;
  self.setViewport = setViewport;
  self.setDrawingDPI = setDrawingDPI;
  self.drawReviewResults = drawReviewResults;
  self.removeReviewAnnotations = removeReviewAnnotations;
  self.getObjectsByGroupId = getObjectsByGroupId;
  self.svgExport = svgExport;
  self.extractBackground = extractBackground;
  self.filterCanvas = filterCanvas;

  // simple canvas commands
  self.updateObjectStyle = updateObjectStyle;
  self.updateObjectText = updateObjectText;
  self.updateObjectTakeoff = updateObjectTakeoff;

  self.convertSVGStringToObject = convertSVGStringToObject;

  function init(options) {
    for (var i = 0; i < 256; i++) self.keys.pressedKeys[i] = 0;

    if (options.canvasId === null) {
      console.log("error no canvas id provided");
      return;
    }

    self.canvas = new fabric.Canvas(options.canvasId, {
      renderOnAddRemove: false,
      enableRetinaScaling: false,
      skipOffscreen: true,
      objectCaching: true,
      defaultCursor: "default",
      centeredRotation: true,
      fireRightClick: true
    });

    if (options.viewport) {
      self.viewport = options.viewport;
    }

    self.drawingId = options.drawingId;
    self.drawingName = options.drawingName;
    self.jobId = options.jobId;
    self.jobName = options.jobName;
    self.activeUser = options.activeUser;
    self.activeLayer = options.activeLayer;
    self.activeIndustry = options.activeIndustry;
    self.keybindings = options.keybindings;
    self.snapAngles = options.snapAngles;
    self.adderValue = options.adderValue;
    self.showAdderAndElevation = options.showAdderAndElevation;
    self.perimeter = options.perimeter;
    self.area = options.area;
    self.stickyNoteText = options.stickyNoteText;
    self.notifyOnDelete = options.notifyOnDelete;

    self.linkedViewInitialPointPlaced = options.linkedViewInitialPointPlaced;
    self.linkedViewSecondaryPointPlaced = options.linkedViewSecondaryPointPlaced;
    self.deleteRemoteAnnotationById = options.deleteAnnotationById;

    self.callback = options.callback;

    self.loadScreen = options.loadScreen;
    self.completeLoad = options.completeLoad;
    self.canvasLock = options.canvasLock;
    self.detached = options.detached;

    //show edit dialog when annotation is selected
    self.allowCanvasEdits = options.allowCanvasEdits;

    //show context menus outside of active run
    self.showStaticContextMenu = options.showStaticContextMenu;

    self.canvas.stateful = false;
    self.canvas.selection = false;

    //events
    self.bindObjectEvents();
    self.bindKeyboardEvents();
    self.bindCursorEvents();

    //tools
    self.bindToolConnectedLine();
    self.bindToolConnectedPolygon();
    self.bindToolCalibrateScale();
    self.bindToolRectangleWorkspace();
    self.bindToolArrowLine();
    self.bindToolPointSVGGroup();
    self.bindToolRectangle();
    self.bindToolCircle();
    self.bindToolStickyNote();
    self.bindToolHighlighter();
    self.bindToolSearchResult();
    self.bindToolDimensionLine();
    self.bindToolLinkedView();
    self.bindToolAutoCount();
    self.bindToolBrush();

    //modes
    self.bindModePatternSearch();
    self.bindPanMode();
    self.bindCrosshairMode();

    self.utils.setCursors(self.CURSORS.default, self.CURSORS.hover);
    self.canvas.fireMiddleClick = true;
    self.endRun();
  }

  function setActiveRevisionId(revisionId) {
    self.drawingId = revisionId;
  }

  function setActiveRevisionName(name) {
    self.drawingName = name;
  }
  function setDrawingDPI(dpi) {
    self.DRAWING_DPI = dpi;
  }

  function setActiveIndustry(industry) {
    self.activeIndustry = industry;
  }
  function setNextLinkedView(view) {
    self.nextLinkedView = view;
  }

  function setActiveLayer(layer) {
    self.activeLayer = layer.name;
    self.activeLayerId = layer.id;
  }

  function setRunValid(valid) {
    self.runValid = valid;
  }

  function lockCanvas(state) {
    self.canvasLock = state;
  }

  function setAdder(adderValue) {
    self.adderValue = adderValue;
  }

  function setElevation(elevationValue) {
    self.toolProperties.elevation = elevationValue;
    sendElevationChange(elevationValue);
  }

  function toggleAdderMode(state) {
    self.adderMode = state;
  }

  function setInitialDimensions() {
    if (self.canvas.backgroundImage) {
      self.canvas.setDimensions({ width: self.canvas.backgroundImage.width, height: self.canvas.backgroundImage.height });
      self.canvas.calcOffset();
      self.canvas.requestRenderAll();
      self.callback({
        name: self.CALLBACK.drawingLoadedCallback,
        type: "notify",
        data: { notifyConnectedClient: true }
      });
    }
  }

  function extractBackground() {
    // let canvasData = self.canvas.toDataURL({
    //   format: "svg",
    //   quality: 1
    // });

    let canvasData = self.canvas.toSVG({
      viewBox: {
          x: 0,
          y: 0,
          width: self.canvas.width,
          height: self.canvas.height
      }});

    self.callback({
      name: self.CALLBACK.annotationsExtracted,
      type: "notify",
      data: { canvasData: canvasData }
    });

    self.canvas.clear();
  }

  function setViewport(viewport, isListExpanded, centerDrawing) {
    let zoom = 1;

    // important: each time we setViewport ensure we start out with zoom (re)set to 1
    // otherwise the self.canvas.calcViewportBoundaries() will use the zoom value that was previously set
    self.canvas.setZoom(zoom);

    let derivedImgWidth = 0;
    let derivedImgHeight = 0;
    let imgRotation = 0;
    let imgAbsRotation = 0;

    if (self.canvas.backgroundImage) {
      imgRotation = self.canvas.backgroundImage.angle;
      imgAbsRotation = Math.abs(self.canvas.backgroundImage.angle);

      // use derived values for img width and height in case image has rotation value
      derivedImgWidth = self.canvas.backgroundImage.width;
      derivedImgHeight = self.canvas.backgroundImage.height;
      // looking for values like 90, 270, 450, 630, etc
      if ( imgAbsRotation % 360 !== 0 && imgAbsRotation % 180 !== 0 && imgAbsRotation % 90 === 0 ) {
        // transpose width and height
        derivedImgWidth = self.canvas.backgroundImage.height;
        derivedImgHeight = self.canvas.backgroundImage.width;
      }
      const isPortraitOrientation = derivedImgHeight > derivedImgWidth;
      zoom = determineZoom(isPortraitOrientation, derivedImgHeight, derivedImgWidth, viewport, zoom);
    }

    self.canvas.setDimensions({ width: viewport.width, height: viewport.height });
    self.canvas.calcOffset();

    self.canvas.forEachObject(function(o) {
      o.setCoords();
      o.isDirty = true;
    });

    if ( centerDrawing ) {
      // get coordinates of top-left corner of background image (drawing) on the canvas then pan the viewport to there
      // https://stackoverflow.com/questions/32207966/how-to-zoom-in-and-center-on-an-object-with-fabricjs

      // passing true argument returns absolute coordinates (aCoords)
      const imgCoordinates = self.canvas.backgroundImage.calcCoords(true);

      // top-left of the drawing is actually found in different location names depending on rotation
      const imgTopLeftPosition = determineTopLeft(imgCoordinates, imgRotation, imgAbsRotation);

      // for X value, might need to calculate an offset to account for the takeoff list (approx 448px wide)
      const zoomedViewPortWidth = viewport.width / zoom;
      const zoomedTakeoffListWidth = isListExpanded ? 448 / zoom : 0;
      const offsetX = ( ( zoomedViewPortWidth - zoomedTakeoffListWidth - derivedImgWidth ) / 2 ) + zoomedTakeoffListWidth;
      let panToLocationX = imgTopLeftPosition.x - offsetX;
      let panToLocationY = imgTopLeftPosition.y;

      const panToLocation = new fabric.Point(panToLocationX, panToLocationY);

      // move the viewport so that top-left of viewport matches the given canvas coordinates
      self.canvas.absolutePan(panToLocation);
    }

    self.canvas.setZoom(zoom);
    self.canvas.requestRenderAll();
  }

  function determineZoom(isPortraitOrientation, derivedImgHeight, derivedImgWidth, viewport, zoom) {
    if ( isPortraitOrientation ) {
      // portrait image, using height comparison should result in safe reduction/enlargement to display on monitor
      zoom = viewport.height / derivedImgHeight;
    }
    else { 
      // landscape image, compare width first
      zoom = viewport.width / derivedImgWidth;
      let newHeight = derivedImgHeight * zoom;
      if ( newHeight > viewport.height ) {
        zoom = viewport.height / derivedImgHeight;
      }
    }
    return zoom;
  }

  function determineTopLeft(imgCoordinates, imgRotation, imgAbsRotation) {
    // if rotated 0 or 360, top left is top left
    if ( imgRotation === 0 || imgAbsRotation % 360 === 0 ) {
      return { x: imgCoordinates.tl.x, y: imgCoordinates.tl.y };
    }
    // if rotated 180, top left value found in bottom right
    if ( imgAbsRotation % 180 === 0 ) {
      return { x: imgCoordinates.br.x, y: imgCoordinates.br.y };
    }
    // if rotated 90 or -270, top left value found in bottom left
    let rotatedValues = [90, 450, 810, 1170, -270, -630, -990, -1350];
    if ( rotatedValues.includes(imgRotation) ) {
      return { x: imgCoordinates.bl.x, y: imgCoordinates.bl.y };
    }
    // if rotated -90 or 270, top left value found in top right
    let negatedValues = rotatedValues.map(val => -val);
    if ( negatedValues.includes(imgRotation) ) {
      return { x: imgCoordinates.tr.x, y: imgCoordinates.tr.y };
    }
    // default
    return { x: imgCoordinates.tl.x, y: imgCoordinates.tl.y };
  }

  function loadDrawing(drawing) {
    if (drawing) {
      if (!drawing.rotation) drawing.rotation = 0;
      self.setBackgroundImage(drawing.imagePath, drawing.rotation);
      self.setActiveRevisionId(drawing.id);
      self.setActiveRevisionName(drawing.name);
      if (drawing.scale) self.setDrawingScale(drawing.scale);
    }
  }

  function loadAnnotations(annotations, drawing, defaultSelectedId) {
    if (annotations) {
      self.processEvent.select = false;
      self.canvas.loadFromJSON(annotations);
      self.updateAnnotationVersion();
      self.processEvent.select = true;
      self.activeSelectionGroupId = null;
      self.bindConnectedObjects();
      self.bindObjectDecorations();
      toggleShadows(self.renderShadows);

      if (defaultSelectedId) {
        var groupId = self.selectors.getObjectGroupIdById(defaultSelectedId);
        selectObjectsByGroupId(groupId, false);
      }

      if (self.detached) {
        //lock all takeoff if user is running in detached mode (no signaLR)
        disableAllTakeoff(false);
        disableByGroupType("linkedView", false);
      }

      //   drawTestShape();
    }

    self.callback({
      name: self.CALLBACK.annotationsLoadedCallback,
      type: "notify",
      data: { notifyConnectedClient: true }
    });
  }

  function loadAnnotationsWithoutRefresh(annotations, defaultSelectedId) {
    if (annotations) {
      const canvasSnapshot = self.canvas; // loadFromJSON() will call "clear()" so we need to preserve the backgroundImage first
      canvasSnapshot.objects = annotations.objects;
      self.processEvent.select = false;
      self.canvas.loadFromJSON(canvasSnapshot);
      self.updateAnnotationVersion();
      self.processEvent.select = true;
      self.activeSelectionGroupId = null;
      self.bindConnectedObjects();
      self.bindObjectDecorations();
      toggleShadows(self.renderShadows);

      if (defaultSelectedId) {
        var groupId = self.selectors.getObjectGroupIdById(defaultSelectedId);
        selectObjectsByGroupId(groupId, false);
      }

      if (self.detached) {
        //lock all takeoff if user is running in detached mode (no signaLR)
        disableAllTakeoff(false);
        disableByGroupType("linkedView", false);
      }
    }
  }  

  function rotateDrawing(drawing) {
    if (!drawing.rotation) drawing.rotation = 0;
    self.setBackgroundImage(drawing.imagePath, drawing.rotation);
  }

  function toggleShadows(state) {
    self.renderShadows = state;
    var objects = self.canvas.getObjects();

    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        self.utils.setObjectSpecialStyle(objects[obj]);
      }
    }
    self.canvas.requestRenderAll();
  }

  function clearAnnotations() {
    self.processEvent.select = false;
    self.canvas.remove(...self.canvas.getObjects().concat());
    self.canvas.clear();
    self.canvas.setZoom(1);
    self.canvas.setDimensions({ width: 300, height: 150 });
    self.canvas.requestRenderAll();
    self.processEvent.select = true;
    self.callback({
      name: self.CALLBACK.unloadAnnotationsCallback,
      type: "notify",
      data: { notifyConnectedClient: false }
    });
  }

  function changeTool(tool) {
    self.changeMode({name:'Select'});
    if (tool.style) {
      self.changeToolProperties(tool.style);
    }

    if(self.runInProgress && self.tool && self.tool.name !== tool.name) {
      self.cancelRun(true); 
    }

    self.keys.manager.removeWatchHandler();
    self.tool = tool;
    if (tool.name === "connectedLine" || tool.name === "pointGroup" || tool.name === "linkedView") {
      self.runInProgress = true;
    }
    if (tool !== "") {
      self.canvas.isDrawingMode = false;
      self.utils.setCursors(self.CURSORS.activeTool, self.CURSORS.activeTool);
      self.runInProgress = true;
      disableAll();
    } else {
      self.utils.setCursors(self.CURSORS.default, self.CURSORS.hover);
      self.runInProgress = false;
      enableAll();
    }

    if (self.runInProgress) {
      self.canvas.fire(self.EVENTS.startRun, { tool: tool });
    }
  }

  function changeMode(mode) {
    self.canvas.fire(self.EVENTS.toggleCrosshair);

    self.canvas.fire('pan:cancelled');

    if (self.mode.name === mode.name) {
      self.mode.name = self.MODES.select;
    } else {
      self.mode.name = mode.name;
    }

    if (self.mode.name === "Auto Count" || self.mode.name.toLowerCase() === "reviewondrawing") {
      filterSearchResults();
    } else {
      showAnnotations();
    }

    if (self.mode.name === self.MODES.pan || self.mode.name === "Align" || self.mode.name === "Auto Count") {
      disableAll();
      self.utils.setCursors(self.CURSORS.default, self.CURSORS.default);
    } else if (self.mode.name === self.MODES.select && self.runInProgress) {
      self.utils.setCursors(self.CURSORS.activeTool, self.CURSORS.activeTool);
    } else {
      enableAll();
    }


  }

  function changeToolProperties(properties) {
    self.toolProperties.baseFill = self.toolProperties.fill = properties.fill;
    self.toolProperties.baseStroke = self.toolProperties.stroke = properties.stroke;
    self.toolProperties.baseVertexStroke = self.toolProperties.vertexStroke = properties.vertexStroke;
  }

  function updateAnnotationReview(object, properties) {
    if (object !== null && object !== undefined) {
      object.set({
        baseStroke: properties.stroke,
        baseVertexStroke: properties.vertexStroke,
        baseFill: properties.fill,
        strokeDashArray: properties.linePattern.strokeDashArray,
        baseStrokeDashArray: properties.linePattern.strokeDashArray,
        linePattern: properties.linePattern,
        strokeWidth: properties.strokeWidth,
        label: properties.label,
        text: properties.label,
        selectable: properties.selectable,
        fontSize: properties.fontSize,
        fontWeight: properties.fontWeight,
        fontFamily: properties.fontFamily,
        apprentice: properties.apprentice,
        counted: properties.counted,
        elevation: properties.elevation,
        adder: properties.adder,
        isoLength: properties.isoLength,
        detailScale: properties.detailScale,
        lineEnding: properties.lineEnding,
        version: self.annotationVersion,
        type: "circleReview"
      });

      self.utils.setObjectSpecialStyle(object);
      self.canvas.requestRenderAll();
    }
  }

  function updateAnnotationTakeoffId(object, takeoffId) {
    var objectsToSave = [];
    if ((object.groupId !== "" || object.groupId !== undefined) && self.groupMode === true) {
      var objects = self.canvas.getObjects();

      for (var obj in objects) {
        if (objects.hasOwnProperty(obj)) {
          if (objects[obj].groupId === object.groupId) {
            objects[obj].set({
              takeoffId: takeoffId
            });

            self.utils.setObjectSpecialStyle(objects[obj]);

            objectsToSave.push(objects[obj]);
          }
        }
      }
    } else {
      object.set({
        takeoffId: takeoffId
      });

      self.utils.setObjectSpecialStyle(object);

      objectsToSave.push(object);
    }
    self.canvas.requestRenderAll();
    self.data.saveObjects(objectsToSave, { isNew: false, unCount: false, notify: true });
    self.bindObjectDecorations();
    objectsToSave.length = 0;
  }

  function clearAnnotationTakeoffId(takeoffId, groupId) {
    var objects = self.selectors.getObjectsByTakeoffId(takeoffId);

    var objectsToSave = [];

    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (groupId === undefined || groupId.toLowerCase() === objects[obj].groupId.toLowerCase() || groupId === "") {
          objects[obj].set({
            takeoffId: "",
            locked: false
          });

          self.utils.setObjectSpecialStyle(objects[obj]);

          objectsToSave.push(objects[obj]);
        }
      }
    }

    self.canvas.requestRenderAll();
    self.data.saveObjects(objectsToSave, { isNew: false, unCount: false, notify: true });
    self.bindObjectDecorations();
    objectsToSave.length = 0;
  }

  function updateAnnotationCountedByGroupId(groupId, isCounted) {
    var objectsToSave = [];

    var objects = self.canvas.getObjects();

    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (objects[obj].groupId.toLowerCase() === groupId.toLowerCase()) {
          objects[obj].set({
            counted: isCounted
          });

          self.utils.setObjectSpecialStyle(objects[obj]);

          objectsToSave.push(objects[obj]);
        }
      }
    }

    self.canvas.requestRenderAll();
    self.data.saveObjects(objectsToSave, { isNew: false, unCount: false, notify: true });
    self.bindObjectDecorations();
    objectsToSave.length = 0;
  }

  function updateObjectStyle(properties) {
    var objectGroup;
    var objectsToSave = [];
    if (properties.groupId) {
      objectGroup = self.selectors.getObjectGroup(properties.groupId);
    }
    for (var obj in objectGroup) {
      if (objectGroup.hasOwnProperty(obj)) {
        objectGroup[obj].set({
          baseStroke: properties.baseStroke,
          baseVertexStroke: properties.baseVertexStroke,
          baseFill: properties.baseFill,
          strokeDashArray: properties.baseStrokeDashArray,
          baseStrokeDashArray: properties.baseStrokeDashArray,
          strokeWidth: properties.strokeWidth,
          styleId: properties.styleId,
          layerId: properties.layerId
        });

        self.utils.setObjectSpecialStyle(objectGroup[obj]);

        objectGroup[obj].dirty = true;

        objectsToSave.push(objectGroup[obj]);
      }
    }

    self.canvas.requestRenderAll();
    self.data.saveObjects(objectsToSave, { isNew: false, unCount: false, notify: true, context: null });
    self.bindObjectDecorations();
    objectsToSave.length = 0;
  }

  function updateObjectText(properties) {
    var objectGroup;
    var objectsToSave = [];
    if (properties.groupId) {
      objectGroup = self.selectors.getObjectGroup(properties.groupId);
    }
    for (var obj in objectGroup) {
      if (objectGroup.hasOwnProperty(obj)) {
        objectGroup[obj].set({
          fontSize: properties.fontSize,
          fontFamily: properties.fontFamily,
          text: properties.text
        });

        self.utils.setObjectSpecialStyle(objectGroup[obj]);

        objectGroup[obj].dirty = true;

        objectsToSave.push(objectGroup[obj]);
      }
    }

    self.canvas.requestRenderAll();
    self.data.saveObjects(objectsToSave, { isNew: false, unCount: false, notify: true, context: null });
    self.bindObjectDecorations();
    objectsToSave.length = 0;
  }

  function updateObjectTakeoff(properties) {
    var object;
    var objectsToSave = [];
    if (properties.targetId) {
      object = self.selectors.getAnnotationById(properties.targetId);
    }

    if (object) {
      object.set({
        takeoffItem: properties.takeoffItem,
        counted: properties.counted,
        adder: properties.adder,
        elevation: properties.elevation,
        length: properties.length,
        isIsometric: properties.isIsometric
      });
      self.utils.setObjectSpecialStyle(object);

      object.dirty = true;
      objectsToSave.push(object);
    }

    self.canvas.requestRenderAll();
    self.data.saveObjects(objectsToSave, { isNew: false, unCount: false, notify: true, context: null });
    self.bindObjectDecorations();
    objectsToSave.length = 0;
  }

  function convertSVGStringToObject(svgString) {
    fabric.loadSVGFromString(svgString, function(objects, options) {
      var obj = fabric.util.groupSVGElements(objects, options);
      self.canvas.add(obj).requestRenderAll();
    });
  }

  function changeReviewAnnotationZOrder(objects) {
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        self.canvas.bringToFront(objects[obj]);
      }
    }
  }

  //TODO: update with utils and better get by group
  function changeAnnotationZOrder(object, direction) {
    // direction = 'forward, backward, front, back'
    // move the annotation up or down depending on the supplied direction

    // if object belongs to a group, get each object in the group and update it with the same z-order.
    // resave the object(s) to the database TODO: save doesn't appear to persist, I think fabric gives them new zorders when theyre rendered from the json
    var objectsToSave = [];
    if (object.groupId !== "" && object.groupId !== undefined && object.groupId !== "") {
      var objects = self.canvas.getObjects();

      for (var obj in objects) {
        if (objects.hasOwnProperty(obj)) {
          if (objects[obj].groupId === object.groupId) {
            switch (direction) {
              case "forward":
                self.canvas.bringForward(objects[obj]);
                break;
              case "backward":
                self.canvas.sendBackwards(objects[obj]);
                break;
              case "front":
                self.canvas.bringToFront(objects[obj]);
                break;
              case "back":
                self.canvas.sendToBack(objects[obj]);
                break;
              default:
                return; // do nothing if no direction supplied
            }
            objectsToSave.push(objects[obj]);
          }
        }
      }
    } else {
      // move zorder
      switch (direction) {
        case "forward":
          self.canvas.bringForward(object);
          break;
        case "backward":
          self.canvas.sendBackwards(object);
          break;
        case "front":
          self.canvas.bringToFront(object);
          break;
        case "back":
          self.canvas.sendToBack(object);
          break;
        default:
          return; // do nothing if no direction supplied
      }
      objectsToSave.push(object);
    }

    self.data.saveObjects(objectsToSave, { isNew: false, unCount: false, notify: false, context: null });

    objectsToSave.length = 0;
  }

  function hideAnnotations() {
    var objects = self.canvas.getObjects();
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        objects[obj].set({ visible: false });
        if (objects[obj].decorations) objects[obj].showDecorations(false);
      }
    }
    self.canvas.requestRenderAll();
  }

  function hideAnnotationsByTakeoffId(takeoffIds) {
    var resultsToSave = [];
    var objects = self.canvas.getObjects();
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (objects[obj].takeoffId) {
          _.filter(objects, function(c) {
            if (c) {
              if (takeoffIds.indexOf(c.takeoffId) !== -1) {
                c.set({ visible: false, hidden: true });
                if (c.decorations) c.showDecorations(false);
                resultsToSave.push(c);
              }
            }
          });
        }
      }
    }
    self.data.saveObjects(resultsToSave, { isNew: false, unCount: false, notify: true, context: null });
    self.canvas.requestRenderAll();
  }

  function showAnnotationsByTakeoffId(takeoffIds) {
    var resultsToSave = [];
    var objects = self.canvas.getObjects();
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (_.includes(takeoffIds, objects[obj].takeoffId)) {
          objects[obj].set({ visible: true, hidden: false });
          if (objects[obj].decorations) objects[obj].showDecorations(true);
          resultsToSave.push(objects[obj]);
        }
      }
    }
    self.data.saveObjects(resultsToSave, { isNew: false, unCount: false, notify: true, context: null });
    self.canvas.requestRenderAll();
  }

  function filterCanvas(filter) {
    if(filter){
          self.filters.filterByProperty(filter.property, [filter.key], true);
    }
    else{
      self.filters.showAll();
    }


  }

  function filterSearchResults() {
    var objects = self.canvas.getObjects();
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (objects[obj].groupType !== "searchResults" && objects[obj].type !== "rectangleWorkspace") {
          objects[obj].set({ visible: false });
        }
      }
    }
    self.canvas.requestRenderAll();
  }

  function hideTakeoff() {
    var objects = self.canvas.getObjects();
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (objects[obj].type !== "rectangleWorkspace") {
          objects[obj].set({ visible: false });
          if (objects[obj].decorations) objects[obj].showDecorations(false);
        }
      }
    }
    self.canvas.requestRenderAll();
  }

  function showAnnotations() {
    if (!self.reviewOnDrawingInProgress) {
      var objects = self.canvas.getObjects();
      for (var obj in objects) {
        if (objects.hasOwnProperty(obj)) {
          if (objects[obj].hidden !== true) {
            objects[obj].set({ visible: true });
            if (objects[obj].decorations) objects[obj].showDecorations(true);
          }
          if (objects[obj].groupType === "searchBox") {
            self.canvas.remove(objects[obj]);
          }
        }
      }
      self.canvas.requestRenderAll();
    }
  }

  function disableAll() {
    self.canvas.selection = false;
    self.readOnly = true;
    self.selection = false;
    var objects = self.canvas.getObjects();
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        objects[obj].set({
          selectable: false,
          hasControls: false,
          hasBorders: false
        });
      }
    }
    self.canvas.requestRenderAll();
  }

  function disableByGroupType(groupType, renderCanvas) {
    var objects = self.canvas.getObjects();
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (objects[obj].groupType === groupType) {
          objects[obj].set({
            selectable: false,
            hasControls: false,
            hasBorders: false,
            locked: true
          });
        }
      }
    }
    if (renderCanvas) self.canvas.requestRenderAll();
  }

  function disableAllTakeoff(renderCanvas) {
    var objects = self.canvas.getObjects();
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (objects[obj].takeoffId !== "" && objects[obj].takeoffId !== null) {
          objects[obj].set({
            selectable: false,
            hasControls: false,
            hasBorders: false,
            locked: true
          });
        }
      }
    }
    if (renderCanvas) self.canvas.requestRenderAll();
  }

  function enableAllTakeoff() {
    var objects = self.canvas.getObjects();
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (objects[obj].takeoffId !== "" && objects[obj].takeoffId !== null) {
          objects[obj].set({
            locked: false
          });
          self.utils.setObjectSelectionBehavior(objects[obj]);
        }
      }
    }
    self.canvas.requestRenderAll();
  }

  function disableAllExcept(groupId) {
    self.selection = false;
    var objects = self.canvas.getObjects();
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (objects[obj].groupId && objects[obj].groupId.toLowerCase() !== groupId.toLowerCase()) {
          objects[obj].set({
            selectable: false,
            hasControls: false,
            hasBorders: false,
            locked: true
          });
        }
      }
    }
    self.canvas.requestRenderAll();
  }

  function enableAll() {
    self.canvas.selection = true;
    self.readOnly = false;
    self.selection = true;
    var objects = self.canvas.getObjects();
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        self.utils.setObjectSelectionBehavior(objects[obj]);
      }
    }
    self.canvas.requestRenderAll();
  }

  function clearSelection() {
    self.selection = false;
    self.canvas.discardActiveObject();
    self.utils.deselectObjectsByGroup(self.activeSelectionGroupId);

    self.canvas.requestRenderAll();
  }

  function resetTools() {
    self.utils.resetActiveTool();
  }

  function resetZoom() {
    self.canvas.setZoom(1);
    self.canvas.requestRenderAll();
  }
  function changeZoom(step) {
    if (step > 0) {
      zoom = self.canvas.getZoom() * step;
    } else {
      zoom = self.canvas.getZoom() / step;
    }

    if (step == 0) {
      zoom = 1;
    }


    zoom = Math.abs(zoom);

    if (zoom > 5) zoom = 5;
    if (zoom < 0.1) zoom = 0.1;

    let point = new fabric.Point(self.canvas.width / 2, self.canvas.height / 2);

    self.canvas.zoomToPoint(point, zoom);
    self.canvas.requestRenderAll();
  }
  function zoomOut(step) {
    self.canvas.setZoom(1);
  }

  function setPosition(settings) {
    if (settings.scale !== self.canvasSettings.scale || !settings.loaded) self.canvas.setZoom(settings.scale);

    var delta = new fabric.Point(-settings.x, -settings.y);
    self.canvas.absolutePan(delta);

    self.canvasSettings = {
      width: settings.width,
      height: settings.height,
      scale: settings.scale,
      x: settings.x,
      y: settings.y,
      xr: settings.xr,
      xy: settings.yr
    };

    self.canvas.requestRenderAll();
  }

  function setCrosshairMode(active) {
    //  self.crosshairMode = active;
  }

  function setIsoMode(isIsoMode) {
    self.isIsoMode = isIsoMode;
  }

  function setPolarMode(polarMode) {
    self.polarMode = polarMode;
  }

  function getCurrentRun() {
    //  self.getCurrentRunCallBack();
    //self.callback({ name: self.CALLBACK.getCurrentRunCallBack, type: "notify", data: { currentRun: self.currentRun } });
    return self.currentRun;
  }

  function endRun(continueRun) {
    self.changeMode({name:'Select'});
    self.canvas.fire(self.EVENTS.endRun, { continueRun: continueRun });
  }

  function sendElevationChange(elevation) {
    self.canvas.fire(self.EVENTS.setElevation, { elevation: elevation });
  }

  function deleteAnnotation(deleteObject, removeGroup) {
    self.data.deleteObject(deleteObject, { removeGroup: removeGroup });
  }

  function removeReviewAnnotations(reviewGroupId) {
    self.reviewOnDrawingInProgress = false;
    self.data.deleteTemporaryObjects(reviewGroupId);
    self.canvas.requestRenderAll();
  }

  function deleteAnnotationById(annotationId) {
    var anno = self.selectors.getAnnotationById(annotationId);
    if (anno) deleteAnnotation(anno, true);
  }

  function deleteByTakeoffId(takeoffId) {
    var takeoff = self.selectors.getObjectsByTakeoffId(takeoffId);
    if (takeoff.length > 0) deleteAnnotation(takeoff[0], true);
  }

  function cancelRun(isExternal) {
    self.callback({ name: self.CALLBACK.closeContextMenuCallBack, type: "notify", data: {} });
    self.canvas.fire(self.EVENTS.cancelRun, isExternal);
  }

  function setUoMList(uomList) {
    self.uomList = uomList;
  }

  function calibrateScaleMode(knownLength) {
    self.knownLength = knownLength;
    self.calibratingScale = true;
  }
  function setCalibrateKnownLength(knownLength) {
    self.knownLength = knownLength;
    self.canvas.fire(self.EVENTS.calculateCalibration);
  }
  function cleanupCalibration() {
    self.canvas.fire(self.EVENTS.cleanupCalibration);
  }

  function setDrawingScale(scale) {
    if (scale) {
      self.SCALEMULTIPLIER = self.calculate.scaleMultiplier(scale);
      self.DRAWINGSCALE = scale;
    }
  }

  function setDrawingRotation(rotation) {
    if (rotation) {
      self.canvas.backgroundImage.setAngle(rotation);
    }
  }

  function setGroupMode(groupMode) {
    self.groupMode = groupMode;
  }

  function selectObjectsByGroupId(groupId, isExternal) {
    self.canvas.discardActiveObject();
    var group = self.utils.selectObjectsByGroup(groupId);

    self.canvas.requestRenderAll();
    self.callback({
      name: self.CALLBACK.objectsSelectedCallBack,
      type: "notify",
      data: { group: group, isExternal: isExternal }
    });
  }

  function selectObjectsByTakeoffId(takeoffId, isExternal) {
    self.canvas.discardActiveObject();
    var group = self.utils.selectObjectsByTakeoff(takeoffId);

    self.canvas.requestRenderAll();
    self.callback({
      name: self.CALLBACK.objectsSelectedCallBack,
      type: "notify",
      data: { group: group, isExternal: isExternal }
    });
  }

  function selectAllObjectsByTakeoffId(takeoffIds, isExternal) {
    self.canvas.discardActiveObject();
    var allTakeoff = [];
    for (var i = 0; i < takeoffIds.length; i++) {
      var group = self.utils.selectObjectsByTakeoff(takeoffIds[i]);

      allTakeoff = allTakeoff.concat(group);
    }
    self.canvas.requestRenderAll();
    self.callback({
      name: self.CALLBACK.objectsSelectedCallBack,
      type: "notify",
      data: { group: allTakeoff, isExternal: isExternal }
    });
  }

  function getObjectsByTakeoffId(takeoffId) {
    return self.selectors.getObjectsByTakeoffId(takeoffId);
  }

  function getAllCountedTakeoffByGroupType(type) {
    return self.selectors.getAllCountedTakeoffByGroupTypes(type);
  }

  function setBackgroundImage(imageUrl, rotation) {
    var center = self.canvas.getCenter();

    self.canvas.setBackgroundImage(imageUrl, setInitialDimensions.bind(self.viewport), {
      top: center.top,
      left: center.left,
      stroke: "red",
      originX: "center",
      originY: "center",
      angle: rotation
    });
    self.canvas.calcOffset();
  }

  function drawTestShape(testShapes) {
    self.canvas.loadFromJSON(testShapes, self.canvas.renderAll.bind(self.canvas));
    self.callback({
      name: "annotationsLoadedCallback",
      type: "notify",
      data: { notifyConnectedClient: false }
    });
  }

  function drawPaths(paths) {
    for (var obj in paths) {
      if (paths.hasOwnProperty(obj)) {
        var newPath = new fabric.Path(paths[obj].Data, {
          fill: "red",
          stroke: "red",
          strokeWidth: 5,
          transformMatrix: paths[obj].Transform
        });

        self.canvas.add(newPath);
      }
    }
    self.canvas.requestRenderAll();
  }

  function drawSearchResults(results, shape, options, searchId) {
    options.searchId = searchId;
    options.groupId = self.utils.generateGuid();
    options.groupType = "searchResults";
    options.baseFill = options.fill;
    options.baseStroke = options.stroke;
    options.baseVertexStroke = options.stroke;
    options.vertexStroke = options.stroke;
    options.ordinal = 0;
    options.version = self.annotationVersion;
    var resultsToSave = [];

    for (var obj in results) {
      if (results.hasOwnProperty(obj)) {
        // compute x and y from results x and y offset

        if (options.ignoreCounted && results[obj].hasExisting) {
          //do nothing
        } else if (results[obj].selected === true) {
          var x, y;

          //if this is a secondary change x and y to parent
          if (results[obj].parentCenterX !== 0.0 && results[obj].parentCenterY !== 0.0) {
            x = results[obj].parentCenterX;
            y = results[obj].parentCenterY;
          } else {
            x = results[obj].centerX;
            y = results[obj].centerY;
          }

          var coord = self.calculate.originOffsetFlipY(x, y);
          options.left = coord.x;
          options.top = coord.y;
          options.width = 15;
          options.height = 15;
          options.radius = 3;
          options.ordinal += 1;
          // build a new shape and add to canvas for each object in results
          var newShape = getShape(shape, options);
          self.utils.setObjectSpecialStyle(newShape);
          self.canvas.add(newShape);
          resultsToSave.push(newShape);
        }
      }
    }

    self.canvas.requestRenderAll();

    if (resultsToSave.length > 0) self.data.saveObjects(resultsToSave, { isNew: true, unCount: false, notify: true, context: null });

    resultsToSave.length = 0;

    function getShape(shape, options) {
      switch (shape.name) {
        case "circle":
        case "Circle":
          return self.objects.buildCircle(options, options.left, options.top, null, null);
        case "rectangle":
        case "Rectangle":
          return self.objects.buildRectangle(options, options.top, options.left, options.width, options.height);
        default:
          return self.objects.buildCircle(options, options.left, options.top, null, null);
      }
    }
  }

  function drawReviewResults(results, shape, options, searchId) {
    self.reviewOnDrawingInProgress = true;
    options.searchId = searchId;
    options.groupId = searchId; //for use downstream
    options.groupType = "searchResults";
    options.baseStroke = null;
    options.baseVertexStroke = null;
    options.stroke = "rgba(0,0,0,0.4)";
    options.vertexStroke = "rgba(0,0,0,0.4)";
    options.ordinal = 0;
    options.version = self.annotationVersion;

    var reviewAnnotations = [];
    for (var obj in results) {
      if (results.hasOwnProperty(obj)) {
        if (options.ignoreCounted && results[obj].hasExisting) {
          options.baseFill = "rgba(255,255,0,0.4)"; //yellow
          options.selected = false;
        } else if (results[obj].selected === true) {
          options.baseFill = "rgba(0,255,0,0.4)"; //green
          options.selected = true;
        } else {
          // color red
          options.baseFill = "rgba(255,0,0,0.4)"; //red
          options.selected = false;
        }
        var x, y;

        //if this is a secondary change x and y to parent
        if (results[obj].parentCenterX !== 0.0 && results[obj].parentCenterY !== 0.0) {
          x = results[obj].parentCenterX;
          y = results[obj].parentCenterY;
        } else {
          x = results[obj].centerX;
          y = results[obj].centerY;
        }

        var coord = self.calculate.originOffsetFlipY(x, y);
        options.left = coord.x;
        options.top = coord.y;
        options.width = results[obj].width;
        options.height = results[obj].height;
        options.radius = options.height > options.width ? options.height : options.width;
        options.ordinal += 1;
        // build a new shape and add to canvas for each object in results
        var newShape = self.objects.buildCircleForReview(options, options.left, options.top, options.radius);
        newShape.reviewCircle = true;
        self.utils.setObjectSpecialStyle(newShape);
        self.utils.setObjectSelectionBehavior(newShape);
        self.canvas.add(newShape);
        newShape.className = results[obj].className;
        reviewAnnotations.push(newShape);
      }
    }
    changeReviewAnnotationZOrder(reviewAnnotations);
    self.canvas.requestRenderAll();

    self.callback({ name: self.CALLBACK.reviewAnnotationsDrawnCallback, type: "notify", data: { reviewAnnotations: reviewAnnotations } });
  }

  function getObjectsByGroupId(groupId) {
    return self.selectors.getObjectGroup(groupId);
  }

  function svgExport() {
    const objects = self.canvas.getObjects();
    self.utils.cloneObjects(objects).then(clones => {
      if (!Array.isArray(clones) || clones.length < 1) {
        return;
      }

      const group = new fabric.Group(clones);
      const svg = group.toSVG();

      self.callback({
        name: self.CALLBACK.svgExportedCallback,
        type: 'notify',
        data: {svg},
      });
    });
  }

  return self;
})(MEPCanvas || {});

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

var MEPCanvas = (function(self) {
  /** Numerical calculation functions
   * Common canvas math goes in here
   * magnitudeBetweenPoints
   * lineCenterPoint
   * circleOffsetPoint
   * lineLength
   * scaledLineLength
   * lineAngle
   * polygonArea
   * polygonPerimeter
   * rectangleDimensions
   * rectanglePerimeterAndArea
   * circleDimensions
   * angleFromHorizontal
   * roundDecimal
   * scaleMultiplier
   * originOffsetFlipY
   * originOffsetCenterToTopLeft
   * calculatePolarAngle
   */

  self.calculate = {
    magnitudeBetweenPoints: function(x1, y1, x2, y2) {
      return Math.sqrt(Math.pow(x1 - x2, 2) + Math.pow(y1 - y2, 2));
    },

    lineCenterPoint: function(x1, y1, x2, y2) {
      var point = { x: 0, y: 0 };

      point.x = (x1 + x2) / 2;
      point.y = (y1 + y2) / 2;

      return point;
    },

    circleOffsetPoint: function(left, top, radius, offset, position) {
      var point = { x: 0, y: 0 };

      switch (position) {
        case "top":
          point.x = left;
          point.y = top - radius - offset;
          break;
        case "top-left":
          point.x = left - radius - offset;
          point.y = top - radius - offset;
          break;
        case "top-right":
          point.x = left + radius + offset;
          point.y = top - radius - offset;
          break;
        case "left":
          point.x = left - radius - offset;
          point.y = top;
          break;
        case "right":
          point.x = left + radius + offset;
          point.y = top;
          break;
        case "bottom":
          point.x = left;
          point.y = top + radius + offset;
          break;
        case "bottom-right":
          point.x = left + radius + offset;
          point.y = top + radius + offset;
          break;
        case "bottom-left":
          point.x = left - radius - offset;
          point.y = top + radius + offset;
          break;
        case "center":
          point.x = left;
          point.y = top;
          break;
        default:
          point.x = left + radius + offset;
          point.y = top - radius - offset;
      }
      return point;
    },

    lineLength: function(x1, y1, x2, y2) {
      var length = Math.sqrt(Math.pow(x2 * 1 - x1 * 1, 2) + Math.pow(y2 * 1 - y1 * 1, 2));
      length = Math.round(length * 10000) / 10000;
      return length;
    },

    scaledLineLength: function(line) {
      var lineLength, lineRawLength;
      if (!line.isIsometric) {
        lineRawLength = self.calculate.lineLength(line.x1, line.y1, line.x2, line.y2);
        if (line.detailScaleMultiplier) {
          lineLength = lineRawLength * line.detailScaleMultiplier;
        } else {
          lineLength = lineRawLength * self.SCALEMULTIPLIER;
        }
        lineLength = Math.round(lineLength * 1e2) / 1e2;
      } else {
        lineRawLength = 0;
        lineLength = 0;
      }
      return { length: lineLength, rawLength: lineRawLength };
    },

    lineAngle: function(x1, y1, x2, y2) {
      var angle,
        x,
        y = 0;

      x = x2 - x1;
      y = y2 - y1;

      if (x === 0) {
        angle = y === 0 ? 0 : y > 0 ? Math.PI / 2 : (Math.PI * 3) / 2;
      } else if (y === 0) {
        angle = x > 0 ? 0 : Math.PI;
      } else {
        angle = x < 0 ? Math.atan(y / x) + Math.PI : y < 0 ? Math.atan(y / x) + 2 * Math.PI : Math.atan(y / x);
      }

      return (angle * 180) / Math.PI;
    },

    polygonArea: function(polygon) {
      // http://www.wikihow.com/Calculate-the-Area-of-a-Polygon

      //think we need to translate points
      var polygonCenter = polygon.getCenterPoint();

      var translatedPoints = polygon.get("points").map(function(p) {
        return {
          x: polygonCenter.x + p.x,
          y: polygonCenter.y + p.y
        };
      });

      // create array of x and y points, we get this for free
      // add first point to the end

      var calcPoints = translatedPoints;
      calcPoints.push(translatedPoints[0]);
      var sum1 = 0;
      var sum2 = 0;
      var area = 0;
      // Multiply the x coordinate of each vertex by the y coordinate of the next vertex. Add the results.
      // Multiply the y coordinate of each vertex by the x coordinate of the next vertex.
      for (var i = 0; i < calcPoints.length - 1; i++) {
        var p1 = calcPoints[i];
        var p2 = calcPoints[i + 1];
        sum1 += p1.x * p2.y;
        sum2 += p1.y * p2.x;
      }

      // Subtract the sum of the second products from the sum of the first products.
      // Divide this difference by 2 to get the area of the polygon
      area = sum1 - sum2;
      area = area / 2;

      // not sure why but multiplying the area by the scale multiplier twice gets the correct answer,
      // someone that's better at math should look at
      if (polygon.detailScaleMultiplier !== null && polygon.detailScaleMultiplier !== undefined) {
        area = area * polygon.detailScaleMultiplier;
        area = area * polygon.detailScaleMultiplier;
      } else {
        area = area * self.SCALEMULTIPLIER;
        area = area * self.SCALEMULTIPLIER;
      }

      area = Math.round(area * 10000) / 10000;
      area = Math.abs(area);
      polygon.area = area;

      // render the area text on the object
      // TODO convert to decoration object
      // if (self.DRAWINGSCALE.scaleType !== 'NoScale') {
      //     self.polygonAreaText.set({ left: polygonCenter.x + 25, top: polygonCenter.y + 25, text: 'Area: ' + area + self.DRAWINGSCALE.drawingUoM.abbreviation });
      //     //self.polygonAreaText.setText('Area: ' + area + self.DRAWINGSCALE.drawingUoM.abbreviation);
      //     self.canvas.add(self.polygonAreaText);
      // }
    },

    polygonPerimeter: function(polygon) {
      var polygonCenter = polygon.getCenterPoint();
      var rawLength = 0;
      var calcLength = 0;

      for (var i = 0; i < polygon.points.length - 1; i++) {
        var p1 = polygon.points[i];
        var p2 = polygon.points[i + 1];
        rawLength += Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
      }

      // calc first point to last point
      rawLength += Math.sqrt(Math.pow(polygon.points[polygon.points.length - 1].x - polygon.points[0].x, 2) + Math.pow(polygon.points[polygon.points.length - 1].y - polygon.points[0].y, 2));

      if (polygon.detailScaleMultiplier) {
        calcLength = rawLength * polygon.detailScaleMultiplier;
      } else {
        calcLength = rawLength * self.SCALEMULTIPLIER;
      }

      calcLength = Math.round(calcLength * 10000) / 10000;

      polygon.rawLength = rawLength;
      polygon.length = calcLength;

      // render the area text on the object
      // TODO move to decoration
      // if (self.DRAWINGSCALE.scaleType !== 'NoScale') {
      //     self.polygonLengthText.set({ left: polygonCenter.x, top: polygonCenter.y, text: 'Perimeter: ' + calcLength + self.DRAWINGSCALE.drawingUoM.abbreviation });
      //    // self.polygonLengthText.setText('Perimeter: ' + calcLength + self.DRAWINGSCALE.drawingUoM.abbreviation);
      //     self.canvas.add(self.polygonLengthText);
      // }
    },
    //this is a bad function, it sets properties when it should just return area and length(perimeter)
    rectangleDimensions: function(rectangle, width, height) {
      var multiplier = self.SCALEMULTIPLIER;

      if (rectangle.detailScaleMultiplier) {
        multiplier = rectangle.detailScaleMultiplier;
      }
      var scaledWidth = width * multiplier;
      var scaledHeight = height * multiplier;

      var rawLength = scaledWidth * 2 + scaledHeight * 2;
      var calcLength = Math.round(rawLength * 1e2) / 1e2;

      var area = scaledWidth * scaledHeight;

      area = Math.round(area * 1e2) / 1e2;
      rectangle
        .set("width", width)
        .set("height", height)
        .set("scaleX", self.scale)
        .set("scaleY", self.scale)
        .set("rawLength", rawLength)
        .set("length", calcLength)
        .set("area", area);
    },
    //this is slightly better it just returns the values, I combined permiter and area since the calculations are so similar it seemed silly to recalc scaled properties everytime
    rectanglePerimeterAndArea: function(width, height, detailScaleMultiplier) {
      var multiplier = self.SCALEMULTIPLIER;

      if (detailScaleMultiplier) {
        multiplier = detailScaleMultiplier;
      }
      var scaledWidth = width * multiplier;
      var scaledHeight = height * multiplier;
      var area = scaledWidth * scaledHeight;
      var rawLength = scaledWidth * 2 + scaledHeight * 2;
      var calcLength = Math.round(rawLength * 1e2) / 1e2;
      var perimeter = { rawLength: rawLength, calcLength: calcLength, area: area };
      return perimeter;
    },

    circleDimensions: function(circle, radius) {
      var multiplier = self.SCALEMULTIPLIER;
      if (circle.detailScaleMultiplier) {
        multiplier = circle.detailScaleMultiplier;
      }

      var rawLength = 2 * Math.PI * radius;
      var calcLength = rawLength * multiplier;
      calcLength = Math.round(calcLength * 10000) / 10000;

      var area = Math.PI * Math.pow(radius, 2);

      area = area * multiplier;
      area = area * multiplier;
      area = Math.round(area * 1e2) / 1e2;
      circle
        .set("radius", radius)
        .set("rawLength", rawLength)
        .set("length", calcLength)
        .set("area", area);
    },

    angleFromHorizontal: function(x, y) {
      // Avoid divide by 0
      if (x === 0) {
        if (y >= 0) {
          return Math.PI * 0.5;
        } else {
          return Math.PI * 1.5;
        }
      }
      if (y === 0) {
        if (x >= 0) {
          return 0;
        } else {
          return Math.PI;
        }
      }

      var quadrant, opposite, adjacent;
      if (y >= 0) {
        if (x >= 0) {
          quadrant = 0;
          opposite = y;
          adjacent = x;
        } else {
          quadrant = 0.5;
          opposite = x;
          adjacent = y;
        }
      } else {
        if (x < 0) {
          quadrant = 1;
          opposite = y;
          adjacent = x;
        } else {
          quadrant = 1.5;
          opposite = x;
          adjacent = y;
        }
      }

      return Math.abs(Math.atan(opposite / adjacent)) + quadrant * Math.PI;
    },

    // roundDecimal turns numbers into strings...
    roundDecimal: function(value) {
      value = +value;

      if (isNaN(value)) return NaN;

      // Shift
      value = value.toString().split("e");
      value = Math.round(+(value[0] + "e" + (value[1] ? +value[1] + 2 : 2)));

      // Shift back
      value = value.toString().split("e");
      return (+(value[0] + "e" + (value[1] ? +value[1] - 2 : -2))).toFixed(2);
    },

    scaleMultiplier: function(scale) {
      if (scale.scaleType !== "NoScale") {
        if (scale.drawingUoM.isMetric) {
          return parseFloat((scale.drawingLength / scale.screenLength / self.DRAWING_DPI) * self.CMMULTIPLIER);
        } else {
          return parseFloat(scale.drawingLength / scale.screenLength / self.DRAWING_DPI);
        }
      }
    },

    originOffsetFlipY: function(x, y) {
      var coords = {
        x: x,
        y: 0
      };

      coords.y = self.canvasSettings.height - y;
      return coords;
    },

    originOffsetCenterToTopLeft: function(x, y, width, height) {
      var coords = {
        x: x - width / 2,
        y: self.canvas.height - (y - height / 2)
      };

      return coords;
    },

    calculatePolarAngle: function(startX, startY, pointerx, pointery) {
      var x2 = pointerx - startX;
      var y2 = pointery - startY;

      //math up current angle
      var r = Math.sqrt(x2 * x2 + y2 * y2);
      var angle = (Math.atan2(y2, x2) / Math.PI) * 180;
      angle = (angle % 360) + 180;

      //snapAngles should be populated with the angles to stop at, this should be done prior to this step, when the user saves their userSettings
      if (!self.snapAngles) self.snapAngles = [0, 45, 90, 135, 180, 225, 270, 315, 360];

      //find closest angle from user defined settings or defaults
      angle = findClosestAngle(angle, self.snapAngles);

      //invert angle to account for origin
      angle -= 180;

      //math up the end x and y
      var cosx = r * Math.cos((angle * Math.PI) / 180);
      var sinx = r * Math.sin((angle * Math.PI) / 180);

      var endPoints = {
        x2: cosx + startX,
        y2: sinx + startY
      };
      return endPoints;

      //given number and array of numbers find closest match
      //not efficient, but also not large sample size
      function findClosestAngle(num, arr) {
        var curr = arr[0];
        var diff = Math.abs(num - curr);
        for (var val = 0; val < arr.length; val++) {
          var newdiff = Math.abs(num - arr[val]);
          if (newdiff < diff) {
            diff = newdiff;
            curr = arr[val];
          }
        }
        return curr;
      }
    }
  };

  return self;
})(MEPCanvas || {});

var MEPCanvas = (function(self) {
  /** Connections enables the you to connect one or more objects together
   * so that they move in tandem with each other
   * option mirror property allows two objects to move in tandem but with their orientations mirrored
   * To use:
   * pass the object you want to connect things too and an array of connection objects to self.connections.connect
   * object is a standard fabric object
   * connection is an array of connection objects 
   * [{ 
   *  attach: "start" | "end" what part of the line are we connecting too
   *  line: canvas line object, 
   *  mirror: true | false, will mirror the object below in orientation 
   *  mirrorObj: canvas object 
   *  }
   * ]
   * 
   * Example: 
   * var connections = [{ attach: "end", line: myFirstLine }, { attach: "start", line: mySecondLine }];
   *        self.connections.connect(myCircle, connections);
   * 
   * myCircle will now have the following methods updateConnections and removeConnection
   * call those methods to update the location of any connections on myCircle or remove the connection by id
   * 
   * connecting an object creates a connectionIds array that is serialized 
   * when saving the object self.bindConnectedObjects in canvas.manager.js uses these to reconnect objects on load
   * 
   * Functions:
   * connect
   * creates 2 new functions on the object
   * updateConnections call to update the position of any connected objects
   * removeConnection removes the connection by id
   */

  self.connections = {
    connect: function(object, connection) {
      object.connections = object.connections || [];
      object.connectionIds = object.connectionIds || [];

      object.connections = object.connections.concat(connection);

      const existingIdx = object.connectionIds.findIndex(x => x.lineId === connection[0].line.id);
      if (existingIdx < 0) {
        object.connectionIds = object.connectionIds.concat(processConnection(connection));
      }

      function processConnection(connection) {
        var connectionIds = [];
        connection.forEach(element => {
          var connectionId = {
            attach: element.attach,
            lineId: element.line.id,
            mirror: element.mirror,
            mirrorObjId: element.mirrorObj ? element.mirrorObj.id : null
          };

          connectionIds.push(connectionId);
        });

        return connectionIds;
      }

      object.updateConnections =
        object.updateConnections ||
        function(ignoreLength) {
          //ignore length calculations
          for (var idx in object.connections) {
            var left = object.left;
            var top = object.top;

            if (object.connections[idx].attach === "end") object.connections[idx].line.set({ x2: left, y2: top });
            else object.connections[idx].line.set({ x1: left, y1: top });

            object.connections[idx].line.setCoords();

            if (!ignoreLength) {
              var lineLengths = self.calculate.scaledLineLength(object.connections[idx].line);
              object.connections[idx].line.length = lineLengths.length;
              object.connections[idx].line.rawLength = lineLengths.rawLength;
            }

            if (object.connections[idx].mirror) {
              var line = object.connections[idx].line;
              var mirrorObj = object.connections[idx].mirrorObj;
              var angle = self.calculate.lineAngle(line.x1, line.y1, line.x2, line.y2);

              var angleAdj = object.type === "triangle" || mirrorObj.type === "triangle" ? 90 : 0;
              object.angle = angle + angleAdj;
              mirrorObj.angle = object.angle;
            }

            if (object.connections[idx].line.decorations) {
              object.connections[idx].line.updateDecorations(true);
              object.connections[idx].line.showDecorations(true);
            }
          }
        };

      object.removeConnection =
        object.removeConnection ||
        function(id) {
          object.connections = object.connections.filter(objs => objs.line.id !== id);
          object.connectionIds = object.connectionIds.filter(objs => objs.lineId !== id);
        };
    }
  };

  return self;
})(MEPCanvas || {});

var MEPCanvas = (function(self) {
  /**
   * data persistence functions
   * packages annotation data and passes it out of MEP.Canvas via call backs to angular for contacting the api.
   * TODO: delete needs revisting, it's fugly
   */
  self.data = {
    /**
     * Serializes fabricjs object into a format for saving in the database.
     * @param {objectToSerialize} the object to serialize.
     * @returns {objectToSerialze}  as a JSON object
     * returns new object with rawShape in json format
     */
    serializeObject: function(objectToSerialize) {
      if (objectToSerialize.id === undefined) {
        objectToSerialize.id = self.utils.generateGuid();
      }

      return {
        id: objectToSerialize.id,
        userId: objectToSerialize.userId,
        jobId: objectToSerialize.jobId,
        jobName: objectToSerialize.jobName,
        userName: objectToSerialize.userName,
        groupId: objectToSerialize.groupId,
        groupType: objectToSerialize.groupType,
        takeoffId: objectToSerialize.takeoffId,
        takeoffItem: objectToSerialize.takeoffItem,
        workspaceId: objectToSerialize.workspaceId,
        label: objectToSerialize.label,
        locked: objectToSerialize.locked,
        ordinal: objectToSerialize.ordinal,
        rawShape: JSON.stringify(objectToSerialize),
        type: objectToSerialize.type,
        apprentice: objectToSerialize.apprentice,
        counted: objectToSerialize.counted,
        elevation: objectToSerialize.elevation,
        adder: objectToSerialize.adder,
        isoLength: objectToSerialize.isoLength,
        length: objectToSerialize.length,
        rawLength: objectToSerialize.rawLength,
        detailScale: objectToSerialize.detailScale,
        area: objectToSerialize.area,
        isIsometric: objectToSerialize.isIsometric,
        hidden: objectToSerialize.hidden,
        baseStroke: objectToSerialize.baseStroke,
        baseVertexStroke: objectToSerialize.baseVertexStroke,
        baseFill: objectToSerialize.baseFill,
        baseStrokeDashArray: objectToSerialize.baseStrokeDashArray,
        styleId: objectToSerialize.styleId,
        layer: objectToSerialize.layer,
        layerId: objectToSerialize.layerId,
        industry: objectToSerialize.industry,
        multiDrawingLink: objectToSerialize.multiDrawingLink,
        linkedView: objectToSerialize.linkedView,
        searchId: objectToSerialize.searchId
        // connectionIds: objectToSerialize.connectionIds
      };
    },
    /**
     * Serializes all fabricjs objects into a format for saving in the database.
     * @param {objectsToSerialize} the object to serialize.
     * @returns {objectsToSerialze}  as a JSON object array
     * returns new objects with rawShape in json format
     */
    serializeAllObjects: function(objectsToSerialize) {
      let objects = [];
      for (var obj in objectsToSerialize) {
        var object = self.data.serializeObject(objectsToSerialize[obj]);
        objects.push(object);
      }
      return objects;
    },
    /**
     * Saves object to the database
     * @param {objectToSave} the object to serialize.
     * @param {options} isNew, unCount, notify, context, recalcOrdinal, runEnded.
     * returns new object with rawShape in json format
     */
    //options: isNew, unCount, notify, context, recalcOrdinal, runEnded
    saveObject: function(objectToSave, options) {
      var objectsToSave = [];
      objectsToSave.push(objectToSave);
      self.data.saveObjects(objectsToSave, options);
    },

    /**
     * Saves objects to the database
     * @param {objectToSave} the object to serialize.
     * @param {options} isNew, unCount, notify, context, recalcOrdinal, runEnded.
     * returns new object with rawShape in json format
     */

    saveObjects: function(objectsToSave, options) {
      var objects = [];
      var groupCount = self.utils.getObjectGroupCounts(objectsToSave);
      for (var obj in objectsToSave) {
        if (objectsToSave.hasOwnProperty(obj)) {
          //TODO rethink adding extra behavior to save functions, it could introduce unexpected results
          var hasShadow = false;
          if (options.unCount) {
            objectsToSave[obj].counted = false;
            groupCount.countedCount--;
            self.utils.setObjectSpecialStyle(objectsToSave[obj]);
          }
          if (objectsToSave[obj].shadow) {
            objectsToSave[obj].set('shadow', null);
            hasShadow = true;
          }
          if (objectsToSave[obj].groupId === undefined) {
            objectsToSave[obj].groupId = self.utils.generateGuid();
          }

          if (options.recalcOrdinal) {
            objectsToSave[obj].ordinal = +obj + 1;
          }

          //if object is a multidrawing link we need to update the counts to update the related drawings annotation in the api
          if (objectsToSave[obj].multiDrawingLink) {
            objectsToSave[obj].multiDrawingLink.thisLength = groupCount.countedLength;
            objectsToSave[obj].multiDrawingLink.thisCount = groupCount.countedCount;
            var storedDrawingCounts = objectsToSave[obj].multiDrawingLink.allCounts;
            for (var obj2 in storedDrawingCounts) {
              if (storedDrawingCounts.hasOwnProperty(obj2)) {
                if (storedDrawingCounts[obj2].revisionId === objectsToSave[obj].drawingId) {
                  storedDrawingCounts[obj2].length = groupCount.countedLength;
                  storedDrawingCounts[obj2].count = groupCount.countedCount;
                  storedDrawingCounts[obj2].segment = groupCount.countedSegments;
                }
              }
            }
          }

          var object = self.data.serializeObject(objectsToSave[obj]);

          objects.push(object);
          //  objects.push(objectsToSave[obj]);

          if (self.renderShadows && hasShadow) objectsToSave[obj].set('shadow', new fabric.Shadow(self.utils.drawShadow(self.UNLINKED_SHADOW)));
        }
      }
      // prevent null saves
      if (objects.length > 0) self.callback({ name: self.CALLBACK.saveAnnotationsCallBack, type: "data", action: "save", data: { objects: objects, options: options, groupCount: groupCount } });
    },

    /**
     * Save objects of a specific group to the database
     * @param {objectToSave} the object to determine the group to be saved.
     * @param {options} isNew, unCount, notify, context, recalcOrdinal, runEnded.
     * returns new object with rawShape in json format
     */
    saveGroupByObject: function(objectToSave, options) {
      var objectsToSave = self.selectors.getObjectGroup(objectToSave.groupId);
      self.data.saveObjects(objectsToSave, options);
      objectsToSave.length = 0;
    },

    /**
     * Delete a group of temporary (not persisted) objects by groupId.
     * @param {groupId} group id.
     */
    deleteTemporaryObjects: function(groupId) {
      var objectsToDelete = self.selectors.getObjectGroup(groupId);
      for (var obj in objectsToDelete) {
        if (objectsToDelete.hasOwnProperty(obj)) {
          if (objectsToDelete[obj].crossPoints !== undefined) {
            self.utils.destroyObject(objectsToDelete[obj].crossPoints.line1);
            self.utils.destroyObject(objectsToDelete[obj].crossPoints.line2);
          }

          self.utils.destroyObject(objectsToDelete[obj]);
        }
      }
    },

    /**
     * Deletes an object and optional object group.
     * @param {object} object to delete.
     * @param {options} object with parameters removeGroup bool to indicate removing entire object group. hardDelete: bool passed to callback to flag object for full delete in db
     */
    deleteObject: function(object, options) {
      //helper functions for deleteObject
      function deleteObjectLines(object) {
        var objectGroup = self.selectors.getObjectGroup(object.groupId);
        if (object.connectionIds.length === 1) {
          self.utils.destroyObject(object.connections[0].line);
          self.utils.deleteLineConnections(object.connectionIds[0].lineId, objectGroup);
        }

        if (object.connectionIds.length === 2) {
          //delete and reconnect
          //remove line connection from object to next vertex (ordinal +1)
          const exitLineIdx = object.connectionIds.findIndex(x => x.attach === "start");
          const exitLineId = object.connectionIds[exitLineIdx].lineId;
          const exitLineConnectIdx = object.connections.findIndex(x => x.line.id === exitLineId);
          self.utils.destroyObject(object.connections[exitLineConnectIdx].line);
          self.utils.deleteLineConnections(object.connectionIds[exitLineIdx].lineId, objectGroup);
          self.utils.connectLineByOrdinal([object.connections[0]], object.ordinal + 2, objectGroup);
        }
      }

      //if tools are active get out
      if (self.tool.name === "connectedPolygon" || self.tool.name === "connectedLine") {
        return false;
      }

      // Disabled per HON-1729
      //TODO re-enable when we have clearer requirements
      // if (object.userId !== self.activeUser.id && self.activeUser.admin !== true) {
      //   self.callback({ name: self.CALLBACK.notifyActionPreventedCallBack, type: "notify", data: { message: "User Account does not have permissions to delete another users takeoff." } });
      //   return false;
      // }

      self.utils.clearCanvasTextObjects();

      if (object.groupType === "dimensionLine" || object.groupType === "arrow" || object.groupType === "connectedPolygon") removeGroup = true;

      var objectsToDelete = [];
      var objectsToSave = [];

      if (options.removeGroup === false && object.type === "line") {
        return false;
      }

      if (object.linkedView) {
        var linkedAnnotation = self.selectors.getAnnotationById(object.linkedView.targetAnnotationId);

        if (linkedAnnotation && linkedAnnotation.id) {
          //If linked annotation is on this drawing, delete it normally. if not, delete manually via API
          objectsToDelete.push(linkedAnnotation);
          self.utils.destroyObject(linkedAnnotation);
        } else {
          self.deleteRemoteAnnotationById(object.linkedView.revisionId, object.linkedView.targetAnnotationId);
        }
      }

      if (options.removeGroup === true) {
        objectsToDelete = self.selectors.getObjectGroup(object.groupId);
        for (var obj in objectsToDelete) {
          if (objectsToDelete.hasOwnProperty(obj)) {
            self.utils.destroyObject(objectsToDelete[obj]);
          }
        }
      } else {
        if (self.utils.canObjectBeDeleted(object)) {
          // handle connections
          if (object.line1Id || object.line2Id || (object.connectionIds && object.connectionIds.length > 0)) {
            if (!self.utils.isDisconnectedGroupValid(object)) {
              self.callback({ name: self.CALLBACK.notifyActionPreventedCallBack, type: "notify", data: { message: "You cannot delete a disconnected segment, press Shift+DEL to delete the whole object." } });
              return false;
            }
            deleteObjectLines(object);
          }
        } else {
          return false;
        }
      }

      var objectGroupId = object.groupId;

      objectsToDelete.push(object);
      self.utils.destroyObject(object);

      self.canvas.requestRenderAll();
      self.callback({ name: self.CALLBACK.startLoadScreenCallBack, type: "notify", data: {} });

      if (!options.removeGroup) {
        objectsToSave = self.selectors.getObjectGroup(objectGroupId);
      }

      if (objectsToSave.length > 0) {
        self.utils.selectObjectsByGroup(object.groupId);
        var updatedGroup = self.selectors.getObjectGroup(object.groupId);
        self.callback({ name: self.CALLBACK.objectsSelectedCallBack, type: "notify", data: { group: updatedGroup, isExternal: false } });
        self.data.saveObjects(updatedGroup, { isNew: false, unCount: false, notify: true, context: null, recalcOrdinal: true });
      } else {
        self.callback({ name: self.CALLBACK.deleteAnnotationCallBack, type: "data", action: "delete", data: { objects: objectsToDelete, isCanvasEmpty: self.utils.isCanvasEmpty(), deletedAll: true, hardDelete: options.hardDelete } });
        self.callback({ name: self.CALLBACK.completeLoadScreenCallBack, type: "notify", data: {} });
      }

      return true;
    }
  };

  return self;
})(MEPCanvas || {});

var MEPCanvas = (function(self) {
  /** object decorations
   * build object with self.decorations.draw<OBJECT>
   * pass options to specify special formatting or other considerations
   * special type is determined by builder method called, might want to consolidate but figure we can use the draw<OBJECT> functions to specify 
   * different objects in the future
   * self.decorations.
   *                  getDefaultOptions
   *                  drawText
   *                  drawLengthText
   *                  drawElevationText
   *                  drawAdderText
   *                  drawLink
   *                  drawCrossPoint
   *                  attach (creates methods updateDecorations, showDecorations and removeDecorations on a canvas object)
   *                  updateDecorationText
   *                  getDecorationBindingPoint
  */

  self.decorations = {
    getDefaultOptions: function() {
      var options = {
        fontSize: 16,
        fontStyle: "bold",
        padding: 6,
        backgroundColor: "#ffffff",
        selectable: false,
        specialType: "",
        position: "top",
        offset: 10
      };
      return options;
    },

    drawText: function(text, options) {
      var properties = $.extend({}, self.decorations.getDefaultOptions(), options);

      properties.specialType = "textDecoration";

      var textDecoration = new fabric.Text(text, properties);
      return textDecoration;
    },

    drawLengthText: function(text, options) {
      var properties = $.extend({}, self.decorations.getDefaultOptions(), options);

      properties.specialType = "lengthDecoration";

      var textDecoration = new fabric.Text(text, properties);
      return textDecoration;
    },

    drawElevationText: function(value, uom, options) {
      var properties = $.extend({}, self.decorations.getDefaultOptions(), options);
      properties.specialType = "elevationDecoration";
      properties.position = "top-right";
      var sign = value > 0 ? "+" : "";
      var textDecoration = new fabric.Text(sign + value + uom, properties);
      return textDecoration;
    },

    drawAdderText: function(text, options) {
      var properties = $.extend({}, self.decorations.getDefaultOptions(), options);

      properties.specialType = "adderDecoration";
      properties.position = "top-right";

      var textDecoration = new fabric.Text(text, properties);
      return textDecoration;
    },

    drawLink: function(text, options) {
      var properties = $.extend({}, self.decorations.getDefaultOptions(), options);

      properties.specialType = "linkDecoration";

      properties.fontFamily = "WebDings";
      properties.fontSize = 20;
      properties.fill = "#FFBE00";

      var linkDecoration = new fabric.Text(text, properties);
      return linkDecoration;
    },

    drawCrossPoint: function(x, y, radius, style) {
      // given a point x1, y1
      // draw 2 lines that intersect the point and is bigger than the radius
      var x1, y1, x2, y2, x3, y3, x4, y4;
      var crossPoint = {};
      x1 = x - radius * 1.5;
      y1 = y + radius * 1.5;
      x2 = x + radius * 1.5;
      y2 = y - radius * 1.5;
      x3 = x + radius * 1.5;
      y3 = y + radius * 1.5;
      x4 = x - radius * 1.5;
      y4 = y - radius * 1.5;
      crossPoint.line1 = new fabric.Line([x1, y1, x2, y2], {
        fill: "rgba(15, 15, 15, 0.77)",
        stroke: "rgba(15, 15, 15, 0.77)",
        strokeDashArray: style,
        strokeWidth: 2,
        originX: "center",
        originY: "center",
        selectable: false,
        locked: true,
        isBehind: true,
        specialType: "crossPoint",
        position: "center"
      });

      crossPoint.line2 = new fabric.Line([x3, y3, x4, y4], {
        fill: "rgba(15, 15, 15, 0.77)",
        stroke: "rgba(15, 15, 15, 0.77)",
        strokeDashArray: style,
        strokeWidth: 2,
        originX: "center",
        originY: "center",
        selectable: false,
        locked: true,
        isBehind: true,
        specialType: "crossPoint",
        position: "center"
      });

      return crossPoint;
    },

    attach: function(object, decoration, persist) {
      object.decorations = object.decorations || [];
      object.persistDecorations = persist;

      if (!object.decorations.includes(decoration.specialType)) {
        decoration.isVisible = false;
        decoration.persist = persist;
        object.decorations.push(decoration);
      }

      object.updateDecorations =
        object.updateDecorations ||
        function(updateText) {
          object.decorations.forEach(function(decoration) {
            if (self.DRAWINGSCALE.scaleType !== "NoScale") {
              var point = self.decorations.getDecorationBindingPoint(object, decoration);
              var text = updateText ? self.decorations.updateDecorationText(object, decoration) : decoration.text;

              decoration.set({ left: point.x, top: point.y, text: text });
            }
          });
        };

      object.showDecorations =
        object.showDecorations ||
        function(show, flatten) {
          object.decorations.forEach(function(decoration) {
            if (!object.visible) {
              //if object is not visible we really shouldnt be showing the decoration
              self.canvas.remove(decoration);
              decoration.isVisible = decoration.visible = false;
            } else if (show && decoration.isVisible) {
              //do nothing
            } else if (show && (object.counted || (object.adder && object.adder > 0) || (object.elevation && object.elevation > 0) || decoration.persist)) {
              var visible = true;

              if (decoration.specialType === "adderDecoration" || decoration.specialType === "elevationDecoration") {
                visible = self.showAdderAndElevation || object.visibleDecorations === true; // object.visibleDecorations can be undefined and (false || undefined = undefined)
              }

              if (decoration.specialType === "crossPoint") {
                // display always the crossPoint
                visible = true;
              }

              decoration.visible = decoration.isVisible = visible;
              decoration.hidden = !visible;
              self.canvas.add(decoration);

              if (flatten && decoration.specialType === "crossPoint") {
                decoration.sendToBack();
              }
            } else if (!show) {
              if (decoration.specialType === "crossPoint") {
                // display always the crossPoint
                return;
              }

              if (decoration.persist) {
                if (self.showAdderAndElevation) {
                  if (!decoration.isVisible) {
                    decoration.visible = decoration.isVisible = true;
                    self.canvas.add(decoration);

                    if (flatten && decoration.specialType === "crossPoint") decoration.sendToBack();
                  }
                } else {
                  decoration.isVisible = decoration.visible = false;
                  self.canvas.remove(decoration);
                }
              } else {
                decoration.isVisible = decoration.visible = false;
                self.canvas.remove(decoration);
              }
            }
          });

          object.visibleDecorations = false; // reset the value for visibleDecorations
        };

      object.removeDecorations =
        object.removeDecorations ||
        function() {
          object.decorations.forEach(function(decoration) {
            self.canvas.remove(decoration);
          });
          object.decorations.length = 0;
        };
    },

    //update object decoration according to type,
    updateDecorationText: function(object, decoration) {
      var text;
      switch (decoration.specialType) {
        case "lengthDecoration":
          text = object.length + self.DRAWINGSCALE.drawingUoM.abbreviation; //update to current object length
          break;
        case "elevationDecoration":
          text = object.elevation + self.DRAWINGSCALE.drawingUoM.abbreviation; //update to current object elevation
          break;
        case "adderDecoration":
          text = object.adder + self.DRAWINGSCALE.drawingUoM.abbreviation; //update to current object elevation
          break;
        case "textDecoration":
        case "linkDecoration":
          text = decoration.text; //doesn't change
          break;
        default:
          text = decoration.text; //doesn't change
      }
      return text;
    },

    //gets the location to bind the decoration based on object type and decoration.position
    //TODO: handle decoration.offset; distance from object in pixels
    getDecorationBindingPoint: function(object, decoration) {
      var point;
      switch (object.type) {
        case "line":
          point = self.calculate.lineCenterPoint(object.x1, object.y1, object.x2, object.y2);
          break;
        case "circle":
          point = self.calculate.circleOffsetPoint(object.left, object.top, object.radius, decoration.offset, decoration.position);
          break;
        default:
          //default circle binding location
          point = self.calculate.circleOffsetPoint(object.left, object.top, object.radius);
      }

      return point;
    }
  };

  return self;
})(MEPCanvas || {});

var MEPCanvas = (function(self) {
  /** annotation object filters
   * select different objects on the canvas and display them to the user hides all others
   * 
   * Example use case:
   * 
   * Only show takeoff runs self.filters.showGroupTypes(['connectedLine'])
   * Only show takeoff counts self.filters.showGroupTypes(['pointGroup'])
   * Display takeoff from system1 and system2 self.filters.showSystems(['system1id','system2id'])
   * 
   * self.filters.
   *              hideAll
   *              showAll
   *              showGroupTypes
   *              showSystems
   *              filterByProperty
  */
 
  self.filters = {
     /**
     * hides all objects
     */
    hideAll: function() {
      var objects = self.canvas.getObjects();
      for (var obj in objects) {
        if (objects.hasOwnProperty(obj)) {
          objects[obj].set({ visible: false });
        }
      }
      self.canvas.requestRenderAll();
    },

    /**
     * show all objects
     */
    showAll: function() {
      var objects = self.canvas.getObjects();
      for (var obj in objects) {
        if (objects.hasOwnProperty(obj)) {
          objects[obj].set({ visible: true });
        }
      }
      self.canvas.requestRenderAll();
    },

    /**
     * shows objects of the provided grouptypes
     * hides the other grouptypes
     * @param {types} string[] array of types to display.
     */
    showGroupTypes: function(types) {
      var objects = self.filters.filterByProperty("groupType", types, true);
      return objects;
    },

    /**
     * shows objects with the provided systemIds
     * hides the other systems
     * @param {systems} string[] array of system ids to display.
     */
    showSystems: function(systems) {
      var objects = self.filters.filterByProperty("systemId", systems, true);
      return objects;
    },

    /**
     * filters all objects of which the supplied property matches the supplied value
     * @param {attr} string object property to check.
     * @param {vals} string[] values to adjust display.
     *  @param {visible} boolean visible state of objects filtered, will set the other objects on the canvas to the opposite.
     */
    filterByProperty: function(attr, vals, visible) {
      var objects = self.canvas.getObjects();
      var group = [];

      for (var obj in objects) {
        if (objects.hasOwnProperty(obj)) {
          if (vals.includes(objects[obj][attr])) {
            objects[obj].set({ visible: visible });
          } else {
            objects[obj].set({ visible: !visible });
          }
        }
        self.canvas.requestRenderAll();
      }

      return group;
    }
  };

  return self;
})(MEPCanvas || {});

var MEPCanvas = (function(self) {
  /** Build objects for rendering on canvas
   * takes objects physical parameters (radius, points, width, height, etc...) and optional set of parameters
   * has defaults if parameters are not supplied.
   * 
   * self.objects.
   *            getDefaults
   *            buildCircle
   *            buildCircleForReview
   *            buildAmorphousVertex
   *            buildPolyVertex
   *            buildRectangle
   *            buildRectangleWorkspace
   *            buildLine
   *            buildTriangle
   *            buildPolygon
   *            buildStickyNote
   *            buildPathGroup
   *            buildHighlighterPath
   *            buildPath
   */

  self.objects = {
    getDefaults: function() {
      var defaults = {
        id: "",
        userId: self.activeUser.id,
        userName: self.activeUser.name,
        groupId: "",
        groupType: "",
        takeoffId: self.tool.takeoffId,
        takeoffItem: self.tool.takeoffItem,
        systemId: self.tool.takeoffItem ? self.tool.takeoffItem.configuredSystemId : '',
        picklistId: self.tool.takeoffItem ? self.tool.takeoffItem.picklistId : '',
        ordinal: 0,
        drawingId: self.drawingId,
        jobId: self.jobId,
        jobName: self.jobName,
        left: 0,
        top: 0,
        fill: self.toolProperties.fill,
        baseFill: self.toolProperties.fill,
        stroke: self.toolProperties.stroke,
        baseStroke: self.toolProperties.stroke,
        vertexStroke: self.toolProperties.vertexStroke,
        baseVertexStroke: self.toolProperties.vertexStroke,
        strokeWidth: self.toolProperties.strokeWidth,
        radius: self.toolProperties.radius ? self.toolProperties.radius : 2,
        opacity: 1,
        selectable: false,
        locked: false,
        apprentice: false,
        counted: true,
        elevation: self.toolProperties.elevation,
        length: 0,
        rawLength: 0,
        isIsometric: self.isIsoMode,
        isoLength: 0,
        detailScale: self.toolProperties.detailScale,
        linePattern: self.toolProperties.linePattern,
        strokeDashArray: self.toolProperties.linePattern.strokeDashArray,
        baseStrokeDashArray: self.toolProperties.linePattern.strokeDashArray,
        hidden: false,
        industry: self.activeIndustry,
        layer: self.activeLayer,
        layerId: self.activeLayerId,
        styleId: self.toolProperties.id,
        version: self.annotationVersion,
        supportHover: false,
        notifyOnDelete: false

      };
      return defaults;
    },

    //standard circle with optional connections
    buildCircle: function(options, left, top, line1, line2) {
      const properties = buildProperties(options);

      if (properties.strokeWidth > 4) properties.strokeWidth = 4;

      properties.left = left;
      properties.top = top;
      properties.stroke = properties.vertexStroke;
      properties.baseVertexStroke = properties.vertexStroke;

      var circle = new fabric.Circle(properties);
      self.utils.setObjectSelectionBehavior(circle);
      return circle;
    },

    //simple circle with no connections used for search results preview
    buildCircleForReview: function(options, left, top, radius) {
      const properties = buildProperties(options);

      if (properties.strokeWidth > 4) properties.strokeWidth = 4;

      properties.left = left;
      properties.top = top;
      properties.radius = radius / 2;
      properties.stroke = properties.vertexStroke;
      properties.baseVertexStroke = properties.vertexStroke;

      var circle = new fabric.Circle(properties);
      self.utils.setObjectSelectionBehavior(circle);
      return circle;
    },

    // vertex that changes shape based on lineEnding property see object.amorphouseVertex.js
    buildAmorphousVertex: function(options, left, top, radius, line1, line2) {
      const properties = buildProperties(options);

      if (properties.strokeWidth > 4) properties.strokeWidth = 4;

      properties.left = left;
      properties.top = top;
      properties.width = 25;
      properties.height = 25;
      properties.stroke = properties.vertexStroke;
      properties.strokeDashArray = null;
      properties.baseVertexStroke = properties.vertexStroke;

      var amorphousVertex = new fabric.AmorphousVertex(properties);
      self.utils.setObjectSelectionBehavior(amorphousVertex);
      return amorphousVertex;
    },

    // vertex for polygon creation mostly deprecated
    buildPolyVertex: function(options, left, top, radius) {
      const properties = buildProperties(options);

      properties.left = left;
      properties.top = top;
      properties.radius = radius;

      var polyVertex = new fabric.PolyVertex(properties);
      return polyVertex;
    },

    // standard rectangle
    buildRectangle: function(options, top, left, width, height) {
      const properties = buildProperties(options);

      properties.top = top;
      properties.left = left;
      properties.width = width;
      properties.height = height;
      properties.stroke = properties.vertexStroke;
      properties.baseStroke = properties.vertexStroke;

      var rectangle = new fabric.Rect(properties);
      return rectangle;
    },

    // rectangle for workspace concept, can have a different scale than the drawing
    buildRectangleWorkspace: function(options, top, left, width, height) {
      const properties = buildProperties(options);

      properties.top = top;
      properties.left = left;
      properties.width = width;
      properties.height = height;
      properties.stroke = properties.vertexStroke;
      properties.baseStroke = properties.vertexStroke;
      if (self.toolProperties.label !== undefined) {
        properties.label = self.toolProperties.label;
      }

      var rectangle = new fabric.RectangleWorkspace(properties);
      return rectangle;
    },

    // standard line
    buildLine: function(options, points) {
      const properties = buildProperties(options);

      if (properties.strokeWidth > 20) properties.strokeWidth = 20;

      var line = new fabric.Line(points, properties);
      return line;
    },

    // triangle used as a vertex in arrow Line
    buildTriangle: function(options, angle, width, height) {
      const properties = buildProperties(options);

      properties.angle = angle;
      properties.width = width;
      properties.height = height;
      properties.stroke = properties.vertexStroke;
      properties.baseStroke = properties.vertexStroke;

      var triangle = new fabric.Triangle(properties);
      return triangle;
    },

    // standard polygon
    buildPolygon: function(options, left, top, points) {
      const properties = buildProperties(options);

      properties.left = left;
      properties.top = top;
      properties.stroke = properties.vertexStroke;
      properties.baseStroke = properties.vertexStroke;

      var polygon = new fabric.Polygon(points, properties);
      return polygon;
    },

    // standard sticky note with hard coded fonts (TODO make fonts configurable)
    buildStickyNote: function(options, top, left, width, height) {
      const properties = buildProperties(options);

      properties.fill = "#ffff00";
      properties.backgroundColor = "#ffff00";
      properties.baseFill = "#ffff00";
      properties.top = top;
      properties.left = left;
      properties.width = width;
      properties.height = height;
      properties.stroke = "#000000";
      properties.baseStroke = "#000000";
      properties.strokeWidth = 0;
      properties.cornerStyle = "circle";
      properties.fontSize = "18";
      properties.fontFamily = "Helvetica";
      properties.text = self.stickyNoteText;

      var sticky = new fabric.StickyNote(properties);
      return sticky;
    },

    // path group for SVGs
    buildPathGroup: function(options, objects, points) {
      const properties = buildProperties(options);

      properties.left = points.x;
      properties.top = points.y;

      var pathGroup = new fabric.Group(objects, properties);
      return pathGroup;
    },

    /**
     * Applies style and options (with highlighter specific constraints) to the given path object.
     */
    buildHighlighterPath: function(pathObj, options) {
      pathObj = self.objects.buildPath(pathObj, options);

      const color = self.utils.convertHexToRGBA(pathObj.stroke, 40);
      pathObj.stroke = color;
      pathObj.baseStroke = color;

      const width = pathObj.strokeWidth < 10 ? 10 : pathObj.strokeWidth;
      pathObj.strokeWidth = width;

      return pathObj;
    },

    /**
     * Applies style and options to the given path object.
     */
    buildPath: function(pathObj, options) {
      const bundleOptions = buildProperties(options);

      pathObj.id = bundleOptions.id;
      pathObj.groupId = bundleOptions.groupId;
      pathObj.groupType = bundleOptions.groupType;
      pathObj.layer = bundleOptions.layer;
      pathObj.industry = bundleOptions.industry;
      pathObj.userName = bundleOptions.userName;
      pathObj.userId = bundleOptions.userId;
      pathObj.jobId = bundleOptions.jobId;
      pathObj.jobName = bundleOptions.jobName;
      pathObj.stroke = bundleOptions.stroke;
      pathObj.baseStroke = bundleOptions.baseStroke;
      pathObj.strokeWidth = bundleOptions.strokeWidth;
      pathObj.linePattern = { strokeDashArray: null };

      pathObj.dirty = true;
      return pathObj;
    },

  };

  function buildProperties(options) {
    // use jquery.extend to merge options object with defaults object and create our object properties
    // we want a new object or defaults would change and that wouldn't really make it full of defaults now would it?
    // defaults are stored in a function so they won't be executed at load time and cause an error if utils hasn't loaded yet
    const properties = $.extend({}, self.objects.getDefaults(), options);
    if (properties.id === '') {
      properties.id = self.utils.generateGuid();
    }
    return properties;
  }

  return self;
})(MEPCanvas || {});

var MEPCanvas = (function (self) { 
    /** annotation object selectors
     *  utilities for locating different objects or groups of objects within the canvas objects collection
     * 
     * self.selectors
     *              getActiveObject
     *              getObjectGroup
     *              getObjectsByTakeoffId
     *              getObjectGroupIdById
     *              getAllCountedTakeoffByGroupTypes
     *              getAnnotationById
     */

    self.selectors = {
  
        /**
        * returns the active object
        */
        getActiveObject: function () {
            var obj = self.canvas.getActiveObjects() || self.canvas.getActiveObject();
            return obj ? obj : null;
        },

        /**
        * Returns a group of objects by id in ordinal order.
        * @param {groupId} id.
        */
        getObjectGroup: function (groupId) {
            var objects = self.canvas.getObjects();
            var group = [];
            for (var obj in objects) {
                if (objects.hasOwnProperty(obj)) {
                    if (objects[obj].groupId === groupId) {
                        group.push(objects[obj]);
                    }
                }
            }
            group = _.sortBy(group, 'ordinal'); //always return groups in an ordinal order
            return group;
        },
  
        /**
        * Returns group of objects by takeoffId
        * @param {takeoffId} id.
        */
        getObjectsByTakeoffId: function (takeoffId) {
            var objects = self.canvas.getObjects();
            var group = [];
            for (var obj in objects) {
                if (objects.hasOwnProperty(obj)) {
                    if (objects[obj].takeoffId === takeoffId) {
                        group.push(objects[obj]);
                    }
                }
            }
            return group;
        },

        /**
        * Returns groupId of object by id
        * @param {id} id.
        */   
        getObjectGroupIdById: function (id) {
            var objects = self.canvas.getObjects();

            for (var obj in objects) {
                if (objects.hasOwnProperty(obj)) {
                    if (objects[obj].id === id) {
                        return objects[obj].groupId;
                    }
                }
            }

            return null;
        },

        /**
        * Returns all takeoff of the provided types
        * @param {types} string array of types.
        */
        getAllCountedTakeoffByGroupTypes: function (types) {
            var objects = self.canvas.getObjects();
            var group = [];

            for (var obj in objects) {
                if (objects.hasOwnProperty(obj)) {
                    if (objects[obj].type !== 'circleReview' && types.includes(objects[obj].groupType)) {
                        group.push(objects[obj]);
                    }
                }
            }

            return group;
        },

        /**
        * Returns a single object by id
        * @param {id} string id.
        */
        getAnnotationById: function (id) {
            var objects = self.canvas.getObjects();
            for (var obj in objects) {
                if (objects.hasOwnProperty(obj)) {
                    if (objects[obj].id === id) {
                        return (objects[obj]);
                    }
                }
            }

            return null; // if not found instead of returning an empty array
        },
      
    };

    return self;
}(MEPCanvas || {}));

var MEPCanvas = (function(self) {
  /** Common Utility Functions  
   * self.utils.
   *            lockObjectsMovement
   *            unlockObjectsMovement
   *            toggleObjectsMovement
   *            setObjectsSelectionBehavior
   *            setObjectSelectionBehavior
   *            selectObjectsByGroup
   *            deselectObjectsByGroup
   *            selectObjectsByTakeoff
   *            getDetailScale
   *            getObjectsWorkspace
   *            resetActiveTool
   *            setHoverCursor
   *            setCursors
   *            generateGuid
   *            drawShadow
   *            convertHexToRGBA
   *            shadeColor
   *            setObjectSpecialStyle
   *            isObjectTakeoffType
   *            getObjectGroupCounts
   *            getCMUoM
   *            getInUoM
   *            getFtUoM
   *            getMUoM
   *            isDisconnectedGroupValid
   *            canObjectBeDeleted
   *            destroyObject
   *            clearCanvasTextObjects
   *            isCanvasEmpty
   *            deleteLineConnections
   *            connectLineByOrdinal
   *            cloneObjects
  */
  self.utils = {
    /**
     * Lock object movement
     * @param {objects} the objects to lock.
     */
    lockObjectsMovement: function(objects) {
      self.utils.toggleObjectsMovement(objects, true);
    },

    /**
     * Unlock object movement
     * @param {objects} the objects to lock.
     */
    unlockObjectsMovement: function(objects) {
      self.utils.toggleObjectsMovement(objects, false);
    },

    /**
     * Toggle object movement
     * @param {objects} the objects to lock.
     * @param {lock} the lock state bool.
     */
    toggleObjectsMovement: function(objects, lock) {
      for (var obj in objects) {
        if (objects.hasOwnProperty(obj)) {
          objects[obj].lockMovementX = lock;
          objects[obj].lockMovementY = lock;
        }
      }
    },

    /**
     * Helper function to set a group of objects selection behavior
     * @param {objects} the objects to define selection behavior of.
     */
    setObjectsSelectionBehavior: function(objects) {
      for (var obj in objects) {
        if (objects.hasOwnProperty(obj)) {
          self.utils.setObjectSelectionBehavior(objects[obj]);
        }
      }
    },

    /**
     * Sets the behavior of an object when it's selected, controls selection border style, selectable state and how much of the object can be modified.
     * @param {objects} the object to configure.
     */
    setObjectSelectionBehavior: function(object) {
      object.perPixelTargetFind = true;
      object.hasControls = object.hasBorders = true;

      // if (object.locked) object.selectable = false;
      // else object.selectable = true;

      object.selectable = true;

      if (object.specialType === "crossPoint" || object.specialType) object.selectable = false;

      var selectStyle = self.SELECT_STYLE.unlinked;

      if (object.takeoffId) {
        selectStyle = self.SELECT_STYLE.linked;
      }
      if (object.apprentice) {
        selectStyle = self.SELECT_STYLE.apprentice;
      }

      object.set({
        borderColor: selectStyle.border,
        cornerColor: selectStyle.corner,
        cornerSize: selectStyle.cornerSize,
        borderScaleFactor: selectStyle.borderScaleFactor,
        transparentCorners: false,
        padding: selectStyle.padding,
        borderDashArray: selectStyle.borderDashArray
      });

      switch (object.type) {
        case "circle":
        case "amorphousVertex":
        case "rect":
          if (object.groupType !== "connectedLine" && object.groupType !== "dimensionLine" && object.groupType !== "pointGroup" && object.groupType !== "searchResults") {
            object.hasControls = object.hasBorders = true;
            object.lockScalingX = false;
            object.lockScalingY = false;
          } else {
            object.hasControls = object.hasBorders = false;
            object.lockRotation = true;
            object.lockScalingX = true;
            object.lockScalingY = true;
            object.hasRotatingPoint = false;
          }
          break;
        case "group":
          object.hasControls = object.hasBorders = true;
          object.perPixelTargetFind = false;
          object.lockScalingX = false;
          object.lockScalingY = false;
          break;
        case "triangle":
        case "polyVertex":
          object.hasControls = false;
          object.lockRotation = true;
          object.lockScalingX = true;
          object.lockScalingY = true;
          object.hasRotatingPoint = false;
          break;
        case "line":
          object.lockRotation = true;
          object.lockScalingX = true;
          object.lockScalingY = true;
          object.hasRotatingPoint = false;
          object.lockMovementY = object.lockMovementX = true;
          object.hasControls = object.hasBorders = false;
          object.perPixelTargetFind = true; //this could be problematic
          break;
        case "rectangleWorkspace":
        case "stickyNote":
          object.hasControls = object.hasBorders = true;
          break;
        case "polygon":
          object.hasControls = object.hasBorders = true;
          object.hasRotatingPoint = true;
          object.lockScalingX = true;
          object.lockScalingY = true;
          object.lockRotation = false;
          break;
        default:
          object.hasControls = object.hasBorders = false;
          break;
      }
      if (object.reviewCircle) {
        object.lockMovementY = object.lockMovementX = true;
        object.selectable = false;
      }

      if (object.type === "polygon") {
        object.objectCaching = false;
      }

      if (object.type === "circle" && object.groupType === "arrow") {
        object.lockRotation = true;
        object.lockScalingX = true;
        object.lockScalingY = true;
        object.hasRotatingPoint = false;
        object.hasControls = false;
      }
    },

    /**
     * Selects a group of objects by id, setting them active, displaying shadows and decorations
     * @param {groupId} id.
     */
    selectObjectsByGroup: function(groupId) {
      if (groupId) {
        var group = self.selectors.getObjectGroup(groupId.toLowerCase());
        self.activeSelectionGroupId = groupId;

        for (var item in group) {
          if (group.hasOwnProperty(item)) {
            group[item].set("active", true);

            var showDecorations = false;
            var containsAdder = group[item].type === "circle" && group[item].adder && group[item].adder !== 0;
            var containsElevation = group[item].type === "circle" && group[item].elevation && group[item].elevation !== 0 && group[item].decorations && group[item].decorations.length > 0;

            if (group[item].type === "line" || containsAdder) {
              if (!group[item].decorations) {
                var lengthText = self.decorations.drawLengthText(group[item].length + self.DRAWINGSCALE.drawingUoM.abbreviation, { groupType: group[item].groupType });
                var persist = group[item].groupType === "dimensionLine" || containsAdder;

                self.decorations.attach(group[item], lengthText, persist);
              }
              showDecorations = true;
            } else if (containsElevation) {
              showDecorations = true;
            }

            if (showDecorations) {
              group[item].updateDecorations();
              group[item].visibleDecorations = true;
              group[item].showDecorations(true);
            }

            group[item].set('shadow', new fabric.Shadow(self.utils.drawShadow(self.SELECT_SHADOW)));
          }
        }
        return group;
      }
    },

    /**
     * Clears selected objects by groupId
     * @param {groupId} id.
     */
    deselectObjectsByGroup: function(groupId) {
      if (groupId) {
        var group = self.selectors.getObjectGroup(groupId.toLowerCase());
        self.activeSelectionGroupId = null;
        for (var item in group) {
          if (group.hasOwnProperty(item)) {
            if (group[item].decorations) {
              group[item].showDecorations(false);
            }
            if ((group[item].counted && group[item].takeoffId) || !self.utils.isObjectTakeoffType(group[item])) group[item].set('shadow', null);
            else if (self.renderShadows) group[item].set('shadow', new fabric.Shadow(self.utils.drawShadow(self.UNLINKED_SHADOW)));
            else group[item].set('shadow', null);
          }
        }
        return group;
      }
    },

    selectObjectsByTakeoff: function(takeoffId) {
      var group = self.selectors.getObjectsByTakeoffId(takeoffId);

      for (var item in group) {
        if (group.hasOwnProperty(item)) {
          self.utils.selectObjectsByGroup(group[0].groupId);
        }
      }
      return group;
    },

    getDetailScale: function(object) {
      var detailScale = {
        detailScaleMultiplier: null,
        workspaceId: ""
      };
      var workspaces = self.canvas.getObjects("rectangleWorkspace");

      for (var space in workspaces) {
        if (workspaces.hasOwnProperty(space)) {
          if (workspaces[space].intersectsWithObject(object) || object.isContainedWithinObject(workspaces[space])) {
            if (workspaces[space].detailScale) {
              if (workspaces[space].detailScale.screenUoM) {
                detailScale.detailScaleMultiplier = self.calculate.scaleMultiplier(workspaces[space].detailScale);
                detailScale.workspaceId = workspaces[space].id;
              }
            }
          }
        }
      }

      return detailScale;
    },

    getObjectsWorkspace: function(object) {
      // add different types when we support them
      // TODO add support for hover cursor
      var newWorkspaceId = "";
      var detailScaleMultiplier = {};
      var workspaces = self.canvas.getObjects("rectangleWorkspace");
      for (var space in workspaces) {
        if (workspaces.hasOwnProperty(space)) {
          if (workspaces[space].intersectsWithObject(object) || object.isContainedWithinObject(workspaces[space])) {
            newWorkspaceId = workspaces[space].id;
            if (workspaces[space].detailScale !== undefined) {
              if (workspaces[space].detailScale.screenUoM) {
                detailScaleMultiplier = self.calculate.scaleMultiplier(workspaces[space].detailScale);
              }
            }
          }
        }
      }

      if (object.workspaceId !== newWorkspaceId) {
        object.workspaceId = newWorkspaceId;
        object.detailScaleMultiplier = detailScaleMultiplier;
      }

      if (!object.workspaceId) {
        object.workspaceId = "";
        object.detailScaleMultiplier = null;
      }
    },

    resetActiveTool: function() {
      self.tool = {
        name: "",
        selectMode: false,
        groupMode: true
      };
      self.canvas.defaultCursor = "grab";
      self.canvas.hoverCursor = "move";
      self.runInProgress = false;

      if (self.canvas.isDrawingMode === true) {
        self.canvas.isDrawingMode = false;
      }
      self.enableAll();
      self.callback({ name: self.CALLBACK.toolChangedCallBack, type: "notify", data: { tool: self.tool, activeToolId: null } });
    },

    /**
     * set hover cursor for each controls of canvas;
     * @param tool - the 'tool' property from tools of the toolbar; if the 'tool' param is null or undefine then the value of hoverCursor property for each control
     * of canvas is the value of hoverCursor canvas property
     */
    setHoverCursor: function(tool) {
      var objects = self.canvas.getObjects();
      var hoverCursor = tool && tool.hoverCursor ? tool.hoverCursor : self.canvas.hoverCursor;

      for (var i = 0; i < objects.length; i++) {
        objects[i].hoverCursor = hoverCursor;
      }

      self.canvas.requestRenderAll();
    },

    setCursors: function(canvas, hover){
      self.canvas.defaultCursor = canvas;
      self.canvas.hoverCursor = hover;
    },

    generateGuid: function() {
      var d = new Date().getTime();
      var uuid = "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function(c) {
        var r = (d + Math.random() * 16) % 16 | 0;
        d = Math.floor(d / 16);
        return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
      });
      return uuid;
    },

    drawShadow: function(options) {
      return {
        color: options.color || "rgba(0,0,0,0.8)",
        blur: options.blur,
        offsetX: options.offsetX,
        offsetY: options.offsetY,
        affectStroke: options.affectStroke
      };
    },

    convertHexToRGBA: function(hex, opacity) {
      if (hex.length > 7) return hex;

      hex = hex.replace("#", "");
      var r = parseInt(hex.substring(0, 2), 16);
      var g = parseInt(hex.substring(2, 4), 16);
      var b = parseInt(hex.substring(4, 6), 16);

      var result = "rgba(" + r + "," + g + "," + b + "," + opacity / 100 + ")";
      return result;
    },

    shadeColor: function(color, percent) {
      var f = parseInt(color.slice(1), 16),
        t = percent < 0 ? 0 : 255,
        p = percent < 0 ? percent * -1 : percent,
        R = f >> 16,
        G = (f >> 8) & 0x00ff,
        B = f & 0x0000ff;
      return "#" + (0x1000000 + (Math.round((t - R) * p) + R) * 0x10000 + (Math.round((t - G) * p) + G) * 0x100 + (Math.round((t - B) * p) + B)).toString(16).slice(1);
    },

    setObjectSpecialStyle: function(object) {
      //TODO rethink this for supporting apps with different style reqs
      //inject style rules with canvas config?
      //Rules
      //Objects can be takeoff or not takeoff
      //takeoff = full color no shadow
      //no changing dashed line appearence
      //non takeoff = semi transparent with shadow
      //disconnected behavior is the same for both using the counted property.
      //disconnected style is 1% visibility on the line and 5% on the circle
      //shadows are still displayed via self.renderShadow

      if (object.type === "text") return;

      var objectStyles = readObjectStyles(object);

      if (self.renderShadows && objectStyles.isTakeoff && objectStyles.counted && !objectStyles.linked) object.set('shadow', new fabric.Shadow(self.utils.drawShadow(self.UNLINKED_SHADOW)));
      else object.set('shadow', null);

      //takeoff
      if (objectStyles.isTakeoff && !objectStyles.counted) {
        //disconnected (uncounted) takeoff object
        objectStyles.stroke = self.utils.convertHexToRGBA(objectStyles.stroke, 1);
        objectStyles.fill = self.utils.convertHexToRGBA(objectStyles.fill, 10);
      } else if (objectStyles.isTakeoff && !objectStyles.linked) {
        //unlinked takeoff object
        objectStyles.stroke = self.utils.convertHexToRGBA(objectStyles.stroke, 40);
        objectStyles.fill = self.utils.convertHexToRGBA(objectStyles.fill, 40);
      }

      // non take off objects
      if (!objectStyles.isTakeoff && ((object.groupType !== "arrow" && object.type === "circle") || object.type === "rectangleWorkspace" || object.type === "rect" || object.type === "polygon" || object.groupType === "searchBox")) {
        objectStyles.fill = self.utils.convertHexToRGBA(objectStyles.fill, 10);
      }

      object.set({
        stroke: object.type === "amorphousVertex" ? objectStyles.vertexStroke : objectStyles.stroke,
        fill: objectStyles.fill,
        strokeDashArray: objectStyles.strokeDashArray
      });

      function readObjectStyles(object) {
        var objectStyles = {
          stroke: "#000000",
          vertexStroke: "#000000",
          fill: "#000000",
          strokeDashArray: null,
          isTakeoff: false,
          linked: false,
          counted: false
        };

        // fall back support for old objects
        // if old object does not have base properties just use the existing one
        objectStyles.stroke = object.stroke ? object.stroke : objectStyles.stroke;
        objectStyles.vertexStroke = object.stroke ? object.stroke : objectStyles.stroke;
        objectStyles.fill = object.fill ? object.fill : objectStyles.fill;
        objectStyles.strokeDashArray = object.strokeDashArray ? object.strokeDashArray : objectStyles.strokeDashArray;

        if (object.groupType === "highlighter") {
          objectStyles.fill = null;
        }

        if (object.baseStroke) {
          objectStyles.stroke = object.baseStroke;
        }
        if (object.baseFill) {
          objectStyles.fill = object.baseFill;
        }
        if (object.baseStrokeDashArray) {
          objectStyles.strokeDashArray = object.baseStrokeDashArray;
        }

        if (object.baseVertexStroke) {
          objectStyles.vertexStroke = object.baseVertexStroke;
        }

        if (object.type === "circle") {
          objectStyles.stroke = object.baseVertexStroke; // circles can be different colors
        }

        if (object.type === "path-group") {
        }

        if (object.type === "circle" && (object.groupType === "connectedLine" || object.radius < 15)) {
          objectStyles.strokeDashArray = null;
        }

        if (object.takeoffId) objectStyles.linked = true;

        objectStyles.counted = object.counted;

        objectStyles.isTakeoff = self.utils.isObjectTakeoffType(object);

        return objectStyles;
      }
    },

    isObjectTakeoffType: function(object) {
      switch (object.groupType) {
        case "connectedLine":
        case "pointGroup":
        case "searchResults":
          return true;
        case "arrow":
        case "rectangle":
        case "circle":
        case "connectedPolygon":
          return false;
        default:
          return false;
      }
    },

    getObjectGroupCounts: function(group) {
      var count = 0;
      var countedCount = 0;
      var length = 0;
      var countedLength = 0;
      var segments = 0;
      var countedSegments = 0;
      var hasAdders = false;
      var selAdderValue = 0;
      var adderCounts = {};
      group = _.sortBy(group, "ordinal"); //always count groups in an ordinal order
      for (var obj in group) {
        if (group.hasOwnProperty(obj)) {
          let thisObject = group[obj];
          let hasLength = thisObject.length && thisObject.length > 0;
          let addCountedLength = hasLength && thisObject.groupType !== "pointGroup";

          if (thisObject.groupType === "connectedLine" && !thisObject.type.endsWith("line")) {
            addCountedLength = false;
          }

          if (addCountedLength) {
            length += thisObject.length;
            countedLength += thisObject.length;
          }

          if (!thisObject.elevation) {
            thisObject.elevation = 0;
          }

          //only start counting elevation at the second circle
          if (obj >= 2) {
            if (thisObject.type === "circle" && thisObject.groupType === "connectedLine" && thisObject.elevation !== undefined && thisObject.elevation !== null) {
              var delta = 0;
              if (group.length > 2 && obj >= 2) {
                delta = Math.abs(thisObject.elevation - group[obj - 2].elevation);
              } else {
                //  delta = Math.abs(thisObject.elevation); first point elevation doesn't get added
              }
              length += delta;
              if (thisObject.counted) {
                countedLength += delta;
                //if point is at an elevation change it counts as 2
                if (delta > 0) countedCount++; //elevation change points count as 2
              }
            }
          }

          if (thisObject.type === "circle" && thisObject.groupType === "connectedLine" && thisObject.adder && thisObject.adder > 0) {
            hasAdders = true;
            if (adderCounts[thisObject.adder]) adderCounts[thisObject.adder] += thisObject.adder;
            else adderCounts[thisObject.adder] = thisObject.adder;

            selAdderValue = thisObject.adder;
            length += thisObject.adder;
            countedLength += thisObject.adder;
          }

          if (thisObject.type === "circle") {
            count++;
            if (thisObject.counted) {
              countedCount++;
            }
          }
          if (thisObject.type === "line") {
            segments++;
            if (thisObject.counted) {
              countedSegments++;
            }
          }
        }
      }

      var groupCount = {
        totalCount: count,
        countedCount: countedCount,
        totalSegments: segments,
        countedSegments: countedSegments,
        totalLength: length,
        countedLength: countedLength,
        adderCounts: adderCounts
      };
      return groupCount;
    },

    getCMUoM: function(value) {
      if (value.name === "Centimeters") {
        return true;
      } else {
        return false;
      }
    },

    getInUoM: function(value) {
      if (value.name === "Inches") {
        return true;
      } else {
        return false;
      }
    },

    getFtUoM: function(value) {
      if (value.name === "Feet") {
        return true;
      } else {
        return false;
      }
    },

    getMUoM: function(value) {
      if (value.name === "Meters") {
        return true;
      } else {
        return false;
      }
    },

    isDisconnectedGroupValid: function(object) {
      var disconnectedGroups = [];
      var disconnectedGroup = { lines: 0, circles: [] };
      var connectedObjects = self.selectors.getObjectGroup(object.groupId);

      for (var i = 0; i < connectedObjects.length; i++) {
        if (connectedObjects[i].type === "line" && connectedObjects[i].counted) {
          disconnectedGroup.lines++;
        } else if (connectedObjects[i].type === "line" && !connectedObjects[i].counted) {
          disconnectedGroups.push(disconnectedGroup);
          disconnectedGroup = { lines: 0, circles: [] };
        } else if (connectedObjects[i].type === "circle") {
          disconnectedGroup.circles.push(connectedObjects[i]);
        }
      }

      disconnectedGroups.push(disconnectedGroup);

      for (var j = 0; j < disconnectedGroups.length; j++) {
        for (var k = 0; k < disconnectedGroups[j].circles.length; k++) {
          if (disconnectedGroups[j].circles[k].id === object.id) {
            if (disconnectedGroups[j].lines <= 1) {
              return false;
            }
          }
        }
      }

      return true;
    },

    canObjectBeDeleted: function(object) {
      if (object.multiDrawingLink) {
        self.callback({ name: self.CALLBACK.notifyActionPreventedCallBack, type: "notify", data: { message: "You cannot delete a linked point to a run on another drawing." } });
        return false;
      }

      //if we're down to 2 points in a connected line, they can't delete any more points.
      var connectedObjects = self.selectors.getObjectGroup(object.groupId);

      if (!connectedObjects || connectedObjects[0] === undefined) {
        self.callback({ name: self.CALLBACK.notifyActionPreventedCallBack, type: "notify", data: { message: "An error occured while deleting a point. Please try again shortly." } });
        return false;
      }

      //last object in a group can't be deleted
      if (object.takeoffId && connectedObjects.length <= 1 && (connectedObjects[0].groupType === "pointGroup" || connectedObjects[0].groupType === "searchResults")) {
        self.callback({ name: self.CALLBACK.notifyActionPreventedCallBack, type: "notify", data: { message: "You cannot delete the last point on a count linked to estimating." } });
        return false;
      }

      if (object.connectionIds && object.connectionIds.length >= 3) {
        self.callback({ name: self.CALLBACK.notifyActionPreventedCallBack, type: "notify", data: { message: "Object has multiple connected objects, deleting is restricted, please use shift+del to remove the entire object." } });
        return false;
      }

      if (connectedObjects.length <= 3 && connectedObjects[0].groupType === "connectedLine") {
        self.callback({ name: self.CALLBACK.notifyActionPreventedCallBack, type: "notify", data: { message: "You cannot delete any more individual points, press Shift+DEL to delete the whole object." } });
        return false;
      }

      return true;
    },

    destroyObject: function(object) {
      if (object.decorations) object.removeDecorations();
      self.canvas.remove(object);
    },

    clearCanvasTextObjects: function() {
      self.canvas.remove(self.circleLengthText);
      self.canvas.remove(self.circleAreaText);
      self.canvas.remove(self.rectangleLengthText);
      self.canvas.remove(self.rectangleAreaText);
    },

    isCanvasEmpty: function() {
      if (self.canvas.getObjects().length > 0) return false;
      else return true;
    },

    deleteLineConnections(lineId, connectedObjects) {
      for (var obj in connectedObjects) {
        if (connectedObjects.hasOwnProperty(obj)) {
          if (connectedObjects[obj].type === "circle" && connectedObjects[obj].connectionIds) {
            connectedObjects[obj].removeConnection(lineId);
          }
        }
      }
    },

    connectLineByOrdinal(connection, ordinal, connectedObjects) {
      // move inc line from object to next vertex in connectedObjects

      for (var obj in connectedObjects) {
        if (connectedObjects.hasOwnProperty(obj)) {
          if (connectedObjects[obj].type === "circle" && connectedObjects[obj].ordinal === ordinal) {
            self.connections.connect(connectedObjects[obj], connection);
            connectedObjects[obj].updateConnections();
          }
        }
      }
    },

    /**
     * @return {Promise<string[]>}
     */
    cloneObjects(objects) {
      const promises = [];

      objects.forEach(obj => {
        const promise = new Promise((resolve, reject) => {
          try {
            obj.clone(cloneResult => {
              resolve(cloneResult);
            });
          } catch(e) {
            reject(e);
          }
        });
        promises.push(promise);
      });

      return Promise.all(promises);
    },
  };

  return self;
})(MEPCanvas || {});

var MEPCanvas = (function(self) {
    /** General mouse movement and click events
     * This function is called inside the init method in canvas.manager.js 
     * and adds listeners and handlers for the following mouse events.
     * contextmenu (right click)
     * mouse:down (left click)
     * mouse:up (left click)
     * mouse:over
     * mouse:out
     */

  self.bindCursorEvents = function() {
    
    // Right click context menu
    fabric.util.addListener(document.getElementsByClassName("upper-canvas")[0], "contextmenu", function(event) {
      if (self.mode.name === self.MODES.pan || self.mode.name === "Auto Count" || self.mode.name.toLowerCase() === "reviewondrawing" || self.canvasLock) {
        event.preventDefault();
        return;
      }

      var objectFound = false;
      var topObject = 0;
      var object = {};
      var activeRun = false;
      var runLength = 0;
      var runType = self.tool.name;
      var objects = [];
      var selObjectId = null;

      if (self.currentRun.length > 0 || self.runInProgress) {
        activeRun = true;
        runLength = self.currentRun.length;
      }

      var clickPoint = new fabric.Point(event.offsetX, event.offsetY);
      object.clickPoint = clickPoint;
      event.preventDefault();

      if(!activeRun && !self.showStaticContextMenu){
        return;
      }

      if (!activeRun) {
        self.canvas.forEachObject(function(obj) {
          if (obj.containsPoint(clickPoint)) {
            objectFound = true;
            object = obj;
            object.clickPoint = clickPoint;
            var objIndex = self.canvas.getObjects().indexOf(obj);
            if (objIndex > topObject) {
              topObject = objIndex;
              object = obj;
              object.clickPoint = clickPoint;
            }
          } else {
            object.clickPoint = clickPoint;
          }
        });


        if (objectFound && object.evented) {
          if (object.specialType === "textDecoration")
            //no context menu for length indicators.
            return;

          if (!object.selectable && self.detached)
            //no context menu if running in detached mode and object is linked
            return;

          if (object.locked && object.type !== "rectangleWorkspace") return;

          if (object.groupType) runType = object.groupType;

          selObjectId = object.id;

          if (self.groupMode) {
            objects = self.selectors.getObjectGroup(object.groupId);
            for (var item in objects) {
              if (objects.hasOwnProperty(item)) {
                objects[item].set("active", true);
              }
            }
          } else {
            object.set("active", true);
            objects.push(object);
          }
        }
      }

      //build new object for context call back that is the click point and the object group
      var contextInfo = {
        clickPoint: clickPoint,
        objects: objects,
        activeRun: activeRun,
        runType: runType,
        runLength: runLength,
        selObjectId: selObjectId
      };
      self.canvas.requestRenderAll();
      self.callback({ name: self.CALLBACK.openContextMenuCallBack, type: "notify", data: { contextInfo: contextInfo } });
      self.contextOpen = true;
    });

    //left click of object in review on drawing search results 
    self.canvas.on("mouse:down", function(event) {
      if (self.mode.name.toLowerCase() === "select" && event.e.which === 2) {
        self.canvas.selection = false;
      }

      if (self.mode.name.toLowerCase() === "reviewondrawing" && event.e.which === 1) {
        var color;
        if (event.target && event.target.fill === "rgba(255,255,0,0.4)") {
          return;
        } else if (event.target.selected === true) {
          color = "rgba(255,0,0,0.4)"; //red
          event.target.selected = false;
        } else {
          color = "rgba(0,255,0,0.4)"; //green
          event.target.selected = true;
        }
        
        self.callback({ name: self.CALLBACK.updateAnnotationReviewCallback, type: "notify", data: {target: event.target, color: color } });
      }
    });

    //clears context or active selection on mouse up
    self.canvas.on("mouse:up", function(event) {
      if (self.mode.name.toLowerCase() === "select" && event.e.which === 2) {

      }

      if (self.contextOpen && !event.e.ctrlKey) {
        self.callback({ name: self.CALLBACK.closeContextMenuCallBack, type: "notify", data: {} });
        self.contextOpen = false;
        if (self.activeSelectionGroupId) self.utils.deselectObjectsByGroup(self.activeSelectionGroupId);

        self.callback({ name: self.CALLBACK.selectionClearedCallBack, type: "notify", data: {} });
      }

      if (self.tempObjects.length > 0) {
        for (var obj in self.tempObjects) {
          if (self.tempObjects.hasOwnProperty(obj)) {
            self.canvas.remove(self.tempObjects[obj]);
          }
        }
        self.tempObjects.length = 0;

        self.callback({ name: self.CALLBACK.selectionClearedCallBack, type: "notify", data: {} });
      }
    });

    //mouse over handler for displaying specific info of object, e.g. tooltips for the canvas
    self.canvas.on("mouse:over", function(e) {
      if (!self.runInProgress) {
        var tooltipInfo = { display: false };

        if (e.target !== null && e.target.selectable) {
          self.hasTarget = true;
        } else {
          self.hasTarget = false;
        }

        if (e.target !== null && e.target.selectable && e.target.supportHover) {
          var coords = new fabric.Point(event.offsetX, event.offsetY);
          tooltipInfo = {
            object: e.target,
            coords: coords,
            display: true
          };
        }

        self.callback({ name: self.CALLBACK.displayTooltipCallBack, type: "notify", data: { tooltipInfo: tooltipInfo } });
      }
    });

    //clear tooltips
    self.canvas.on("mouse:out", function(e) {
      self.hasTarget = false;
    });
  };

  return self;
})(MEPCanvas || {});

var MEPCanvas = (function(self) {
  // key handler for canvas events
  // needs to be consolidated with angular key event handlers or rethought entirely
  // Im not entirely sure this is even working.
  self.bindKeyboardEvents = function() {
    var lastDownTarget;
    var element = self.canvas.upperCanvasEl;

    $(document).mousedown(function(e) {
      if (lastDownTarget) {
        if (e.target.id !== "addToRunClick") {
          lastDownTarget = e.target;
        }
      } else {
        lastDownTarget = e.target;
      }
    });

    $(document).keydown(function(e) {
      if (lastDownTarget === element && $(":focus").length === 0) {
        // monitor hot keys
        self.keys.pressedKeys[e.keyCode] = 1;
        self.keys.manager.keyHandler(e);
        self.keys.active = e.key;
        self.keys.activeCode = e.keyCode;
        self.keys.shift = e.shiftKey;
        self.keys.ctrl = e.ctrlKey;
        self.keys.alt = e.altKey;
        if (self.keys.activeCode === self.HOTKEYS.spacebar) {
          self.utils.setCursors(self.CURSORS.default, self.CURSORS.hover);
        }
        self.canvas.fire("key:down", e);

        // Prevent bubbling
        // Keyboard events should use our key:down method
        // Helps stop page scrolling when using cursor keys

        // I re-enabled bubbling to fix the pass through to the UI hotkey handler in angular, did not see an issue with cursor keys
        return true;
      }
    });

    $(document).keyup(function(e) {
      if (lastDownTarget === element && $(":focus").length === 0) {
        // turn off hotkeys.
        self.keys.pressedKeys[e.keyCode] = 0;
        self.keys.active = null;
        self.keys.activeCode = null;
        self.keys.shift = false;
        self.keys.ctrl = false;
        self.keys.alt = false;
        self.canvas.fire("key:up", e);
        if (self.runInProgress) {
          self.utils.setCursors(self.CURSORS.activeTool, self.CURSORS.activeTool);
        }
        e.preventDefault();
        // Prevent bubbling
        // Keyboard events should use our key:up method
        // Helps stop page scrolling when using cursor keys

        // I re-enabled bubbling to fix the pass through to the UI hotkey handler in angular, did not see an issue with cursor keys
        return true;
      }
    });
  };

  return self;
})(MEPCanvas || {});

var MEPCanvas = (function(self) {
  /** Special handlers for canvas object events
   * Fabric fires these events internally and we tap into them to provide specific MEP features
   * Extends the following events
   *    object:moving
   *    object:modified
   *    key:down
   *    object:added
   *    selection:updated
   *    selection:cleared
   *    selection:created
   */
  

  self.bindObjectEvents = function() {
    self.canvas.on(self.EVENTS.newObjectAdded, onNewObjectAdded);
    self.canvas.on("object:moving", onObjectMoving);
    self.canvas.on("object:modified", onObjectModified);
    self.canvas.on("key:down", onKeyDown);
    self.canvas.on("object:added", onObjectAdded);
    self.canvas.on("selection:updated", onObjectSelected);
    self.canvas.on("selection:cleared", selectionCleared);
    self.canvas.on("selection:created", onObjectSelected);

    function onNewObjectAdded(object) {
      self.data.saveObject(object, {isNew: true, unCount: false, notify:true, context: null});
      self.canvas.remove(self.rectangleAreaText);
      self.canvas.remove(self.rectangleLengthText);
      self.canvas.remove(self.circleAreaText);
      self.canvas.remove(self.circleLengthText);
    }

    // object modified; fired after drag event
    function onObjectModified(event) {
      if (self.mode.name === self.MODES.pan || self.mode.name === "Auto Count") {
        return;
      }

      self.processEvent.added = true;
      var unCount = false;
      if (event.target.id === undefined) {
        return;
      }
      self.canvas.remove(self.rectangleAreaText);
      self.canvas.remove(self.rectangleLengthText);
      self.canvas.remove(self.circleAreaText);
      self.canvas.remove(self.circleLengthText);

      if (event.target.type === "rect" || event.target.type === "rectangleWorkspace") {
        event.target.resizeToScale();
        var newDimensions = self.calculate.rectanglePerimeterAndArea(event.target.width, event.target.height, event.target.detailScaleMultiplier);

        event.target
          .set("rawLength", newDimensions.rawLength)
          .set("length", newDimensions.calcLength)
          .set("area", newDimensions.area);
      }

      if (event.target.type === "circle") {
        event.target.resizeToScale();
        self.calculate.circleDimensions(event.target, event.target.radius);
      }

      if (event.target.type === "polygon") {
        event.target.resizeToScale();
        self.calculate.polygonArea(event.target);
        self.calculate.polygonPerimeter(event.target);
      }
      if (event.target.groupType !== "calibrationLine") {
        if (event.target.groupType === "connectedPolygon" || event.target.groupType === "connectedLine" || event.target.groupType === "dimensionLine" || event.target.groupType === "pointGroup" || event.target.groupType === "arrow") {
          self.data.saveGroupByObject(event.target, {isNew: false, unCount: unCount, notify:true, context: null, runEnded: false});
        } else {
          self.data.saveObject(event.target, {isNew: false, unCount: unCount, notify:true, context: null});
        }
      }
      var objects = self.selectors.getObjectGroup(event.target.groupId);

      self.callback({ name: self.CALLBACK.objectsSelectedCallBack, type: "notify", data: { group: objects, isExternal: false } });
    }

    // delete object via keypress (del)
    function onKeyDown(event) {
      var active = self.selectors.getActiveObject();
      var object = active[0];
      var delAll = false;
      if (object) {
        switch (event.which) {
          case self.HOTKEYS.Delete:
            if (self.notifyOnDelete){
              self.callback({ name: self.CALLBACK.deleteAnnotationCallBack, type: "notify", data: object });
              break;
            }
            
            if (event.shiftKey) {
              delAll = true;
            }
            self.data.deleteObject(object, {removeGroup:delAll, hardDelete: true});
            break;
        }
      }
    }

    //object added to canvas
    function onObjectAdded(e) {
      if (self.processEvent.added) {
        self.utils.setObjectSelectionBehavior(e.target);

        if (e.target.apprentice !== undefined) {
          if (e.target.apprentice === true) {
            self.utils.setObjectSpecialStyle(e.target);
          }
        }

        if (e.target.counted !== undefined) {
          //these are decorative annotations, not takeoff, so they'll never be counted
          if (e.target.type !== "stickyNote" && e.target.type !== "path") {
            if (e.target.counted === false) {
              self.utils.setObjectSpecialStyle(e.target);
            }
          }
        }

        // first pass user annotation restrictions if user ids don't match the annotation or the user is not an admin disable all interaction
        if (e.target.userId !== undefined) {
          if (e.target.userId !== self.activeUser.id && self.activeUser.admin !== true) {
            e.target.selectable = false;
            e.target.disableUpdate = true;
          }
        }
      }
    }

    //object selected
    function onObjectSelected(e) {
      var selObject = e.target;
      var clickPoint;
      if (!selObject.type) {
        //nothing selected or group selection created
        return;
      }

      if (self.activeSelectionGroupId && self.activeSelectionGroupId !== selObject.groupId) self.utils.deselectObjectsByGroup(self.activeSelectionGroupId);
      else if (self.activeSelectionGroupId === selObject.groupId) {
        return;
      }

      var toggleCount = false;
      if (self.processEvent.select) {
        if (self.mode.name === self.MODES.pan || self.mode.name === "Auto Count") {
          return;
        }
        if (e.e !== undefined) {
          if (self.keys.active && self.keybindings["uncount"] && self.keys.active.toUpperCase() === self.keybindings["uncount"].toUpperCase()) {
            toggleCount = true;
          }
        }

        if (selObject.type === "text") {
          return;
        }

        if (selObject.oCoords) {
          var x = (selObject.oCoords.tl.x + selObject.oCoords.tr.x) / 2;
          var y = selObject.oCoords.tl.y;
          clickPoint = new fabric.Point(x, y);
        } else {
          clickPoint = new fabric.Point(e.e.offsetX, e.e.offsetY);
        }

        if (self.tool.name === "") {
          if (toggleCount) {
            selObject.counted = !selObject.counted;
            self.utils.setObjectSpecialStyle(selObject);
            self.data.saveGroupByObject(selObject, {isNew: false, unCount: false, notify:true, context: null, runEnded: false});
          }
          var group = null;
          if (self.groupMode === true) {
            var groupId = "";
            if (selObject.groupId === undefined) {
              if (selObject._objects && selObject._objects.length > 0) {
                groupId = selObject._objects[0].groupId;
              }
            } else {
              groupId = selObject.groupId;
            }

            group = self.utils.selectObjectsByGroup(groupId);
          }

          if (group) {
            self.callback({ name: self.CALLBACK.objectsSelectedCallBack, type: "notify", data: { group: group, targetObject: selObject, isExternal: false, clickPoint: clickPoint } });
          } else {
            self.callback({ name: self.CALLBACK.objectsSelectedCallBack, type: "notify", data: { group: [selObject], targetObject: selObject, isExternal: false, clickPoint: clickPoint } });
          }
        }
      }
    }

    // active multiple object selection cleared
    function selectionCleared(e) {
      if (self.processEvent.select) {
        if (self.activeSelectionGroupId) self.utils.deselectObjectsByGroup(self.activeSelectionGroupId);

        self.callback({ name: self.CALLBACK.selectionClearedCallBack, type: "notify", data: {} });
      }
    }

    //object being moved via cursor  updates connections and decorations
    function onObjectMoving(e) {
      if (self.processEvent.moving) {
        if (self.mode.name === self.MODES.pan || self.mode.name === "Auto Count" || self.tool.name !== "") {
          return;
        }
        self.processEvent.added = false;

        var p = e.target;

        if (p.line1 && p.line1.decorations) p.line1.showDecorations(false);

        if (p.line2 && p.line2.decorations) p.line2.showDecorations(false);

        if (p.decorations) p.showDecorations(false);

        if (p.type === "circle" && p.decorations) {
          p.updateDecorations();
          p.showDecorations(true);
        }

        if ((p.type === "circle" || p.type === "triangle" || p.type === "amorphousVertex") && p.connections) {
          p.updateConnections();
        }

        var angle;

        if (p.type === "circle" && p.arrow !== undefined && p.line2 !== undefined) {
          angle = self.calculate.lineAngle(p.line2.x1, p.line2.y1, p.line2.x2, p.line2.y2);
          p.arrow.angle = angle + 90;
        }
      }
    }
  };

  return self;
})(MEPCanvas || {});

var MEPCanvas = (function (self) {
/** This mode draws crosshairs centered on the cursor that extend to the height and width of the canvas. 
 * set self.mode.name = 'crosshair' to enable
 * 
 *  todo compare performance of this implementation with the CSS version from LCC
*/

    self.bindCrosshairMode = function () {
        var horizontalLine, verticalLine;
        var isCrosshair = function () {
            return 'crosshair' === self.mode.name.toLowerCase();
        };

        self.canvas.on('mouse:move',
            function (event) {
                if (isCrosshair()) {
                    self.canvas.remove(horizontalLine);
                    self.canvas.remove(verticalLine);
                    var pointer = self.canvas.getPointer(event.e);
                    var points = [pointer.x, pointer.y, pointer.x, pointer.y];
                    if (!horizontalLine) {
                        horizontalLine = new fabric.Line(points, {
                            strokeWidth: 1,
                            fill: 'black',
                            stroke: 'black',
                            originX: 'center',
                            originY: 'center',
                            selectable: false,
                            evented: false
                        });
                    }
                    if (!verticalLine) {
                        verticalLine = new fabric.Line(points, {
                            strokeWidth: 1,
                            fill: 'black',
                            stroke: 'black',
                            originX: 'center',
                            originY: 'center',
                            selectable: false,
                            evented: false
                        });
                    }
                    horizontalLine.set({ x1: -200, x2: self.canvas.width+200, y2: pointer.y, y1: pointer.y });
                    verticalLine.set({ x1: pointer.x, x2: pointer.x, y2: self.canvas.height+200, y1: -200 });
                    self.canvas.add(horizontalLine);
                    self.canvas.add(verticalLine);
                    self.canvas.requestRenderAll();

                }

            });

        self.canvas.on(self.EVENTS.toggleCrosshair, function (e) {
            self.canvas.remove(horizontalLine);
            self.canvas.remove(verticalLine);
            self.canvas.requestRenderAll();
        });

    };


    return self;
}(MEPCanvas || {}));
var MEPCanvas = (function(self) {
  /** Canvas pan/zoom handler (always active unless in active run)
 *  left click and drag moves canvas view port around 
 *  mouse wheel zooms in or out
 *  keyboard arrow keys pan 
*/

  self.bindPanMode = function() {
    var mouseDown = false;

    var isPatternSearch = function() {
      return "Auto Count" === self.mode.name;
    };

    var canPan = function(event) {
      let button = -1;
      if(event && event.button)
        button = event.button;

      let allowed = !isPatternSearch() && !self.hasTarget && (!self.runInProgress || self.keys.activeCode === self.HOTKEYS.spacebar || button === 1 || self.mode.name === self.MODES.pan);

      return allowed;
    };

    var panKey = function(key) {
      var panKeys = [37, 38, 39, 40];
      var allowed = panKeys.includes(key);
      return allowed;
    };

    self.canvas.on("mouse:down:before", function(event) {
      if (canPan(event.e) && !mouseDown) {
        self.utils.setCursors(self.CURSORS.panning, self.CURSORS.panning);
        // self.canvas.defaultCursor = "grabbing"; // does not always show grabbing cursor, no clue why
        // self.canvas.hoverCursor = "grabbing";
        mouseDown = true;
        self.canvas.selection = false;

        self.canvas.requestRenderAll();
      }
    });

    self.canvas.on("mouse:move", function(event) {
      if (mouseDown) {
        var delta = new fabric.Point(event.e.movementX, event.e.movementY);
        self.canvas.relativePan(delta);
        self.canvas.requestRenderAll();
      }
    });

    self.canvas.on("key:down", function(event) {
      if (panKey(event.keyCode)) {

        var delta;

        switch (event.keyCode) {
          case 39: //pan left on right arrow
            delta = new fabric.Point(-self.PANSTEP * self.canvas.getZoom(), 0);
            break;
          case 40: //pan up on down arrow
            delta = new fabric.Point(0, -self.PANSTEP * self.canvas.getZoom());
            break;

          case 37: //pan right on left arrow
            delta = new fabric.Point(self.PANSTEP * self.canvas.getZoom(), 0);
            break;

          case 38: //pan down on up arrow
            delta = new fabric.Point(0, self.PANSTEP * self.canvas.getZoom());
            break;

          default:
            break;
        }

        self.canvas.relativePan(delta);
        self.canvas.requestRenderAll();
      }
    });

    self.canvas.on("mouse:up", function(event) {
      if (mouseDown) {
        if(self.mode.name === self.MODES.pan){
          self.utils.setCursors(self.CURSORS.default, self.CURSORS.default);
        }    
        else if(self.runInProgress){
          self.utils.setCursors(self.CURSORS.activeTool,self.CURSORS.activeTool);
        }   
        else {
          self.utils.setCursors(self.CURSORS.default, self.CURSORS.hover);
        }

        self.canvas.selection = true;
        if(event.e.button ===2){
          self.utils.setCursors(self.CURSORS.panning, self.CURSORS.panning);
        }
        else{
          mouseDown = false;
        }
      }
    });

    self.canvas.on("pan:cancelled", function(event) {
      mouseDown = false;
      self.utils.setCursors(self.CURSORS.default, self.CURSORS.default);
    });

    self.canvas.on("mouse:wheel", event => {
      const delta = event.e.wheelDelta ? event.e.wheelDelta / 10 : event.e.detail ? -event.e.detail : 0;

      let zoom = self.canvas.getZoom() + delta / 100;

      if (zoom > 5) zoom = 5;
      if (zoom < 0.1) zoom = 0.1;

      self.canvas.zoomToPoint({ x: event.e.offsetX, y: event.e.offsetY }, zoom);
      self.canvas.requestRenderAll();
      event.e.preventDefault();
      event.e.stopPropagation();
    });
  };

  return self;
})(MEPCanvas || {});

var MEPCanvas = (function (self) {
/** Puts the canvas in pattern search capture mode
 *  changes click and drag behavior to draw a dotted line rectangle around an area to search and 
 *  mouse up sends the coordinates to the self.CALLBACK.patternSearchAreaCallBack callback
 *  
*/
    self.bindModePatternSearch = function() {
        var mouseState, rectangle, mouseStartCoord;
        var isPatternSearch = function() {
            return 'Auto Count' === self.mode.name;
        };
        var options = {
            groupId: '',
            groupType: 'searchBox',
            detailScaleMultiplier: null,
            workspaceId: '',
            baseStrokeDashArray: [4, 4],
            strokeWidth: 2

        };
        self.canvas.on('mouse:down',
           function (event) {
               if (isPatternSearch() && event.button !== 2) {
                   self.canvas.remove(rectangle);
                   mouseStartCoord = self.canvas.getPointer(event.e);
                   mouseState = 'down';
                   self.canvas.selection = false;
                   options.groupId = self.utils.generateGuid();
                   rectangle = self.objects.buildRectangle(options, mouseStartCoord.y, mouseStartCoord.x, 0, 0);
                   self.utils.setObjectSpecialStyle(rectangle);
                   rectangle.setCoords();
                   self.canvas.add(rectangle);               
               }
           });

        self.canvas.on('mouse:move',
            function (event) {

                if (isPatternSearch() && mouseState === 'down') {
                    // Resize object as mouse moves
                    var coords = self.canvas.getPointer(event.e);

                    var width = coords.x - mouseStartCoord.x;
                    var height = coords.y - mouseStartCoord.y;
                   

                    var centerX, centerY;
                    if (event.e.altKey) {
                        centerX = mouseStartCoord.x;
                        centerY = mouseStartCoord.y;
                        width *= 2; 
                        height *= 2;
                    } else {
                        centerX = mouseStartCoord.x + 0.5 * width;
                        centerY = mouseStartCoord.y + 0.5 * height;
                    }
                    self.calculate.rectangleDimensions(rectangle, Math.abs(width), Math.abs(height));
                    rectangle.set('left', centerX).set('top', centerY);
                    rectangle.setCoords();
                    self.canvas.requestRenderAll();
                }
            });

        self.canvas.on('mouse:up',
            function (event) {
                if (isPatternSearch() && event.button !== 2) {
                    self.clearSelection();
                    
                    var objectFound = false;
                    var object = {};
                    var clickPoint = new fabric.Point(event.e.offsetX, event.e.offsetY);
                    object.clickPoint = clickPoint;

                    mouseState = 'up';
                    self.canvas.forEachObject(function(obj) {
                        if (!objectFound && obj.containsPoint(clickPoint)) {
                            objectFound = true;
                            object = obj;
                            object.clickPoint = clickPoint;
                        } else {
                            object.clickPoint = clickPoint;
                        }
                    });
                    
                    if (object.type === 'rectangleWorkspace') {
                        object.width = object.width * object.scaleX;
                        object.height = object.height * object.scaleY;
                        self.calculate.rectangleDimensions(object, Math.abs(object.width), Math.abs(object.height)); 
                    }

                    self.callback({ name: self.CALLBACK.patternSearchAreaCallBack, type: "notify", data: { object: object } });

                }

            });

    };


    return self;
}(MEPCanvas || {}));
(function (global) {
    'use strict';

    var fabric = global.fabric || (global.fabric = {}),
        extend = fabric.util.object.extend;

    if (fabric.AmorphousVertex) {
        fabric.warn('fabric.AmorphousVertex is already defined');
        return;
    }

    var stateProperties = fabric.Object.prototype.stateProperties.concat();
    stateProperties.push('rx', 'ry', 'x', 'y');

    /**
     * AmorphousVertex class
     * custom shape with the behavioral properties of a circle, can be attached to lines
     * lineEnding property determines what shape to draw: 'singleLine', 'doubleLine', 'circle', 'arrow', 'reverseArrow'
     * if no lineEnding provided, vertex will default to a square
     * @class fabric.AmorphousVertex
     * @extends fabric.Object
     */
    fabric.AmorphousVertex = fabric.util.createClass(fabric.Object, {
        type: 'amorphousVertex',
        initialize: function (options) {
            options || (options = {});
            this.callSuper('initialize', options);

        },
        toObject: function () {
            return fabric.util.object.extend(this.callSuper('toObject'), {});
        },
        _render: function (ctx) {
      
            ctx.fillStyle = this.stroke;
            ctx.stokeStyle = this.stroke;
            ctx.lineWidth = 2;

            ctx.save();

            if (this.lineEnding === 'singleLine') {
                ctx.beginPath();
                ctx.moveTo(0, -20);

                ctx.lineTo(0, 20);

                ctx.stroke();
                ctx.closePath();
            } else if(this.lineEnding === 'doubleLine') {
                ctx.beginPath();
                ctx.moveTo(0, -20);

                ctx.lineTo(0, 20);

                ctx.stroke();
                ctx.closePath();

                ctx.beginPath();
                ctx.moveTo(-7, 7);
                ctx.lineTo(7, -7);
                ctx.stroke();
                ctx.closePath(); 
            } else if (this.lineEnding === 'circle') {
                ctx.beginPath();
                ctx.arc(0, 0, 4, 0, 2 * Math.PI, false);
                ctx.fill();
                ctx.stroke();
                ctx.closePath();
            } else if (this.lineEnding === 'arrow') {
                ctx.beginPath();
                ctx.moveTo(0, -4);
                ctx.lineTo(0, 4);
                ctx.stroke();
                ctx.closePath();

                ctx.beginPath();
                ctx.moveTo(0, 1.5);
                ctx.lineTo(-20, 8);
                ctx.lineTo(-20, -8);
                ctx.lineTo(0, -1.5);
                ctx.closePath();

                ctx.fillStyle = this.stroke;
                ctx.fill();
            } else if (this.lineEnding === 'reverseArrow') {
                ctx.beginPath();
                ctx.moveTo(0, -4);
                ctx.lineTo(0, 4);
                ctx.stroke();
                ctx.closePath();

                ctx.beginPath();
                ctx.moveTo(0, 1.5);
                ctx.lineTo(20, 8);
                ctx.lineTo(20, -8);
                ctx.lineTo(0, -1.5);
                ctx.closePath();

                ctx.fillStyle = this.stroke;
                ctx.fill();
            }
            else {
                ctx.fillRect(-5, -5, 10, 10); //square
            }
     

            ctx.restore();

        }
    });

    fabric.AmorphousVertex.fromObject = function (object, callback, forceAsync) {
        return fabric.Object._fromObject('AmorphousVertex', object, callback, forceAsync);
    }

})(typeof exports !== 'undefined' ? exports : this);
(function (global) {
    // Adds new properties to the fabric object and includes them in serilialization
    // TODO trim the amount of properties, canvas objects should only have propeties required to render them on the screen 
    // business logic should be handled outside of the canvas.
    // removed 
    // 'takeoffItem'
    // 'jobId',
    // 'apprentice',
    // 'styleId', 'layerId',
    // 'industry',
    // 'layer',

    fabric.Object.prototype.toObject = (function (toObject) {
        return function (propertiesToInclude) {
            propertiesToInclude = (propertiesToInclude || []).concat(
                ['drawingId', 'searchId',  'id', 'userId', 'userName', 'groupId', 'groupType', 'takeoffId', 'workspaceId', 'ordinal',
                    'line1Id', 'line2Id',  'counted', 'elevation', 'rawLength', 'length', 'locked',
                    'area', 'isoLength', 'detailScale', 'detailScaleMultiplier', 'isIsometric', 'linePattern',
                    'hidden', 'baseStroke', 'baseVertexStroke', 'baseFill', 'baseStrokeDashArray', 'systemId', 'picklistId',
                  'lineEnding', 'relatedVertexId', 'version', 'multiDrawingLink', 'adder', 'linkedView', 'svgPath',  'supportHover', 'connectionIds'
              ]
            );
            return toObject.apply(this, [propertiesToInclude]);
        };
    })(fabric.Object.prototype.toObject);

    // prototype functions and global object configs
    fabric.Object.prototype.originX = fabric.Object.prototype.originY = 'center';

    fabric.Group.prototype.hasControls = false;


    fabric.Object.prototype.resizeToScale = function () {
        // resizes an object that has been scaled (e.g. by manipulating the handles), setting scale to 1 and recalculating bounding box where necessary
        switch (this.type) {
            case "circle":
                this.radius *= this.scaleX;
                this.scaleX = 1;
                this.scaleY = 1;
                break;
            case "ellipse":
                this.rx *= this.scaleX;
                this.ry *= this.scaleY;
                this.width = this.rx * 2;
                this.height = this.ry * 2;
                this.scaleX = 1;
                this.scaleY = 1;
                break;
            case "polygon":
            case "polyline":
                var points = this.get('points');
                for (var i = 0; i < points.length; i++) {
                    var p = points[i];
                    p.x *= this.scaleX;
                    p.y *= this.scaleY;
                }
                this.scaleX = 1;
                this.scaleY = 1;
                this.width = this.getBoundingBox().width;
                this.height = this.getBoundingBox().height;
                break;
            case "triangle":
            case "line":
            case "rect":
                this.width *= this.scaleX;
                this.height *= this.scaleY;
                this.scaleX = 1;
                this.scaleY = 1;
            default:
                break;
        }
    }

    fabric.Object.prototype.getBoundingBox = function () {
        var minX = null;
        var minY = null;
        var maxX = null;
        var maxY = null;
        switch (this.type) {
            case "polygon":
            case "polyline":
                var points = this.get('points');

                for (var i = 0; i < points.length; i++) {
                    if (typeof (minX) == undefined) {
                        minX = points[i].x;
                    } else if (points[i].x < minX) {
                        minX = points[i].x;
                    }
                    if (typeof (minY) == undefined) {
                        minY = points[i].y;
                    } else if (points[i].y < minY) {
                        minY = points[i].y;
                    }
                    if (typeof (maxX) == undefined) {
                        maxX = points[i].x;
                    } else if (points[i].x > maxX) {
                        maxX = points[i].x;
                    }
                    if (typeof (maxY) == undefined) {
                        maxY = points[i].y;
                    } else if (points[i].y > maxY) {
                        maxY = points[i].y;
                    }
                }
                break;
            default:
                minX = this.left;
                minY = this.top;
                maxX = this.left + this.width;
                maxY = this.top + this.height;
        }
        return {
            topLeft: new fabric.Point(minX, minY),
            bottomRight: new fabric.Point(maxX, maxY),
            width: maxX - minX,
            height: maxY - minY
        }
    }


})(typeof exports !== 'undefined' ? exports : this);
(function (global) {

    'use strict';

    var fabric = global.fabric || (global.fabric = {}),
        extend = fabric.util.object.extend;

    if (fabric.DoubleArrowLine) {
        fabric.warn('fabric.DoubleArrowLine is already defined');
        return;
    }

    /**
     * DoubleArrowLine class
     * @class fabric.DoubleArrowLine
     * @extends fabric.Line
     */
    fabric.DoubleArrowLine = fabric.util.createClass(fabric.Line, {

        type: 'doubleArrowLine',

        initialize: function (element, options) {
            options || (options = {});
            this.callSuper('initialize', element, options);
        },

        toObject: function () {
            return fabric.util.object.extend(this.callSuper('toObject'));
        },

        _render: function (ctx) {

            this.callSuper('_render', ctx);

            ctx.save();

            var xDiff = this.x2 - this.x1;
            var yDiff = this.y2 - this.y1;
            var angle = Math.atan2(yDiff, xDiff);
            ctx.translate((this.x2 - this.x1) / 2, (this.y2 - this.y1) / 2);
            ctx.rotate(angle);

            ctx.beginPath();
            ctx.moveTo(5, 0);
            ctx.lineTo(-10, 5);
            ctx.lineTo(-10, -5);
            ctx.closePath();
            ctx.fillStyle = this.stroke;
            ctx.fill();

            ctx.restore();

        }
    });

    fabric.DoubleArrowLine.fromObject = function (object) {
        return new fabric.DoubleArrowLine([object.x1, object.y1, object.x2, object.y2], object);
    };



})(typeof exports !== 'undefined' ? exports : this);
(function (global) {

    'use strict';

    var fabric = global.fabric || (global.fabric = {}),
        extend = fabric.util.object.extend;

    if (fabric.PolyVertex) {
        fabric.warn('fabric.PolyVertex is already defined');
        return;
    }

    /**
     * PolyVertex class
     * creates a circle that acts as a vertex in a polygon, allows resizing the polygon by dragging the polyvertex
     * @class fabric.PolyVertex
     * @extends fabric.Circle
     */
    fabric.PolyVertex = fabric.util.createClass(fabric.Circle, {

        type: 'polyVertex',

        initialize: function (options) {
            options || (options = {});
            this.callSuper('initialize', options);
                this.set('x', this.left),
                this.set('y', this.top),
                this.set('polygon', options.polygon);
        },

        toObject: function () {
            return fabric.util.object.extend(this.callSuper('toObject'));
        },
        setPointCoordinates: function(newLeft, newTop) {
                this.set('x', newLeft);
                this.set('y', newTop);
                this.set('left', newLeft);
                this.set('top', newTop);

            },
        _render: function (ctx) {
            this.callSuper('_render', ctx);
        }
    });

    fabric.PolyVertex.fromObject = function (object, callback, forceAsync) {
        return fabric.Object._fromObject('PolyVertex', object, callback, forceAsync);
    };


})(typeof exports !== 'undefined' ? exports : this);
(function (global) {

    'use strict';

    var fabric = global.fabric || (global.fabric = {}),
        extend = fabric.util.object.extend;

    if (fabric.StickyNote) {
        fabric.warn('fabric.StickyNote is already defined');
        return;
    }

    var stateProperties = fabric.Object.prototype.stateProperties.concat();
    stateProperties.push('rx', 'ry', 'x', 'y', 'text');

    /**
     * StickyNote class
     * Creates a rectangle with text
     * @class fabric.StickyNote
     * @extends fabric.Textbox
     */

    fabric.StickyNote = fabric.util.createClass(fabric.Textbox, {
        type: 'stickyNote',
        groupType: 'stickyNote',
        initialize: function (options) {
            options || (options = {});
            options.textBackgroundColor = options.backgroundColor;
            options.fill = options.stroke; //text box uses fill for the text color we use stroke in the color picker ui, yay for confusion
            options.padding = 5;
            this.callSuper('initialize', options.text, options);         
        },
        toObject: function () {
            return fabric.util.object.extend(this.callSuper('toObject'));
        },
        _render: function (ctx) {
            this.textBackgroundColor = this.backgroundColor;
            
            this.fill = this.stroke;
            this.padding = 5;
            this.callSuper('_render', ctx);
        }
    });

    fabric.StickyNote.fromObject = function (object, callback, forceAsync) {
        return fabric.Object._fromObject('StickyNote', object, callback, forceAsync);
    };

})(typeof exports !== 'undefined' ? exports : this);
(function (global) {
    'use strict';

    var fabric = global.fabric || (global.fabric = {}),
        extend = fabric.util.object.extend;

    if (fabric.RectangleWorkspace) {
        fabric.warn('fabric.RectangleWorkspace is already defined');
        return;
    }

    var stateProperties = fabric.Object.prototype.stateProperties.concat();
    stateProperties.push('rx', 'ry', 'x', 'y', 'label', 'fontSize', 'fontFamily', 'fontWeight');

    /**
     * WorkSpace class
     * creates a rectangle that supports a label and optional scale
     * @class fabric.RectangleWorkspace
     * @extends fabric.Rect
     */
    fabric.RectangleWorkspace = fabric.util.createClass(fabric.Rect, {
        type: 'rectangleWorkspace',
        groupType: 'rectangleWorkspace',
        initialize: function (options) {
            options || (options = {});
            this.callSuper('initialize', options);
            this.set('label', options.label || '');
            this.set('fontSize', options.fontSize || 10);
            this.set('fontFamily', options.fontFamily || 'Helvetica');
            this.set('fontWeight', options.fontWeight || 'normal');
            this.set('type',  'rectangleWorkspace');
        },
        toObject: function () {
            return fabric.util.object.extend(this.callSuper('toObject'), {
                label: this.get('label'),
                fontSize: this.get('fontSize'),
                fontFamily: this.get('fontFamily'),
                fontWeight: this.get('fontWeight'),
                type:this.get('type')
            });
        },
        _render: function (ctx) {
            this.callSuper('_render', ctx);
            ctx.font = this.fontWeight + ' ' + this.fontSize + 'px ' + this.fontFamily;
            ctx.fillStyle = this.stroke;
            ctx.opacity = 1;
            ctx.fillText(this.label, -this.width / 2 + 5, -this.height / 2 + Number(this.fontSize) +5);
        }
    });

    fabric.RectangleWorkspace.fromObject = function (object, callback, forceAsync) {
        return fabric.Object._fromObject('RectangleWorkspace', object, callback, forceAsync);
    };

})(typeof exports !== 'undefined' ? exports : this);
var MEPCanvas = (function (self) {
/** Arrow Tool
 *  Simple tool to display a line with an arrow, line can be reposititoned by dragging the arrow vertex or the base circle
 * 
 *  canvas.manager.js init calls bindToolArrowLine
 *  set self.tool.name = 'arrowLine' to activate
 * configure styles by changing values of self.toolProperties in canvas.manager.js
 */

    self.bindToolArrowLine = function() {

        var isArrowline = function() {
            return 'arrowLine' === self.tool.name && self.mode.name !== self.MODES.pan;
        };

        var options = {
            groupId: '',
            groupType: 'arrow'
        };

        var runStarted = false;
        var line, arrow, circle;
        var objectsToSave = [];

        self.canvas.on('mouse:up',
            function(event) {
                if (isArrowline() && event.e.button === 0) {

                    if (runStarted) {
                        runStarted = false;
                        options.groupId = '';
                        self.data.saveObjects(objectsToSave, {isNew: true, unCount: false, notify:false, context: null});
                        objectsToSave.length = 0;
                        self.utils.resetActiveTool();
                        return;
                    } else {
                        runStarted = true;
                        var pointer = self.canvas.getPointer(event.e);
                        options.groupId = self.utils.generateGuid();

                        line = self.objects.buildLine(options, [pointer.x, pointer.y, pointer.x, pointer.y]);
                        arrow = self.objects.buildTriangle(options, -45, 20, 20);
                        circle = self.objects.buildCircle(options, line.x2, line.y2, null, line);

                        var connectionStart = [{ attach: "start", line: line, mirror:true, mirrorObj: arrow }];
                        var connectionEnd = [{ attach: "end", line: line, mirror:true, mirrorObj: circle }];  

                        self.connections.connect(
                            circle,
                            connectionStart
                          );

                          self.connections.connect(
                            arrow,
                            connectionEnd
                          );




                        self.canvas.add(line);
                        self.canvas.add(circle);
                        self.canvas.add(arrow);



                        objectsToSave.push(arrow);
                        objectsToSave.push(circle);
                        objectsToSave.push(line);

                    }
                }
            });

        self.canvas.on('mouse:move',
            function(event) {
                if (isArrowline()) {

                    if (!runStarted) {
                        return;
                    }

                    var pointer = self.canvas.getPointer(event.e);

                    line.set({
                        'x2': pointer.x,
                        'y2': pointer.y,
                        "scaleX": self.scale,
                        "scaleY": self.scale
                    });

                    arrow.set({
                        'left': pointer.x,
                        'top': pointer.y,
                        "scaleX": self.scale,
                        "scaleY": self.scale
                    });

                    var angle = self.calculate.lineAngle(line.x1, line.y1, line.x2, line.y2);
                    arrow.angle = angle + 90;
                    arrow.setCoords();
                    line.setCoords();
                    self.canvas.requestRenderAll();
                }
            });
    };

    return self;
}(MEPCanvas || {}));
var MEPCanvas = (function (self) {
 /** Autocount coordinate capture Tool
 *  To be DEPRECATED (see mode.patternSearch.js for new coordinate capture method)
 *  tool that captures the coordinates of a section of the canvas for use with the ecognition pattern search api.
 * 
 * 
 *  canvas.manager.js init calls bindToolAutoCount
 *  set self.tool.name = 'autocount' to activate
 */

    self.bindToolAutoCount = function() {
        var mouseState, rectangle, mouseStartCoord;
        var isAutoCount = function() {
            return 'autocount' === self.tool.name && self.mode.name !== self.MODES.pan;
        };
        var options = {
            groupId: '',
            groupType: 'searchBox',
            detailScaleMultiplier: null,
            workspaceId: '',
            baseStrokeDashArray: [4, 4],
            strokeWidth: 1

        };
        self.canvas.on('mouse:down',
           function (event) {

                if(event.target && event.target.groupType === 'searchBox')
                    return;

               if (isAutoCount() && event.e.button === 0) {
                   mouseStartCoord = self.canvas.getPointer(event.e);
                   mouseState = 'down';
                   self.canvas.selection = false;
                   options.groupId = self.utils.generateGuid();
                   rectangle = self.objects.buildRectangle(options, mouseStartCoord.y, mouseStartCoord.x, 0, 0);
                   self.utils.setObjectSpecialStyle(rectangle);
                   rectangle.setCoords();
                   self.canvas.add(rectangle);               
               }
           });

        self.canvas.on('mouse:move',
            function (event) {

                if (isAutoCount() && mouseState === 'down') {
                    // Resize object as mouse moves
                    var coords = self.canvas.getPointer(event.e);

                    var width = coords.x - mouseStartCoord.x;
                    var height = coords.y - mouseStartCoord.y;
                   

                    var centerX, centerY;
                    if (event.e.altKey) {
                        centerX = mouseStartCoord.x;
                        centerY = mouseStartCoord.y;
                        width *= 2; 
                        height *= 2;
                    } else {
                        centerX = mouseStartCoord.x + 0.5 * width;
                        centerY = mouseStartCoord.y + 0.5 * height;
                    }
                    self.calculate.rectangleDimensions(rectangle, Math.abs(width), Math.abs(height));
                    rectangle.set('left', centerX).set('top', centerY);
                    rectangle.setCoords();
                    self.canvas.requestRenderAll();
                }
            });

        self.canvas.on('mouse:up',
            function (event) {
                if (isAutoCount() && event.e.button === 0) {
                    
                    var objectFound = false;
                    var object = {};
                    var clickPoint = new fabric.Point(event.e.offsetX, event.e.offsetY);
                    object.clickPoint = clickPoint;

                    mouseState = 'up';
                    self.canvas.forEachObject(function(obj) {
                        if (!objectFound && obj.containsPoint(clickPoint)) {
                            objectFound = true;
                            object = obj;
                            object.clickPoint = clickPoint;
                        } else {
                            object.clickPoint = clickPoint;
                        }
                    });
                    
                    if (object.type === 'rectangleWorkspace') {
                        object.width = object.width * object.scaleX;
                        object.height = object.height * object.scaleY;
                        self.calculate.rectangleDimensions(object, Math.abs(object.width), Math.abs(object.height)); 
                    }

                    self.callback({ name: self.CALLBACK.AutoCountAreaCallBack, type: "notify", data: { object: object } });
                    self.utils.resetActiveTool();
                }

            });

    };


    return self;
}(MEPCanvas || {}));
var MEPCanvas = (function(self) {
 /** Brush Tool
 *  Simple tool to allow free hand drawing (like a paint brush)
 * 
 *  canvas.manager.js init calls bindToolBrush
 *  set self.tool.name = 'arrowLine' to activate
 *  configure styles by changing values of self.toolProperties in canvas.manager.js
 */
  
  self.bindToolBrush = function() {
    const TYPE_BRUSH = 'brush';

    const options = {
      groupId: '',
      groupType: TYPE_BRUSH,
    };

    const objectsToSave = [];

    self.canvas.on('mouse:up', createHandler(onMouseUp));
    self.canvas.on('mouse:move', createHandler(onMouseMove));
    self.canvas.on('path:created', createHandler(onPathCreated));
    self.canvas.on('key:down', createHandler(onKeyDown));
    self.canvas.on(self.EVENTS.endRun, createHandler(endRun));
    self.canvas.on(self.EVENTS.cancelRun, createHandler(cancelRun));

    return;

    function onMouseUp() {
      if (self.canvas.isDrawingMode === true) {
        self.canvas.isDrawingMode = false;
      }
    }

    function onMouseMove() {
      if (self.canvas.isDrawingMode === false) {
        self.canvas.isDrawingMode = true;

        self.canvas.freeDrawingBrush.color = self.toolProperties.stroke;
        self.canvas.freeDrawingBrush.width = self.toolProperties.strokeWidth;
      }
    }

    function onPathCreated(event) {
      if (!options.groupId) {
        options.groupId = self.utils.generateGuid();
      }

      const path = self.objects.buildPath(event.path, options);
      objectsToSave.push(path);
      self.currentRun = objectsToSave;
      self.callback({
        name: self.CALLBACK.getCurrentRunCallBack,
        type: 'notify',
        data: {currentRun: self.currentRun},
      });
    }

    function onKeyDown(e) {
      if (e.which === self.HOTKEYS.Enter) {
        endRun();
      } else if (e.which === self.HOTKEYS.Escape) {
        cancelRun();
      }
    }

    function endRun() {
      self.data.saveObjects(objectsToSave, {
        isNew: true,
        unCount: false,
        notify: false,
        context: null,
      });
      resetToolState();
    }

    function cancelRun(external) {
      objectsToSave.forEach(obj => {
        self.canvas.remove(objectsToSave[obj]);
      });

      resetToolState();

      self.callback({
        name: self.CALLBACK.cancelRunCallBack,
        type: 'notify',
        data: {external: Boolean(external)},
      });
    }

    function resetToolState() {
      self.tool.groupId = '';
      self.tool.takeoffId = null;
      options.groupId = '';

      objectsToSave.length = 0;

      self.utils.resetActiveTool();
    }

    /**
     * Creates event handler (function) for this tool.
     * @param {function} handler
     */
    function createHandler(handler) {
      return function(eventArg) {
        if (self.tool && self.tool.name === TYPE_BRUSH) {
          handler(eventArg);
        }
      };
    }
  };

  return self;
})(MEPCanvas || {});

var MEPCanvas = (function (self) {
 /** Scale calibration Tool
 *  captures the distance in pixels between 2 points and calculates the ratio  for use by the scale setting feature
 * 
 *  canvas.manager.js init calls bindToolCalibrateScale
 *  set self.calibratingScale = true to activate
 * 
 * Callbacks: 
 *          self.CALLBACK.calibrationCompleteCallBack
 *          self.CALLBACK.presentCalibratedScaleCallBack    
 */
    self.bindToolCalibrateScale = function() {

        var line, circle, circle2;

        var temp = 0;
        var runStarted = false;
        var options = {
            groupId: '',
            groupType: 'calibrationLine',
            ordinal: 0
        };
        var lastLength = 0;


        self.canvas.on('mouse:up',
            function(o) {
                if (self.calibratingScale && o.e.button === 0) {

                    mouseDown = false;
                    //  isDown = true;
                    self.canvas.selection = false; //this prevents the selection box while dragging
                    self.selection = false;
                    var pointer = self.canvas.getPointer(o.e);

                    var points = [pointer.x, pointer.y, pointer.x, pointer.y];
                    //  startx[temp] = pointer.x;

                    
                    if (line === null || line === undefined) {
                        runStarted = true;

                        line = self.objects.buildLine(options, [pointer.x, pointer.y, pointer.x, pointer.y]);

                        var connection = [{ attach: "start", line: line }];
                        circle = self.objects.buildCircle(options, line.x1, line.y1, null, line);
                        self.connections.connect(
                            circle,
                            connection
                          );
                        self.canvas.add(circle);
                        self.canvas.add(line);
                    } else if (runStarted === true) {
                        var x2, y2;

                        if ((self.polarMode && self.keys.active !== 'Control') || (!self.polarMode && self.keys.active === 'Control')) {

                            var points = self.calculate.calculatePolarAngle(line.x1, line.y1, pointer.x, pointer.y);
                            x2 = points.x2;
                            y2 = points.y2;
                        } else {
                            x2 = pointer.x;
                            y2 = pointer.y;
                        }

                        line.set({ x2: x2, y2: y2 })
                            .set('scaleX', self.scale)
                            .set('scaleY', self.scale);
                        
                            var connections2 = [{ attach: "end", line: line }];

                        circle2 = self.objects.buildCircle(options, line.x2, line.y2, line, null);
                        self.connections.connect(
                            circle2,
                            connections2
                          );
                        runStarted = false;
                        self.canvas.add(circle2);
                        self.canvas.requestRenderAll();
                        self.canvas.fire(self.EVENTS.calculateCalibration);
                    }


                }
            });

        self.canvas.on('mouse:move',
            function(o) {

                if (self.calibratingScale) {

                    if (runStarted) {
                        var pointer = self.canvas.getPointer(o.e);

                        var x2, y2;

                        if ((self.polarMode && self.keys.active !== 'Control') || (!self.polarMode && self.keys.active === 'Control')) {

                            var points = self.calculate.calculatePolarAngle(line.x1, line.y1, pointer.x, pointer.y);
                            x2 = points.x2;
                            y2 = points.y2;
                        } else {
                            x2 = pointer.x;
                            y2 = pointer.y;
                        }
                        line.set({ x2: x2, y2: y2});


                        var rawLength = self.calculate.lineLength(line.x1, line.y1, pointer.x, pointer.y);
                        line.rawLength = parseFloat(rawLength);
                        line.setCoords();
                        self.canvas.requestRenderAll();



                    }
                }
            });

        self.canvas.on(self.EVENTS.calculateCalibration,
            function(o) {
                if (self.knownLength.value > 0 &&
                    self.knownLength.uom !== null &&
                    self.knownLength.uom !== '' && line &&
                    line.rawLength > 0) {
                    calculate();
                }

            });

        self.canvas.on(self.EVENTS.cleanupCalibration,
            function(o) {
                if (self.calibratingScale) {
                    self.canvas.remove(circle);
                    self.canvas.remove(circle2);
                    self.canvas.remove(line);
                    line = null;
                    circle = null;
                    circle2 = null;
                    options = {
                        groupId: '',
                        groupType: 'calibrationLine',
                        ordinal: 0
                    };
                    self.calibratingScale = false;
                    self.canvas.requestRenderAll();
                    self.callback({ name: self.CALLBACK.calibrationCompleteCallBack, type: "notify", data: { } });
                }
            });
         
        self.canvas.on('object:modified',
            function(o) {
                if (self.calibratingScale) {
                    if (self.knownLength.value > 0 &&
                        self.knownLength.uom !== null &&
                        self.knownLength.uom !== '' &&
                        line.rawLength > 0) {

                        var rawLength = self.calculate.lineLength(line.x1, line.y1, line.x2, line.y2);
                        line.rawLength = parseFloat(rawLength);
                        calculate();
                    }
                }
            });


        function calculate() {

            var linePixelsX = line.x1 - line.x2;
            var linePixelsY = line.y1 - line.y2;

            var lineMetersX = linePixelsX;
            var lineMetersY = linePixelsY;

            var displayUoM= null;

            if(self.uomList)
                displayUoM = self.uomList.filter(self.utils.getInUoM)[0];

            var lineLength = (lineMetersX * lineMetersX + lineMetersY * lineMetersY);
            lineLength = Math.sqrt(lineLength).toFixed(2);

            lineLength = (lineLength / self.DRAWING_DPI);
 
            if (self.knownLength.uom.isMetric) {
                lineLength = lineLength * self.CMMULTIPLIER; //comverts to dpcm
                if(self.uomList)
                    displayUoM = self.uomList.filter(self.utils.getCMUoM)[0];
            }

            var simplifiedScaleLength = (self.knownLength.value / lineLength);

            var calculatedScale = {
                screenLength: "1",
                screenUoM: self.knownLength.uom, // displayUoM,
                drawingLength: simplifiedScaleLength.toFixed(2),
                drawingUoM: self.knownLength.uom
            };


            self.canvas.requestRenderAll();


            self.callback({ name: self.CALLBACK.presentCalibratedScaleCallBack, type: "notify", data: { calculatedScale: calculatedScale } });
        }
    };


    return self;
}(MEPCanvas || {}));


var MEPCanvas = (function (self) {
 /** Circle Tool
 *  Draws a simple circle with no connecting lines, circle area and Perimeter are calculated and displayed
 * 
 *  canvas.manager.js init calls bindToolCircle
 *  set self.tool.name = 'circle' to activate
 * 
 * Note: circle is saved in events.object.js onNewObjectAdded  (confusing I know) TODO: make less confusing
 * 
 * Callbacks: 
 *          self.CALLBACK.calibrationCompleteCallBack
 *          self.CALLBACK.presentCalibratedScaleCallBack    
 */

    self.bindToolCircle = function() {


        var options = {
            groupId: '',
            groupType: 'circle',
            detailScaleMultiplier: null,
            workspaceId: ''
        };

        var mouseState, circle, mouseStartCoord;
        var checkedDetailScale = false;
        var isCircle = function() {
            return 'circle' === self.tool.name && self.mode.name !== self.MODES.pan;
        };

        self.canvas.on('mouse:down',
            function(event) {
                if (isCircle()) {
                    mouseStartCoord = self.canvas.getPointer(event.e);
                    mouseState = 'down';
                    options.groupId = self.utils.generateGuid();
                    self.canvas.selection = false;
                    circle = self.objects.buildCircle(options, mouseStartCoord.x, mouseStartCoord.y, null, null);
                    self.utils.setObjectSpecialStyle(circle);
                    circle.setCoords();
                    self.canvas.add(circle);

                    if (!checkedDetailScale) {
                        var detailScale = self.utils.getDetailScale(circle);
                        circle.detailScaleMultiplier = detailScale.detailScaleMultiplier;
                        circle.workspaceId = detailScale.workspaceId;
                        options.detailScaleMultiplier = detailScale.detailScaleMultiplier;
                        options.workspaceId = detailScale.workspaceId;
                        checkedDetailScale = true;
                    }

                }
            });

        self.canvas.on('mouse:move',
            function(event) {

                if (isCircle() && mouseState === 'down') {
                    var coords = self.canvas.getPointer(event.e);
                    var radius = Math.abs(mouseStartCoord.x - coords.x);
                    self.canvas.remove(self.circleAreaText);
                    self.canvas.remove(self.circleLengthText);
                    self.calculate.circleDimensions(circle, radius);

                    // render the dimensions text on the object
                    if (self.DRAWINGSCALE.scaleType !== 'NoScale') {
                        self.circleAreaText.set({ left: circle.left, top: circle.top, text: self.area + ': ' + circle.area + self.DRAWINGSCALE.drawingUoM.abbreviation });
                      //  self.circleAreaText.setText('Area: ' + circle.area + self.DRAWINGSCALE.drawingUoM.abbreviation);
                        self.canvas.add(self.circleAreaText);

                        self.circleLengthText.set({ left: circle.left + 25, top: circle.top + 25, text: self.perimeter + ': ' + circle.length + self.DRAWINGSCALE.drawingUoM.abbreviation });
                        //self.circleLengthText.setText('Perimeter: ' + circle.length + self.DRAWINGSCALE.drawingUoM.abbreviation);
                        self.canvas.add(self.circleLengthText);
                    }
                    self.utils.setObjectSpecialStyle(circle);
                    circle.setCoords();
                    self.canvas.requestRenderAll();
                }
            });

        self.canvas.on('mouse:up',
            function(event) {
                if (isCircle()) {
                    mouseState = 'up';
                    if (circle) {
                        // Remove object if mouse didn't move anywhere
                        var coords = self.canvas.getPointer(event.e);
                        if (coords.x === mouseStartCoord.x && coords.y === mouseStartCoord.y) {
                            self.canvas.remove(circle);
                        } else {
                            circle.setCoords();
                            self.canvas.fire(self.EVENTS.newObjectAdded, circle);
                            circle = null;
                            options.groupId = '';
                            options.detailScaleMultiplier = null;
                            options.workspaceId = '';
                            checkedDetailScale = false;
                            self.canvas.remove(self.circleAreaText);
                            self.canvas.remove(self.circleLengthText);
                            self.utils.resetActiveTool();
                        }
                    }
                    //self.canvas.selection = true;

                    self.canvas.requestRenderAll();
                }

            });
    };


    return self;
}(MEPCanvas || {}));
var MEPCanvas = (function(self) {
 /** ConnectedLine Tool
 *  Tool to draw a 'run' a set of circles with lines connecting them
 *  TODO refactor, this tool has become a Frankensteinian monster of epic proportions
 * 
 *  canvas.manager.js init calls bindToolConnectedLine
 *  set self.tool.name = 'connectedLine' to activate
 * 
 * 
 * Callbacks: 
 *          self.CALLBACK.getCurrentRunCallBack
 *          self.CALLBACK.continueRunCallBack  
 *          self.CALLBACK.endRunCallBack
 *          self.CALLBACK.cancelRunCallBack
 *          self.CALLBACK.displayVerticalInputCallback
 */
 
  self.bindToolConnectedLine = function() {
    var isConnectedLine = function() {
      return self.tool && "connectedLine" === self.tool.name && self.keys.activeCode !== 32 && self.mode.name !== self.MODES.pan;
    };

    var options = {
      groupId: "",
      groupType: "connectedLine",
      ordinal: 0,
      counted: true,
      detailScaleMultiplier: null,
      workspaceId: "",
      elevation: 0,
      radius: 1
    };

    var circle = null;
    var line = null;
    var runStarted = false;
    var lineWithoutLength = false;
    var checkedDetailScale = false;
    var elevationChanged = false;
    var currentElevation = 0;
    var elevationChange = 0;

    var lines = [];
    var objectsToSave = [];

    var isoLengthEntries = [];
    var additionStarts = 0;
    var startDraw = false;
    var groupCount = null;
    var keyboardCapturedData = "";
    var polarActive = false;

    self.canvas.on("mouse:up", function(event) {
      // if (isConnectedLine()) {
      //   if (self.isIsoMode && self.keys.manager.isCapturing()) {
      //     self.keys.manager.endCapture();
      //   }
      // }

      // if we are capturing keyboard input, we need to finish with
      //  space or esc before we can draw the endpoint
      if (isConnectedLine() && !self.keys.manager.isCapturing() && event.e.button === 0) {
        if (self.tool.continuedRun && !runStarted) {
          //set options values to the ones coming from the continued run
          options = setContinuedRunValues(self.tool.runInfo);
        }

        if (self.tool.groupId) options.groupId = self.tool.groupId;

        if (!self.tool.groupId && !options.groupId) {
          options.groupId = self.utils.generateGuid();
        }

        if (self.tool.takeoffId !== null && self.tool.takeoffId !== "") {
          options.takeoffId = self.tool.takeoffId;
        }
        if (self.toolProperties.elevation && self.toolProperties.elevation !== currentElevation) {
          currentElevation = options.elevation = elevationChange = self.toolProperties.elevation;
          elevationChanged = true;
        }

        if (self.tool.takeoffId !== null && self.tool.takeoffId !== "") {
          options.takeoffId = self.tool.takeoffId;
          options.takeoffItem = self.tool.takeoffItem;
        }

        if (self.toolProperties.elevation && self.toolProperties.elevation !== currentElevation) {
          currentElevation = options.elevation = elevationChange = self.toolProperties.elevation;
          elevationChanged = true;
        }

        runStarted = true;
        var pointer = self.canvas.getPointer(event.e);
        var points = [pointer.x, pointer.y, pointer.x, pointer.y];

        //if (self.isIsoMode && lines.length > 0) {
        //    self.keys.manager.addWatchHandler(function (event, keyData) {
        //        self.sendKeyboardInfo(event, keyData);

        //        if (event === 'complete') {
        //            if (!isNaN(parseFloat(keyData.capture))) {
        //                isoLengthEntries.push({
        //                    'ordinal': options.ordinal - 2,
        //                    'value': parseFloat(keyData.capture)
        //                });
        //            }
        //            keyboardCapturedData = parseFloat(keyData.capture);
        //        }
        //    });

        //}

        if (!startDraw) {
          options.ordinal = options.ordinal + 2;

          if (lines.length > 0) {
            objectsToSave.push(line);
          }

          var lengthText = self.decorations.drawLengthText("", { groupType: options.groupType });

          if (polarActive && lines.length > 0) {
            points = [lines[lines.length - 1].x2, lines[lines.length - 1].y2, pointer.x, pointer.y];
            line = self.objects.buildLine(options, points);
          } else {
            line = self.objects.buildLine(options, points);
          }

          self.decorations.attach(line, lengthText, false);
          //line is drawn first but counts second in the run so change the ordinal back one for the next circle.
          options.ordinal = options.ordinal - 1;

          //if ctrl is held down uncount the circle
          if (self.keys.active === self.keybindings["uncount"] || self.keys.active === self.keybindings["uncount"].toUpperCase()) {
            options.counted = false;
          }

          if (lines.length === 0) {
            var connection = [{ attach: "start", line: line }];
            //  var connectionId = [{ attach: "start", lineId: line.id }];
            circle = self.objects.buildCircle(options, line.x1, line.y1, null, line);

            self.connections.connect(circle, connection);

            if (self.tool.continuedRun) {
              //update the first point with the continued run info if this is a continued run
              circle.multiDrawingLink = {
                linkRevisionId: self.tool.runInfo.revisionId,
                linkDrawingName: self.tool.runInfo.drawingName,
                linkPointId: self.tool.runInfo.linkPointId,
                linkLength: self.tool.runInfo.length,
                linkCount: self.tool.runInfo.count,
                thisLength: 0,
                thisCount: 0,
                thisRevisionId: self.drawingId,
                thisDrawingName: self.drawingName,
                allCounts: self.tool.drawingCounts
              };

              var linkText = self.decorations.drawLink("3", { position: "left" });
              self.decorations.attach(circle, linkText, true);
            }
          } else if (polarActive) {
            var connections = [{ attach: "end", line: lines[lines.length - 1] }, { attach: "start", line: line }];
            // var connectionIds = [{ attach: "end", lineId: lines[lines.length - 1].id }, { attach: "start", lineId: line.id }];
            circle = self.objects.buildCircle(options, lines[lines.length - 1].x2, lines[lines.length - 1].y2, lines[lines.length - 1], line);
            self.connections.connect(circle, connections);
          } else {
            redrawLine();
            var connections2 = [{ attach: "end", line: lines[lines.length - 1] }, { attach: "start", line: line }];
            //  var connection2Ids = [{ attach: "end", lineId: lines[lines.length - 1].id }, { attach: "start", lineId: line.id }];
            circle = self.objects.buildCircle(options, line.x1, line.y1, lines[lines.length - 1], line);
            self.connections.connect(circle, connections2);
          }

          if (self.keys.active === self.keybindings["disconnect"] || self.keys.active === self.keybindings["disconnect"].toUpperCase()) {
            line.counted = false;
          } else {
            line.counted = true;
          }

          // if (!self.isIsoMode) {
          //   circle.locked = true;
          //   line.locked = true;
          // }
          lines.push(line);
          self.canvas.add(circle);

          //set style of uncounted circle
          if (self.keys.active === self.keybindings["uncount"] || self.keys.active === self.keybindings["uncount"].toUpperCase()) circle.counted = false;
          else circle.counted = true;

          if (self.adderMode) {
            circle.adder = self.adderValue;
            circle.counted = false;
            var adderText = self.decorations.drawAdderText(circle.adder + self.DRAWINGSCALE.drawingUoM.abbreviation);
            self.decorations.attach(circle, adderText, true);
          }

          if (circle.decorations) {
            circle.visibleDecorations = true; // force to display the adder of circle
            circle.updateDecorations(false);
            circle.showDecorations(true);
            circle.visibleDecorations = false; // reset to display the adder of circle
          }

          self.utils.setObjectSpecialStyle(circle);

          objectsToSave.push(circle);
          self.canvas.add(line);

          self.utils.setObjectSpecialStyle(line);

          if (!checkedDetailScale) {
            var detailScale = self.utils.getDetailScale(circle);
            options.detailScaleMultiplier = detailScale.detailScaleMultiplier;
            options.workspaceId = detailScale.workspaceId;
            line.detailScaleMultiplier = options.detailScaleMultiplier;
            line.workspaceId = options.workspaceId;
            circle.detailScaleMultiplier = options.detailScaleMultiplier;
            circle.workspaceId = options.workspaceId;
            for (var i = 0; i < objectsToSave.length; i++) {
              objectsToSave[i].detailScaleMultiplier = options.detailScaleMultiplier;
              objectsToSave[i].workspaceId = options.workspaceId;
            }
            checkedDetailScale = true;
          }

          options.ordinal = options.ordinal + 1;

          elevationChange = 0;
          self.currentRun = objectsToSave;

          self.callback({ name: self.CALLBACK.getCurrentRunCallBack, type: "notify", data: { currentRun: self.data.serializeAllObjects(self.currentRun) } });
          self.canvas.requestRenderAll();
        }
      }
    });

    function setContinuedRunValues(runInfo) {
      var continuedRunOptions = {
        groupId: runInfo.groupId,
        groupType: "connectedLine",
        layer: runInfo.layer,
        layerId: runInfo.layerId,
        styleId: runInfo.styleId,
        baseFill: runInfo.baseFill,
        baseStroke: runInfo.baseStroke,
        baseVertexStroke: runInfo.baseVertexStroke,
        strokeWidth: runInfo.strokeWidth,
        ordinal: 0,
        counted: true,
        detailScaleMultiplier: null,
        workspaceId: "",
        elevation: 0
      };
      return continuedRunOptions;
    }

    self.canvas.on("mouse:move", function(event) {
      if (isConnectedLine()) {
        if (self.tool.isAddition) {
          // might not be the best place for this
          // check to see if the addition has started, create the first line, update the last circle with first line
          // start run
          if (line === null) {
            startDraw = false;
            runStarted = true;
            options.groupId = self.tool.groupId;
            var group = self.selectors.getObjectGroup(options.groupId);
            group = _.sortBy(group, "ordinal");
            var lastCircle = _.last(group, 1);
            var lastLine = group[1];
            var x = lastCircle.left;
            var y = lastCircle.top;
            var startPoints = [x, y, x, y];
            options.ordinal = lastCircle.ordinal + 1;
            options.fill = lastCircle.baseFill;
            options.baseFill = lastCircle.baseFill;
            options.baseStroke = lastLine.baseStroke;
            options.baseVertexStroke = lastCircle.baseVertexStroke;
            options.baseStrokeDashArray = lastLine.baseStrokeDashArray;
            options.styleId = lastLine.styleId;
            options.stroke = lastLine.baseStroke;
            options.vertexStroke = lastCircle.baseVertexStroke;
            options.radius = lastCircle.radius;
            options.strokeDashArray = lastLine.baseStrokeDashArray;
            options.strokeWidth = lastLine.strokeWidth;
            options.takeoffId = lastCircle.takeoffId;
            options.takeoffItem = lastCircle.takeoffItem;
            options.detailScaleMultiplier = lastCircle.detailScaleMultiplier;
            options.workspaceId = lastCircle.workspaceId;
            options.isIsometric = self.isIsoMode;
            options.jobId = lastCircle.jobId;
            options.jobName = lastCircle.jobName;
            options.elevation = lastCircle.elevation;
            additionStarts = group.length;
            checkedDetailScale = true;
            //      if (options.takeoffId !== '' && options.takeoffId !== null) {
            options.counted = true;
            // }
            line = self.objects.buildLine(options, startPoints);
            var lengthText = self.decorations.drawLengthText("", { groupType: options.groupType });
            self.decorations.attach(line, lengthText, false);
            lines.push(line);
            self.canvas.add(line);

            var connection = [{ attach: "start", line: line }];
            //  var connectionId = { attach: "start", lineId: line.id };
            // lastCircle.connectionIds.push(connectionId);
            self.connections.connect(lastCircle, connection);

            lastCircle.line2 = line;
            lastCircle.line2Id = line.id;

            for (var i = 0; i < group.length - 1; i++) {
              objectsToSave.push(group[i]);
            }
            objectsToSave.push(lastCircle);
          }
        }

        if (self.keys.active) {
          if (self.keys.active.toUpperCase() === self.keybindings["disconnect"].toUpperCase()) {
            polarActive = false;
          } else if ((self.polarMode && self.keys.active.toUpperCase() !== self.keybindings["polar"].toUpperCase()) || (!self.polarMode && self.keys.active.toUpperCase() === self.keybindings["polar"].toUpperCase())) {
            polarActive = true;
          } else {
            polarActive = false;
          }
        } else {
          polarActive = self.polarMode;
        }

        if (!runStarted) {
          return;
        } else {
          startDraw = false;
        }

        if (line.decorations) line.showDecorations(false);


        
        redrawLine();

        if (self.keys && self.keys.active && self.keys.active.toUpperCase() === self.keybindings["disconnect"].toUpperCase()) {
          line.counted = false;
          line.length = 0;
        } else {
          line.counted = true;
        }
        self.utils.setObjectSpecialStyle(line);

        var lineLengths = self.calculate.scaledLineLength(line);
        line.length = lineLengths.length;
        line.rawLength = lineLengths.rawLength;

        if (line.decorations) {
          line.updateDecorations(true);
          line.showDecorations(true);
        }
        line.setCoords();
        line.visible = true;
        self.canvas.requestRenderAll();
      }
      else if(line){
        line.visible = false;
      }
    });

    function redrawLine() {
      var pointer = self.canvas.getPointer(event.e);
      var x2, y2;
      if (polarActive) {
        var points = self.calculate.calculatePolarAngle(line.x1, line.y1, pointer.x, pointer.y);
        x2 = points.x2;
        y2 = points.y2;
      } else {
        x2 = pointer.x;
        y2 = pointer.y;
      }

      line
        .set({ x2: x2, y2: y2 })
        .set("scaleX", self.scale)
        .set("scaleY", self.scale);
    }

    self.canvas.on("key:down", function(e) {
      if (isConnectedLine()) {

     //   e.originalEvent.bubbles = false;
        if (e.which === self.HOTKEYS.Enter) {
          /* end run */
          if(self.runValid) endRun(null, true);
        } else if (e.which === self.HOTKEYS.Escape) {
          if (objectsToSave.length > 1) {
            e.preventDefault(); //keep esc from reaching the ticksheet
            e.stopPropagation();
            undo();
          } else {
            cancelRun();
          }
        } else if (e.key === self.keybindings["disconnect"]) {
          //disconnected Run
          line.counted = false;
          line.length = 0;

          if (line.decorations) {
            line.showDecorations(false);
          }

          self.utils.setObjectSpecialStyle(line);
          self.canvas.requestRenderAll();
        }
      }
    });

    self.canvas.on(self.EVENTS.endRun, function(e) {
      if (isConnectedLine()) {
        endRun(e.continueRun, false);
      }
    });

    self.canvas.on(self.EVENTS.setElevation, function(e) {
      if (isConnectedLine()) {
        setElevation(e.elevation);
      }
    });

    function setElevation(elevation) {
      elevationChanged = true;
      elevationChange = elevation - options.elevation;
      options.elevation = elevation;
      currentElevation = options.elevation = self.toolProperties.elevation = elevation; //wtf

      // show elevation indicator if the run has at least one point
      if (objectsToSave.length > 1 && objectsToSave[objectsToSave.length - 1].elevation !== elevation) {
        var crossPoint = {};
        var bindInfo = {
          left: 0,
          top: 0,
          radius: 0,
          solidStroke: true,
          bindObj: {}
        };
        elevationChanged = false;
        var elevationPoint = objectsToSave[objectsToSave.length - 1];

        bindInfo.left = elevationPoint.left;
        bindInfo.top = elevationPoint.top;
        bindInfo.radius = elevationPoint.radius;
        elevationPoint.elevation = elevation;

        var indicatorStyle = elevationPoint.elevation > 0 ? self.ELEVATION_INDICATOR.above : self.ELEVATION_INDICATOR.below;
        crossPoint = self.decorations.drawCrossPoint(bindInfo.left, bindInfo.top, bindInfo.radius, indicatorStyle);
        self.decorations.attach(elevationPoint, crossPoint.line1, true);
        self.decorations.attach(elevationPoint, crossPoint.line2, true);

        var elevationText = self.decorations.drawElevationText(elevationPoint.elevation, self.DRAWINGSCALE.drawingUoM.abbreviation);
        self.decorations.attach(elevationPoint, elevationText, true);

        if (elevationPoint.decorations) {
          elevationPoint.visibleDecorations = true; // force to display the elevation and cross point
          elevationPoint.updateDecorations(false);
          elevationPoint.showDecorations(true, true);
          elevationPoint.visibleDecorations = false; // reset to display the elevation and cross point
        }
      }
    }

    function endRun(continueRun, runEndedFromCanvas) {
      if (objectsToSave.length > 2) {
        runStarted = false;

        for (var obj in objectsToSave) {
          if (objectsToSave.hasOwnProperty(obj)) {
            if (objectsToSave[obj].decorations) {
              objectsToSave[obj].showDecorations(false);
            }
          }
        }
        //remove extra line from last circle
        objectsToSave[objectsToSave.length - 1].removeConnection(line.id);
        self.canvas.remove(line);

        if (line.decorations) line.removeDecorations();

        if (self.isIsoMode) {
          var x = 0;

          for (var i = 0; i < objectsToSave.length; i++) {
            if (objectsToSave[i].type === "line") {
              var result = $.grep(isoLengthEntries, function(e) {
                return e.ordinal === objectsToSave[i].ordinal;
              });
              if (result.length > 0) {
                if (isNaN(result[0].value) || result[0].value === 0) {
                  lineWithoutLength = true;
                } else {
                  objectsToSave[i].isoLength = result[0].value;
                }
              } else {
                lineWithoutLength = true;
              }

              x++;
            } else {
              objectsToSave[i].isoLength = 0;
            }
          }
          if (lineWithoutLength) {
            for (var i = 0; i < objectsToSave.length; i++) {
              //if any line segments do not have a valid isoLength, the whole group will be uncounted until they enter it in the info directive.

              objectsToSave[i].counted = false;
              self.utils.setObjectSpecialStyle(objectsToSave[i]);
            }
            self.canvas.requestRenderAll();
          }
        }
        for (var c = 0; c < objectsToSave.length; c++) {
          objectsToSave[c].locked = false;
        }
        if (self.adderMode) {
          self.toggleAdderMode(false);
        }

        if (keyboardCapturedData) {
          objectsToSave[objectsToSave.length - 1].elevation = keyboardCapturedData;
        }

        //count the final group of objects for saving
        groupCount = self.utils.getObjectGroupCounts(objectsToSave);
        var drawingCounts = [];
        if (self.tool.drawingCounts) drawingCounts = self.tool.drawingCounts;

        //if continued run from previous page add a drawingCount to the first point
        if (self.tool.continuedRun) {
          var drawingCount = {
            revisionId: self.drawingId,
            drawingName: self.drawingName,
            linkPointId: objectsToSave[0].id,
            groupId: options.groupId,
            length: groupCount.countedLength,
            count: groupCount.countedCount,
            segment: groupCount.countedSegments
          };
          drawingCounts.push(drawingCount);
        }

        //if continuing run to another page add drawing count to last point
        var drawingCount2 = {};
        if (continueRun) {
          drawingCount2 = {
            revisionId: self.drawingId,
            drawingName: self.drawingName,
            linkPointId: objectsToSave[objectsToSave.length - 1].id,
            groupId: options.groupId,
            length: groupCount.countedLength,
            count: groupCount.countedCount,
            segment: groupCount.countedSegments
          };
          drawingCounts.push(drawingCount2);
        }

        if (self.tool.continuedRun) {
          //update the first point with the continued run calculated length and count if this is a continued run
          objectsToSave[0].multiDrawingLink.thisLength = groupCount.countedLength;
          objectsToSave[0].multiDrawingLink.thisCount = groupCount.countedCount;
          objectsToSave[0].multiDrawingLink.allCounts = drawingCounts;
          objectsToSave[0].supportHover = true;

          //if more than one drawing in the continued run group we need the counts

          //if not continuing the run further consume the continued run localstorage info.
          if (!continueRun) self.callback({ name: "runContinuedSuccessfullyCallBack", type: "notify", data: {} });
        }

        if (continueRun) {
          //add multiDrawingLink to last circle in the run

          objectsToSave[objectsToSave.length - 1].multiDrawingLink = {
            linkRevisionId: "PENDING",
            linkDrawingName: "PENDING",
            linkPointId: "PENDING",
            linkLength: 0,
            linkCount: 0,
            thisRevisionId: self.drawingId,
            thisDrawingName: self.drawingName,
            thisLength: groupCount.countedLength,
            thisCount: groupCount.countedCount,
            allCounts: drawingCounts
          };

          objectsToSave[objectsToSave.length - 1].supportHover = true;

          var runInfo = {
            revisionId: self.drawingId,
            drawingName: self.drawingName,
            groupId: objectsToSave[objectsToSave.length - 1].groupId,
            drawingCount: drawingCounts,
            count: groupCount.countedCount,
            length: groupCount.countedLength,
            linkPointId: objectsToSave[objectsToSave.length - 1].id,
            layer: objectsToSave[objectsToSave.length - 1].layer,
            layerId: objectsToSave[objectsToSave.length - 1].layerId,
            styleId: objectsToSave[objectsToSave.length - 1].styleId,
            fill: objectsToSave[objectsToSave.length - 1].fill,
            baseFill: objectsToSave[objectsToSave.length - 1].baseFill,
            stroke: objectsToSave[objectsToSave.length - 1].stroke,
            baseStroke: objectsToSave[objectsToSave.length - 1].baseStroke,
            vertexStroke: objectsToSave[objectsToSave.length - 1].vertexStroke,
            baseVertexStroke: objectsToSave[objectsToSave.length - 1].baseVertexStroke,
            strokeWidth: objectsToSave[objectsToSave.length - 2].strokeWidth, //get stroke width from line to account for max line width, circle gets reduced automatically.
            groupType: "connectedLine",
            takeoffId: objectsToSave[objectsToSave.length - 1].takeoffId,
            takeoffItem: objectsToSave[objectsToSave.length - 1].takeoffItem
          };

          self.callback({ name: self.CALLBACK.continueRunCallBack, type: "notify", data: { runInfo: runInfo } });
        }

        objectsToSave[objectsToSave.length - 1].line2 = null;
        objectsToSave[objectsToSave.length - 1].line2Id = -1;
        self.utils.setObjectsSelectionBehavior(objectsToSave);
        if(runEndedFromCanvas) {
                 self.data.saveObjects(objectsToSave, {isNew: false, unCount: false, notify:true, context: null, runEnded: runEndedFromCanvas}); 
        }

        self.callback({ name: self.CALLBACK.endRunCallBack, type: "notify", data: {} });
        resetToolState();
        self.canvas.requestRenderAll();
      } else {
        cancelRun(!runEndedFromCanvas);
        //cant create a single point in a run
      }
    }

    self.canvas.on(self.EVENTS.cancelRun, function(external) {
      if (isConnectedLine()) {
        cancelRun(external);
      }
    });

    function undo() {
      //remove working line
      if (line && line.decorations) line.removeDecorations();
      self.canvas.remove(line);
      //set working line to last saved line

      //remove last circle and last saved line
      self.canvas.remove(objectsToSave[objectsToSave.length - 1]);
      if (objectsToSave[objectsToSave.length - 1].decorations) objectsToSave[objectsToSave.length - 1].removeDecorations();
      objectsToSave.pop();
      self.canvas.remove(objectsToSave[objectsToSave.length - 1]);
      if (objectsToSave[objectsToSave.length - 1].decorations) objectsToSave[objectsToSave.length - 1].removeDecorations();
      objectsToSave.pop();
      if (objectsToSave.length > 1) {
        line = objectsToSave[objectsToSave.length - 1].connections[1].line;
      } else if (objectsToSave.length === 1) {
        line = objectsToSave[objectsToSave.length - 1].connections[0].line;
      }
      options.ordinal = options.ordinal - 2; 
      self.canvas.add(line);
      line.showDecorations(false);
      self.canvas.requestRenderAll();
      self.currentRun = objectsToSave;

      self.callback({ name: self.CALLBACK.getCurrentRunCallBack, type: "notify", data: { currentRun: self.data.serializeAllObjects(self.currentRun) } });
    }

    function cancelRun(external) {
      runStarted = false;
      if (line && line.decorations) line.removeDecorations();

      self.canvas.remove(line);

      for (var obj in objectsToSave) {
        if (objectsToSave.hasOwnProperty(obj)) {
          if (self.tool.isAddition && obj > additionStarts - 1) {
            if (objectsToSave[obj].decorations) {
              objectsToSave[obj].removeDecorations();
            }

            self.canvas.remove(objectsToSave[obj]);
          } else if (self.tool.isAddition && obj == additionStarts - 1) {
            objectsToSave[obj].line2 = null;
            objectsToSave[obj].line2Id = -1;
            //if addition dont erase the last vertex
          } else if (!self.tool.isAddition) {
            if (objectsToSave[obj].decorations) objectsToSave[obj].removeDecorations();
            self.canvas.remove(objectsToSave[obj]);
          }
        }
      }

      if (self.adderMode) {
        self.toggleAdderMode(false);
      }
      self.callback({ name: self.CALLBACK.cancelRunCallBack, type: "notify", data: { external: external, groupId: options.groupId } });
      resetToolState();

    }

    function resetToolState() {
      //universal
      objectsToSave.length = 0;
      lines.length = 0;
      circle = null;
      line = null;
      self.tool.groupId = "";
      self.tool.takeoffId = null;
      self.tool.takeoffItem = null;
      options.groupId = "";
      options.takeoffId = null;
      options.takeoffItem = null;
      options.layer = undefined;
      options.layerId = undefined;
      options.styleId = undefined;
      options.counted = true;
      options.ordinal = 0;
      options.elevation = 0;
      options.fill = undefined;
      options.baseFill = undefined;
      options.baseStroke = undefined;
      options.baseVertexStroke = undefined;
      options.stroke = undefined;
      options.strokeWidth = undefined;
      options.radius = 1;
      options.vertexStroke = undefined;
      options.strokeDashArray = undefined;
      options.detailScaleMultiplier = null;
      options.workspaceId = "";
      checkedDetailScale = false;
      isoLengthEntries = [];
      lineWithoutLength = false;
      additionStarts = 0;
      keyboardCapturedData = "";
      groupCount = null;
      currentElevation = 0;
      elevationChange = 0;
      self.toolProperties.elevation = 0;
      elevationChanged = false;
      self.keys.manager.removeWatchHandler();
      self.sendKeyboardInfo("clear", { category: "", isCapturing: false, capture: "" });
      self.utils.resetActiveTool();
      self.callback({ name: self.CALLBACK.displayVerticalInputCallback, type: "notify", data: { displayState: false } });
    }
  };

  return self;
})(MEPCanvas || {});

var MEPCanvas = (function (self) {
 /** ConnectedPolygon Tool
 *  Tool to draw a simple polygon, once polygon is created it can be dragged around but not resized.
 * 
 *  canvas.manager.js init calls bindToolConnectedPolygon
 *  set self.tool.name = 'connectedPolygon' to activate
 *  if self.tool.selectMode = true, this tool will instead select a group of objects when end run is clicked or enter key hit
 * 
 * Callbacks: 
 *          self.CALLBACK.objectsSelectedCallBack
 *          self.CALLBACK.cancelRunCallBack
 */
    self.bindToolConnectedPolygon = function () {

        var isConnectedPolygon = function () {
            return self.tool && 'connectedPolygon' === self.tool.name && self.mode.name !== self.MODES.pan;
        };

        function Point(x1, y1) {
            this.x = x1;
            this.y = y1;
        }

        var strokeDash;


        var vertex, line;
        var runStarted = false;
        var objectsToSave = [];
        var objectsToRemove = [];
        var checkedDetailScale = false;

        var startDraw = false;

        var options = {
            groupId: '',
            groupType: 'connectedPolygon',
            detailScaleMultiplier: null,
            workspaceId: ''
        };

        self.canvas.on('mouse:up',
            function (event) {

                if (isConnectedPolygon() && event.e.button === 0) {
                    if (!options.groupId) {
                        options.groupId = self.utils.generateGuid();
                    }
                    runStarted = true;
                    self.runInProgress = true;
                    var pointer = self.canvas.getPointer(event.e);
                    var points = [pointer.x, pointer.y, pointer.x, pointer.y];


                    if (!startDraw) {
                        if (self.tool.selectMode === true) {
                            strokeDash = [4, 4];
                            options.baseStroke = '#d1d1ff';
                            options.baseFill = '#d1d1ff';
                            options.baseVertexStroke = '#d1d1ff';
                        } else {
                            strokeDash = [0, 0];
                            options.opacity = 1;
                            options.baseStroke = self.toolProperties.stroke;
                            options.baseFill = self.toolProperties.fill;
                            options.baseVertexStroke = self.toolProperties.vertexStroke;
                        }
                        options.strokeDashArray = strokeDash;
                        options.stroke = options.baseVertexStroke;
                        options.baseStroke = options.baseVertexStroke;
                        line = self.objects.buildLine(options, points);

                        vertex = self.objects.buildPolyVertex(options, pointer.x, pointer.y, 5);

                        self.canvas.add(vertex);


                        if (!checkedDetailScale) {
                            var detailScale = self.utils.getDetailScale(vertex);
                            options.detailScaleMultiplier = detailScale.detailScaleMultiplier;
                            options.workspaceId = detailScale.workspaceId;
                            checkedDetailScale = true;
                        }

                        //  objectsToSave.push(vertex);
                        objectsToRemove.push(vertex);

                        self.canvas.add(line);
                        objectsToRemove.push(line);

                        self.currentRun = objectsToSave;
                    }
                }
            });

        self.canvas.on('mouse:move',
            function (event) {
                if (isConnectedPolygon()) {

                    if (!runStarted) {
                        return;
                    } else {
                        startDraw = false;
                    }
                //    self.canvas.remove(self.line1Text);
                    var pointer = self.canvas.getPointer(event.e);
                    line.set({ 'x2': pointer.x, 'y2': pointer.y })
                        .set("scaleX", self.scale)
                        .set("scaleY", self.scale);
                    if (self.DRAWINGSCALE.scaleType !== 'NoScale') {
                        var rawLength = self.calculate.lineLength(line.x1, line.y1, pointer.x, pointer.y);
                        var calcLength = 0;
                        if (options.detailScaleMultiplier) {
                            calcLength = (rawLength * options.detailScaleMultiplier);
                        } else {
                            calcLength = (rawLength * self.SCALEMULTIPLIER);
                        }

                        calcLength = Math.round(calcLength * 1e2) / 1e2;
                        var point = self.calculate.lineCenterPoint(line.x1, line.y1, pointer.x, pointer.y);


                     //   self.line1Text.set({ left: point.x, top: point.y, text: calcLength + self.DRAWINGSCALE.drawingUoM.abbreviation });
                        //self.line1Text.setText(calcLength + self.DRAWINGSCALE.drawingUoM.abbreviation);
                     //   self.canvas.add(self.line1Text);
                    }
                    line.setCoords();
                    self.canvas.requestRenderAll();
                }
            });

        self.canvas.on('key:down',
            function (e) {
                if (isConnectedPolygon() && e.which === self.HOTKEYS.Enter) {
                    endRun();
                } else if (isConnectedPolygon() && e.which === self.HOTKEYS.Escape) {
                    cancelRun();
                }
            });

        self.canvas.on(self.EVENTS.endRun,
            function (e) {
                if (isConnectedPolygon()) {
                    endRun();
                }
            });

        self.canvas.on(self.EVENTS.cancelRun,
            function (external) {
                if (isConnectedPolygon()) {
                    cancelRun(external);
                }
            });

        function endRun() {
            runStarted = false;
            self.runInProgress = false;
            self.canvas.add(line);

            //line.set({
            //    'x2': objectsToSave[0].left,
            //    'y2': objectsToSave[0].top
            //});

            line.set({
                'x2': objectsToRemove[0].left,
                'y2': objectsToRemove[0].top
            });

            line.setCoords();
            objectsToRemove.push(line);

            var polyPoints = findPoints();

            var polygon = drawPoly(polyPoints);

            polygon.objectCaching = false;
            self.canvas.add(polygon);
            polygon.setCoords();
            polygon.initialize(polygon.points);
            polygon.top += polygon.height / 2;
            polygon.left += polygon.width / 2;
            polygon.sendToBack();
            self.utils.setObjectSpecialStyle(polygon);

            //clear placeholder lines
            for (var i = 0; i < objectsToRemove.length; i++) {
                self.canvas.remove(objectsToRemove[i]);
            }
            if (self.tool.selectMode === true) {
                var selectedObjs = [];

                for (var i = 0; i < objectsToSave.length; i++) {
                    self.canvas.remove(objectsToSave[i]);
                }


                self.canvas.forEachObject(function (obj) {
                    if (obj === polygon) return;

                    if (polygon.intersectsWithObject(obj) || obj.isContainedWithinObject(polygon)) {
                        if (obj.specialType !== 'crossPoint') {
                            selectedObjs.push(obj);
                            obj.set('active', true);
                        }
                    }


                });
                self.tempObjects.push(polygon);
                self.canvas.requestRenderAll();
                //   self.objectsSelectedCallBack(selectedObjs);
                self.callback({ name: self.CALLBACK.objectsSelectedCallBack, type: "notify", data: { group: selectedObjs, isExternal: false } });

            } else {
                self.calculate.polygonPerimeter(polygon);
                self.calculate.polygonArea(polygon);
                objectsToSave.push(polygon);
                self.data.saveObjects(objectsToSave, {isNew: true, unCount: false, notify:false, context: null});
            }

            resetToolState();
        }

        function cancelRun(external) {
            runStarted = false;
            self.runInProgress = false;

            for (var i = 0; i < objectsToRemove.length; i++) {
                self.canvas.remove(objectsToRemove[i]);
            }

            for (var i = 0; i < objectsToSave.length; i++) {
                self.canvas.remove(objectsToSave[i]);
            }
            resetToolState();
           // self.cancelRunCallBack(external);
           self.callback({ name: self.CALLBACK.cancelRunCallBack, type: "notify", data: { external: external } });
        }

        function resetToolState() {

            objectsToSave.length = 0;
            objectsToRemove.length = 0;
            options.groupId = '';
            options.detailScaleMultiplier = null;
            options.workspaceId = '';
            checkedDetailScale = false;
       //     self.canvas.remove(self.line1Text);
            self.utils.resetActiveTool();
        }

        function findPoints() {
            var polyPoints = [];

            for (var object in objectsToRemove) {
                if (objectsToRemove.hasOwnProperty(object)) {
                    if (objectsToRemove[object].type === 'polyVertex') {
                        polyPoints.push(new Point(objectsToRemove[object].left, objectsToRemove[object].top));
                    }
                }
            }

            return polyPoints;
        }

        function drawPoly(pointArray) {

            var centerPoint = findCenter(pointArray);
            var isTemp = false;
            if (self.tool.selectMode === true) {
                strokeDash = [4, 4];
                options.opacity = 0.5;
                isTemp = true;
            } else {
                strokeDash = [0, 0];
                options.opacity = 1;
            }
            var polygon = self.objects.buildPolygon(options, centerPoint.x, centerPoint.y, pointArray);
            polygon.strokeDashArray = strokeDash;
            polygon.isTemp = isTemp;

            return polygon;
        }

        function findCenter(points) {
            var center = {
                x: 0,
                y: 0
            };

            var totalX = 0, totalY = 0;

            for (var p in points) {
                if (points.hasOwnProperty(p)) {
                    totalX += points[p].x;
                    totalY += points[p].y;
                }
            }

            center.x = totalX / points.length;
            center.y = totalY / points.length;

            return center;
        }
    };


    return self;
}(MEPCanvas || {}));
var MEPCanvas = (function (self) {
 /** DimensionLine Tool
 *  Tool that measures between 2 points
 * 
 *  canvas.manager.js init calls bindToolDimensionLine
 *  set self.tool.name = 'dimensionLine' to activate
 *  it will use canvas scale for the measurement unless first point is placed inside a workspace with a different scale
 * 
 */

    self.bindToolDimensionLine = function() {

        var isDimensionLine = function() {
            return 'dimensionLine' === self.tool.name && self.mode.name !== self.MODES.pan;
        };

        var options = {
            groupId: '',
            groupType: 'dimensionLine',
            ordinal: 0
        };

        var runStarted = false;
        var checkedDetailScale = false;
        var line, endVertex, startVertex;
        var objectsToSave = [];

        self.canvas.on('mouse:up',
            function(event) {
                if (isDimensionLine() && event.e.button === 0) {

                    if (runStarted) {
                        runStarted = false;
                        options.groupId = '';
                        checkedDetailScale = false;
                        self.data.saveObjects(objectsToSave, {isNew: true, unCount: false, notify:false, context: null});
                        objectsToSave.length = 0;
                        self.utils.resetActiveTool();
                        return;
                    } else {
                        runStarted = true;
                        var pointer = self.canvas.getPointer(event.e);
                        options.groupId = self.utils.generateGuid();

                        line = self.objects.buildLine(options, [pointer.x, pointer.y, pointer.x, pointer.y]);
                        var lengthText = self.decorations.drawLengthText('');
                        self.decorations.attach(line, lengthText, true);

                        options.lineEnding = 'doubleLine';
                        options.ordinal = 0;
                        startVertex = self.objects.buildAmorphousVertex(options, line.x2, line.y2, 4, null, line);
                        
                      


                        options.ordinal = 1;
                        endVertex = self.objects.buildAmorphousVertex(options, line.x1, line.y1, 4, line, null);

                        var connectionStart = [{ attach: "start", line: line, mirror:true, mirrorObj: endVertex }];                          
                        var connectionEnd = [{ attach: "end", line: line, mirror:true, mirrorObj: startVertex }];                       
                        // startVertex.relatedVertex = endVertex;
                        // startVertex.relatedVertexId = endVertex.id;
                        // endVertex.relatedVertex = startVertex;
                        // endVertex.relatedVertexId = startVertex.id;

                        self.connections.connect(
                            startVertex,
                            connectionStart
                          );

                          self.connections.connect(
                            endVertex,
                            connectionEnd
                          );


                        self.canvas.add(line);
                        self.canvas.add(startVertex);
                        self.canvas.add(endVertex);

                        objectsToSave.push(endVertex);
                        objectsToSave.push(startVertex);
                        objectsToSave.push(line);

                        if (!checkedDetailScale) {
                            var detailScale = self.utils.getDetailScale(startVertex);
                            options.detailScaleMultiplier = detailScale.detailScaleMultiplier;
                            options.workspaceId = detailScale.workspaceId;
                            line.detailScaleMultiplier = options.detailScaleMultiplier;
                            line.workspaceId = options.workspaceId;
                            startVertex.detailScaleMultiplier = options.detailScaleMultiplier;
                            startVertex.workspaceId = options.workspaceId;
                            endVertex.detailScaleMultiplier = options.detailScaleMultiplier;
                            endVertex.workspaceId = options.workspaceId;
                            for (var i = 0; i < objectsToSave.length; i++) {
                                objectsToSave[i].detailScaleMultiplier = options.detailScaleMultiplier;
                                objectsToSave[i].workspaceId = options.workspaceId;
                            }
                            checkedDetailScale = true;
                        }



                    }
                }
            });

        self.canvas.on('mouse:move',
            function(event) {
                if (isDimensionLine()) {

                    if (!runStarted) {
                        return;
                    }

                    var pointer = self.canvas.getPointer(event.e);
                    var x2, y2;

                    if ((self.polarMode && self.keys.active !== 'Control') || (!self.polarMode && self.keys.active === 'Control')) {

                        var points = self.calculate.calculatePolarAngle(line.x1, line.y1, pointer.x, pointer.y);
                        x2 = points.x2;
                        y2 = points.y2;
                    } else {
                        x2 = pointer.x;
                        y2 = pointer.y;
                    }
                    line.set({
                        'x2': x2,
                        'y2': y2,
                        "scaleX": self.scale,
                        "scaleY": self.scale
                    });

                    endVertex.set({
                        'left': x2,
                        'top': y2,
                        "scaleX": self.scale,
                        "scaleY": self.scale
                    });

                    var rawLength = self.calculate.lineLength(line.x1, line.y1, pointer.x, pointer.y);
                    var calcLength = 0;
                    if (options.detailScaleMultiplier) {
                        calcLength = (rawLength * options.detailScaleMultiplier);
                    } else {
                        calcLength = (rawLength * self.SCALEMULTIPLIER);
                    }

                    calcLength = Math.round(calcLength * 1e2) / 1e2;
                    line.rawLength = parseFloat(rawLength);
                    line.length = parseFloat(calcLength);

                    if (line.decorations) {
                        line.updateDecorations(true);
                        line.showDecorations(true);
                    }


                    var angle = self.calculate.lineAngle(line.x1, line.y1, line.x2, line.y2);
                    startVertex.angle = angle;
                    endVertex.angle = angle;
                    line.setCoords();
                    endVertex.setCoords();
                    self.canvas.requestRenderAll();
                }
            });
    };

    return self;
}(MEPCanvas || {}));
var MEPCanvas = (function (self) {
 /** Highlighter Tool
 *  Freehand highlighting tool, remains active until enter is hit or right click end run
 * 
 *  canvas.manager.js init calls bindToolHighlighter
 *  set self.tool.name = 'highlighter' to activate
 *  it will use canvas scale for the measurement unless first point is placed inside a workspace with a different scale
 * 
 *  Callbacks:
 *            self.CALLBACK.cancelRunCallBack
 * 
 */
    self.bindToolHighlighter = function () {

        var isHighlighter = function () {
            return self.tool && 'highlighter' === self.tool.name && self.mode.name !== self.MODES.pan;
        };

        var options = {
            groupId: '',
            groupType: 'highlighter'
        };

        var runStarted = false;
        var objectsToSave = [];


        self.canvas.on('mouse:down',
            function (event) {
                if (isHighlighter()) {


                }
            });


        self.canvas.on('mouse:up',
            function (event) {
                if (isHighlighter()) {
                    if (self.canvas.isDrawingMode === true) {
                        self.canvas.isDrawingMode = false;

                    }

                }

            });

        self.canvas.on('mouse:move',
            function (event) {
                if (isHighlighter()) {
                    if (self.canvas.isDrawingMode === false) {
                        self.canvas.isDrawingMode = true;
                        var color = self.utils.convertHexToRGBA(self.toolProperties.stroke, 40);
                        self.canvas.freeDrawingBrush.color = color;
                        var width = self.toolProperties.strokeWidth < 10 ? 10 : self.toolProperties.strokeWidth;
                        self.canvas.freeDrawingBrush.width = width;
                    }

                }
            });

        self.canvas.on('path:created',
            function (event) {
                if (!isHighlighter()) {
                    return;
                }

                if (!options.groupId) {
                    options.groupId = self.utils.generateGuid();
                }

                const path = self.objects.buildHighlighterPath(event.path, options);
                objectsToSave.push(path);
                self.currentRun = objectsToSave;
              //  self.callback({ name: self.CALLBACK.getCurrentRunCallBack, type: "notify", data: { currentRun: self.currentRun } });
            });


        self.canvas.on('key:down',
            function (e) {
                if (isHighlighter() && e.which === self.HOTKEYS.Enter) {
                    endRun();
                } else if (isHighlighter() && e.which === self.HOTKEYS.Escape) {
                    cancelRun();
                }
            });

        self.canvas.on(self.EVENTS.endRun,
            function () {
                if (isHighlighter()) {
                    endRun();
                }
            });

        self.canvas.on(self.EVENTS.cancelRun,
            function (external) {
                if (isHighlighter()) {
                    cancelRun(external);
                }
            });

        function endRun() {

            self.data.saveObjects(objectsToSave, {isNew: true, unCount: false, notify:false, context: null});
            resetToolState();
        }

        function cancelRun(external) {
            runStarted = false;

            for (var obj in objectsToSave) {
                if (objectsToSave.hasOwnProperty(obj)) {

                    self.canvas.remove(objectsToSave[obj]);

                }
            }
            resetToolState();
            //   self.cancelRunCallBack(external);
            self.callback({ name: self.CALLBACK.cancelRunCallBack, type: "notify", data: { external: external } });
        }

        function resetToolState() {
            self.tool.groupId = '';
            self.tool.takeoffId = null;
            options.groupId = '';

            objectsToSave.length = 0;

            self.utils.resetActiveTool();
        }
    };

    return self;
}(MEPCanvas || {}));

var MEPCanvas = (function (self) {
 /** LinkedView Tool
 *  Creates a link between annotations on the same or different drawings
 * 
 *  canvas.manager.js init calls bindToolLinkedView
 *  set self.tool.name = 'linkedView' to activate
 *  This tool creates a hover status for the link point that is captured in the events.cursor.js handler
 * 
 *  Callbacks:
 *            self.CALLBACK.getCurrentRunCallBack
 *            self.CALLBACK.linkedViewInitialPointPlaced
 *            self.CALLBACK.linkedViewSecondaryPointPlaced
 *            self.CALLBACK.cancelRunCallBack
 * 
 */

    self.bindToolLinkedView = function () {
        var isLinkedView = function () {
            return self.tool && 'linkedView' === self.tool.name && self.mode.name !== self.MODES.pan;
        };

        var runStarted = false;
        var point;
        var pointList = [];
        var objectsToSave = [];
        var additionStarts = 0;
        var additionStarted = false;

        var options = {
            groupId: '',
            groupType: 'linkedView',
            ordinal: 0,
            supportHover: true
        };

        self.canvas.on('mouse:up',
            function (event) {

                if (isLinkedView() && event.e.button === 0) {
                    options.groupId = self.tool.groupId;



                    if (!options.groupId) {
                        options.groupId = self.utils.generateGuid();
                        self.tool.groupId = options.groupId;

                    }

                    runStarted = true;
                    var pointer = self.canvas.getPointer(event.e);

                    options.ordinal = options.ordinal + 1;
                    //point = self.objects.buildCircle(options, pointer.x, pointer.y, 8, null, null);

                    var svgPath = "assets/img/play2.svg";
                    options.svgPath = svgPath;


                    options.width = 384;
                    options.height = 384;

                    fabric.loadSVGFromURL(svgPath,
                        function (objects) {
                            objects[0].set({
                                fill: "#009ad9"
                            });

                            objects[1].set({
                                fill: "#009ad9"
                            });
                            point = self.objects.buildPathGroup(options, objects, pointer);
                            self.utils.setObjectSpecialStyle(point);
                            point.scaleToWidth(50);
                            point.scaleToHeight(50);

                            point.id = self.utils.generateGuid();
                            if (self.nextLinkedView) {
                                point.linkedView = self.nextLinkedView;
                            }

                            self.canvas.add(point);
                            objectsToSave.push(point);
                            self.currentRun = objectsToSave;
                            // self.getCurrentRunCallBack();
                            self.callback({ name: self.CALLBACK.getCurrentRunCallBack, type: "notify", data: { currentRun: self.currentRun } });
                            self.canvas.requestRenderAll();

                            endRun(point);

                        });




                    //self.utils.setObjectSpecialStyle(point);
                    //self.canvas.add(point);
                    // objectsToSave.push(point);
                    //self.currentRun = objectsToSave;
                    //self.getCurrentRunCallBack();
                    //self.canvas.renderAll();




                }
            });

        self.canvas.on('key:down',
            function (e) {
                if (isLinkedView() && e.which === self.HOTKEYS.Enter) {
                    endRun();
                } else if (isLinkedView() && e.which === self.HOTKEYS.Escape) {
                    cancelRun();
                }
            });

        self.canvas.on(self.EVENTS.endRun,
            function () {
                if (isLinkedView()) {
                    endRun();
                }
            });

        self.canvas.on(self.EVENTS.cancelRun,
            function (external) {
                if (isLinkedView()) {
                    cancelRun(external);
                }
            });

        function endRun() {
            runStarted = false;
            self.data.saveObjects(objectsToSave, {isNew: true, unCount: false, notify:true, context: null, runEnded: true});
            if (self.nextLinkedView) {
               // var view = self.linkedViewSecondaryPointPlaced(point);
                var view = self.callback({ name: self.CALLBACK.linkedViewSecondaryPointPlaced, type: "notify", data: { point: point } });

                if (point.linkedView.revisionId === self.drawingId) {

                    var firstPoint = self.selectors.getAnnotationById(point.linkedView.targetAnnotationId);
                    firstPoint.set('linkedView', view);
                    self.canvas.requestRenderAll();


                }

                self.nextLinkedView = null;
            } else {
               self.callback({ name: self.CALLBACK.linkedViewInitialPointPlaced, type: "notify", data: { point: point } });
            }

            resetToolState();
        }

        function cancelRun(external) {
            runStarted = false;

            for (var obj in objectsToSave) {
                if (objectsToSave.hasOwnProperty(obj)) {
                    if (self.tool.isAddition && obj < additionStarts) {
                        //if addition dont erase the last vertex
                    } else {
                        self.canvas.remove(objectsToSave[obj]);
                    }
                }
            }
            resetToolState();
            //  self.cancelRunCallBack(external);
            self.callback({ name: self.CALLBACK.cancelRunCallBack, type: "notify", data: { external: external } });
        }

        function resetToolState() {
            self.tool.groupId = '';
            self.tool.takeoffId = null;
            options.groupId = '';
            options.counted = true;
            options.takeoffId = null;
            objectsToSave.length = 0;
            options.ordinal = 0;
            options.fill = undefined;
            options.baseFill = undefined;
            options.baseStroke = undefined;
            options.baseVertexStroke = undefined;
            options.stroke = undefined;
            options.vertexStroke = undefined;
            additionStarts = 0;
            additionStarted = false;
            self.utils.resetActiveTool();
        }
    };


    return self;
}(MEPCanvas || {}));
var MEPCanvas = (function(self) {
 /** SVGPointGroup Tool
 *  Creates a collection of points used to count items on the canvas
 *  Supports an optional SVG file path that will use that to render the point, otherwise it will default to a circle
 * 
 *  canvas.manager.js init calls bindToolPointSVGGroup
 *  set self.tool.name = 'pointGroup' to activate
 * 
 *  Primary use is for the Count takeoff workflow.  Each click creates a new circle the quantity of which is used to update the audit trail entry.
 * 
 *  Callbacks:
 *            self.CALLBACK.getCurrentRunCallBack
 *            self.CALLBACK.cancelRunCallBack
 *            self.CALLBACK.endRunCallBack
 * 
 */
  self.bindToolPointSVGGroup = function() {
    var isPointGroup = function() {
      return self.tool && "pointGroup" === self.tool.name && self.keys.activeCode !== 32 && self.mode.name !== self.MODES.pan;
    };

    var runStarted;
    var objectsToSave = [];
    var additionStarts = 0;
    var additionStarted = false;
    var draggedPoint = null;

    var options = {
      groupId: "",
      groupType: "pointGroup",
      ordinal: 0,
      counted: true,
      radius: 3
    };

    self.canvas.on("mouse:up", function(event) {
      if (isPointGroup() && event.e.button === 0 && !draggedPoint) {
        options.groupId = self.tool.groupId;

        if (self.tool.groupId) options.groupId = self.tool.groupId;

        if (self.tool.takeoffId !== null && self.tool.takeoffId !== "") {
          options.counted = true;
          options.takeoffId = self.tool.takeoffId;
          options.takeoffItem = self.tool.takeoffItem;
        }

        if (!options.groupId) {
          options.groupId = self.utils.generateGuid();
          self.tool.groupId = options.groupId;
        } else if (options.groupId !== "" && self.tool.isAddition && !additionStarted) {
          var group = self.selectors.getObjectGroup(options.groupId);
          group = _.sortBy(group, "ordinal");
          additionStarts = group.length;
          var lastPoint = _.last(group, 1);
          options.ordinal = lastPoint.ordinal;
          options.fill = lastPoint.fill;
          options.stroke = lastPoint.stroke;
          options.radius = lastPoint.radius;
          options.baseFill = lastPoint.baseFill;
          options.baseStroke = lastPoint.baseStroke;
          options.baseVertexStroke = lastPoint.baseVertexStroke;
          options.vertexStroke = lastPoint.stroke;
          options.strokeWidth = lastPoint.strokeWidth;
          options.takeoffId = lastPoint.takeoffId;
          options.takeoffItem = lastPoint.takeoffItem;
          options.jobId = lastPoint.jobId;
          options.jobName = lastPoint.jobName;
          self.tool.activeSymbolPath = lastPoint.svgPath;
          self.tool.svgWidth = lastPoint.width;
          self.tool.svgHeight = lastPoint.height;
          options.counted = true;

          for (var i = 0; i < group.length; i++) {
            objectsToSave.push(group[i]);
          }
          additionStarted = true;
        }
        runStarted = true;
        var pointer = self.canvas.getPointer(event.e);

        options.ordinal = options.ordinal + 1;

        var svgPath = self.tool.activeSymbolPath;
        options.svgPath = svgPath;

        if (svgPath) {
          options.width = self.tool.svgWidth ? self.tool.svgWidth : 100;
          options.height = self.tool.svgHeight ? self.tool.svgHeight : 50;

          fabric.loadSVGFromURL(svgPath, function(objects) {
            var point = self.objects.buildPathGroup(options, objects, pointer);
            self.utils.setObjectSpecialStyle(point);
            point.scaleToWidth(options.width);
            point.scaleToHeight(options.height);
            self.canvas.add(point);
            objectsToSave.push(point);
            self.currentRun = objectsToSave;
            // self.getCurrentRunCallBack();
            self.callback({ name: self.CALLBACK.getCurrentRunCallBack, type: "notify", data: { currentRun: self.data.serializeAllObjects(self.currentRun) } });
            self.canvas.requestRenderAll();
          });
        } else {
          options.width = 25;
          options.height = 25;
          var point = self.objects.buildCircle(options, pointer.x, pointer.y, null, null);

          self.utils.setObjectSpecialStyle(point);
          self.canvas.add(point);
          point.selectable = false;
          objectsToSave.push(point);
          self.currentRun = objectsToSave;
          // self.getCurrentRunCallBack();
          self.callback({ name: self.CALLBACK.getCurrentRunCallBack, type: "notify", data: { currentRun: self.data.serializeAllObjects(self.currentRun) } });
          self.canvas.requestRenderAll();
        }
      }

      draggedPoint = null;
    });

    self.canvas.on("key:down", function(e) {
      if (isPointGroup() && e.which === self.HOTKEYS.Enter) {
        if(self.runValid) endRun(true); //need to notify the outside world to end the run
      } else if (isPointGroup() && e.which === self.HOTKEYS.Escape) {
        if (objectsToSave.length > 1) {
          undo();
        } else {
          cancelRun();
        }
      }
    });

    self.canvas.on(self.EVENTS.endRun, function() {
      if (isPointGroup()) {
        endRun(false); //command to end run came from angular
      }
    });

    self.canvas.on(self.EVENTS.cancelRun, function(external) {
      if (isPointGroup()) {
        cancelRun(external);
      }
    });

    self.canvas.on("object:modified", function(e) {
      if (isPointGroup()) {
        draggedPoint = e.target;
      }
    });

    function endRun(runEndedFromCanvas) {
      if (objectsToSave.length > 0) {
        runStarted = false;
        if (runEndedFromCanvas) { //command came from canvas, need to tell the outside world to save the data
          self.data.saveObjects(objectsToSave, { isNew: true, unCount: false, notify: true, context: null, runEnded: runEndedFromCanvas });
        }
        self.callback({ name: self.CALLBACK.endRunCallBack, type: "notify", data: {} });
        resetToolState();
      } else {
        cancelRun(!runEndedFromCanvas);
      }
    }

    function undo() {
      self.canvas.remove(objectsToSave[objectsToSave.length - 1]);
      options.ordinal = options.ordinal - 1;
      objectsToSave.pop();
      self.canvas.requestRenderAll();
      self.currentRun = objectsToSave;

      self.callback({ name: self.CALLBACK.getCurrentRunCallBack, type: "notify", data: { currentRun: self.data.serializeAllObjects(self.currentRun) } });
    }

    function cancelRun(external) {
      runStarted = false;

      for (var obj in objectsToSave) {
        if (objectsToSave.hasOwnProperty(obj)) {
          if (self.tool.isAddition && obj < additionStarts) {
            //if addition dont erase the last vertex
          } else {
            self.canvas.remove(objectsToSave[obj]);
          }
        }
      }
      self.callback({ name: self.CALLBACK.cancelRunCallBack, type: "notify", data: { external: external, groupId: options.groupId } });
      resetToolState();
    }

    function resetToolState() {
      self.tool.groupId = "";
      self.tool.takeoffId = null;
      self.tool.takeoffItem = null;
      options.groupId = "";
      options.counted = true;
      options.takeoffId = null;
      options.takeoffItem = null;
      objectsToSave.length = 0;
      options.ordinal = 0;
      options.fill = undefined;
      options.baseFill = undefined;
      options.baseStroke = undefined;
      options.baseVertexStroke = undefined;
      options.stroke = undefined;
      options.vertexStroke = undefined;
      options.radius = 3;
      additionStarts = 0;
      additionStarted = false;
      self.utils.resetActiveTool();
    }
  };

  return self;
})(MEPCanvas || {});

var MEPCanvas = (function (self) {
 /** Rectangle Tool
 *  Draws a simple rectangle with no connecting lines, rectangle area and Perimeter are calculated and displayed
 * 
 *  canvas.manager.js init calls bindToolRectangle
 *  set self.tool.name = 'rectangle' to activate
 * 
 * Note: rectangle is saved in events.object.js onNewObjectAdded  (confusing I know) TODO: make less confusing 
 * 
 */
    self.bindToolRectangle = function() {
        var mouseState, rectangle, mouseStartCoord;

        var options = {
            groupId: '',
            groupType: 'rectangle',
            detailScaleMultiplier: null,
            workspaceId: ''
        };
        var checkedDetailScale = false;
        var isRectangle = function() {
            return self.tool && 'rectangle' === self.tool.name && self.mode.name !== self.MODES.pan;
        };

        self.canvas.on('mouse:down',
            function(event) {
                if (isRectangle()) {
                    mouseStartCoord = self.canvas.getPointer(event.e);
                    mouseState = 'down';
                    self.canvas.selection = false;
                    options.groupId = self.utils.generateGuid();
                    rectangle = self.objects.buildRectangle(options, mouseStartCoord.y, mouseStartCoord.x, 0, 0);
                    self.utils.setObjectSpecialStyle(rectangle);
                    rectangle.setCoords();
                    self.canvas.add(rectangle);

                    if (!checkedDetailScale) {
                        var detailScale = self.utils.getDetailScale(rectangle);
                        rectangle.detailScaleMultiplier = detailScale.detailScaleMultiplier;
                        rectangle.workspaceId = detailScale.workspaceId;
                        options.detailScaleMultiplier = detailScale.detailScaleMultiplier;
                        options.workspaceId = detailScale.workspaceId;
                        checkedDetailScale = true;
                    }

                }
            });

        self.canvas.on('mouse:up',
            function(event) {
                if (isRectangle()) {
                    mouseState = 'up';
                    if (rectangle) {
                        // Remove object if mouse didn't move anywhere
                        var coords = self.canvas.getPointer(event.e);
                        if (coords.x === mouseStartCoord.x && coords.y === mouseStartCoord.y) {
                            self.canvas.remove(rectangle);
                        } else {
                            rectangle.setCoords();
                            self.canvas.fire(self.EVENTS.newObjectAdded, rectangle);
                            rectangle = null;
                            options.detailScaleMultiplier = null;
                            options.workspaceId = '';
                            checkedDetailScale = false;
                            self.canvas.remove(self.rectangleAreaText);
                            self.canvas.remove(self.rectangleLengthText);
                            self.utils.resetActiveTool();
                        }
                    }
                    //self.canvas.selection = true;
                    self.canvas.requestRenderAll();
                }

            });

        self.canvas.on('mouse:move',
            function(event) {

                if (isRectangle() && mouseState === 'down') {
                    // Resize object as mouse moves
                    var coords = self.canvas.getPointer(event.e);

                    var width = coords.x - mouseStartCoord.x;
                    var height = coords.y - mouseStartCoord.y;
                    self.canvas.remove(self.rectangleAreaText);
                    self.canvas.remove(self.rectangleLengthText);

                    var centerX, centerY;
                    if (event.e.altKey) {
                        centerX = mouseStartCoord.x;
                        centerY = mouseStartCoord.y;
                        width *= 2;
                        height *= 2;
                    } else {
                        centerX = mouseStartCoord.x + 0.5 * width;
                        centerY = mouseStartCoord.y + 0.5 * height;
                    }

                    self.calculate.rectangleDimensions(rectangle, Math.abs(width), Math.abs(height));
                    // render the dimensions text on the object
                    if (self.DRAWINGSCALE.scaleType !== 'NoScale'){
                        self.rectangleAreaText.set({ left: rectangle.left, top: rectangle.top, text: self.area + ': ' + rectangle.area + self.DRAWINGSCALE.drawingUoM.abbreviation });
                       // self.rectangleAreaText.setText('Area: ' + rectangle.area + self.DRAWINGSCALE.drawingUoM.abbreviation);
                        self.canvas.add(self.rectangleAreaText);

                        self.rectangleLengthText.set({ left: rectangle.left, top: rectangle.top + 25, text: self.perimeter + ': ' + rectangle.length + self.DRAWINGSCALE.drawingUoM.abbreviation });
                        //self.rectangleLengthText.setText('Perimeter: ' + rectangle.length + self.DRAWINGSCALE.drawingUoM.abbreviation);
                        self.canvas.add(self.rectangleLengthText);
                    }
                    rectangle.set('left', centerX).set('top', centerY);
                    rectangle.setCoords();
                    self.canvas.requestRenderAll();
                }
            });
    };


    return self;
}(MEPCanvas || {}));
var MEPCanvas = (function (self) {
 /** Rectangle Workspace Tool
 *  Draws a simple transparent rectangle with optional label and scale 
 * 
 *  canvas.manager.js init calls bindToolRectangleWorkspace
 *  set self.tool.name = 'rectangleWorkspace' to activate
 * 
 *  Rectangle workspace is not currently being used for truest but will be used for LC.
 *  Its primary purpose is to create an area on the canvas that might have a different scale than the rest of the drawing
 * 
 * Note: rectangle workspace is saved in events.object.js onNewObjectAdded  (confusing I know) TODO: make less confusing 
 * 
 */
    self.bindToolRectangleWorkspace = function() {
        var mouseState, rectangle, mouseStartCoord;
        //var newObject = function (args) {
        //    switch (self.tool.name) {
        //        case 'rectangle':
        //            return new fabric.Rect(args);
        //            break;
        //    }
        //};

        var options = {
            groupId: '',
            groupType: 'rectangleWorkspace',
            label: 'Workspace',
            fontSize: '20'
        };

        var isRectangleWorkspace = function() {
            return self.tool && 'rectangleWorkspace' === self.tool.name && self.mode.name !== self.MODES.pan;
        };

        self.canvas.on('mouse:down',
            function(event) {
                if (isRectangleWorkspace()) {
                    mouseStartCoord = self.canvas.getPointer(event.e);
                    mouseState = 'down';
                    self.canvas.selection = false;
                    options.groupId = self.utils.generateGuid();

                    // workspaces need to be transparent so lets take the selected fill and lighten it to 10%
                    options.fill = self.utils.convertHexToRGBA(self.toolProperties.fill, 10);
                    rectangle = self.objects
                        .buildRectangleWorkspace(options, mouseStartCoord.y, mouseStartCoord.x, 0, 0);
                    //rectangle.originX = 'left';
                    //rectangle.originY = 'top';


                    rectangle.setCoords();

                    self.canvas.add(rectangle);


                }
            });

        self.canvas.on('mouse:up',
            function(event) {
                if (isRectangleWorkspace()) {
                    mouseState = 'up';
                    if (rectangle) {
                        // Remove object if mouse didn't move anywhere
                        var coords = self.canvas.getPointer(event.e);
                        if (coords.x === mouseStartCoord.x && coords.y === mouseStartCoord.y) {
                            self.canvas.remove(rectangle);
                        } else {
                            rectangle.detailScale = self.DRAWINGSCALE;
                            rectangle.setCoords();
                            self.canvas.fire(self.EVENTS.newObjectAdded, rectangle);
                            rectangle = null;
                            self.utils.resetActiveTool();
                        }
                    }
                    //self.canvas.selection = true;
                    self.canvas.requestRenderAll();
                }

            });

        self.canvas.on('mouse:move',
            function(event) {

                if (isRectangleWorkspace() && mouseState === 'down') {
                    // Resize object as mouse moves
                    var coords = self.canvas.getPointer(event.e);

                    var width = coords.x - mouseStartCoord.x;
                    var height = coords.y - mouseStartCoord.y;

                    var centerX, centerY;
                    if (event.e.altKey) {
                        centerX = mouseStartCoord.x;
                        centerY = mouseStartCoord.y;
                        width *= 2;
                        height *= 2;
                    } else {
                        centerX = mouseStartCoord.x + 0.5 * width;
                        centerY = mouseStartCoord.y + 0.5 * height;
                    }

                    self.calculate.rectangleDimensions(rectangle, Math.abs(width), Math.abs(height));
                    rectangle.set('left', centerX).set('top', centerY);
                    rectangle.setCoords();
                    self.canvas.requestRenderAll();
                }
            });
    };


    return self;
}(MEPCanvas || {}));
var MEPCanvas = (function (self) {
 /** Search Results Tool
 *  Used to render the results of a pattern search
 *  TODO verify this is even used
 * 
 *  canvas.manager.js init calls bindToolSearchResult
 *  set self.tool.name = 'searchResults' to activate
 * 
 * 
 */
    self.bindToolSearchResult = function () {
        var isSearchResult = function () {
            return self.tool && 'searchResults' === self.tool.name && self.mode.name !== self.MODES.pan;
        };

        var runStarted = false;
        var point;
        var type = '';
        var pointList = [];
        var objectsToSave = [];
        var additionStarts = 0;
        var additionStarted = false;

        var options = {
            groupId: '',
            groupType: 'searchResults',
            ordinal: 0,
            counted: true
        };

        self.canvas.on('mouse:up',
            function (event) {

                if (isSearchResult() && event.e.button === 0) {
                    options.groupId = self.tool.groupId;

                    if (options.groupId !== '' && self.tool.isAddition && !additionStarted) {
                        var group = self.selectors.getObjectGroup(options.groupId);
                        group = _.sortBy(group, 'ordinal');
                        additionStarts = group.length;
                        var lastPoint = _.last(group, 1);
                        options.ordinal = lastPoint.ordinal;
                        options.fill = lastPoint.fill;
                        options.stroke = lastPoint.stroke;
                        options.baseFill = lastPoint.baseFill;
                        options.baseStroke = lastPoint.baseStroke;
                        options.strokeWidth = lastPoint.strokeWidth;
                        options.baseVertexStroke = lastPoint.baseVertexStroke;
                        options.vertexStroke = lastPoint.stroke;
                        options.jobId = lastPoint.jobId;
                        options.jobName = lastPoint.jobName;
                        type = lastPoint.type;
                        if (type === 'circle') {
                            options.radius = lastPoint.radius;
                        } else {
                            options.width = lastPoint.width;
                            options.height = lastPoint.height;
                        }

                        options.takeoffId = lastPoint.takeoffId;
                        options.takeoffItem = lastPoint.takeoffItem;

                        //   if (options.takeoffId) {
                        options.counted = true;
                        //  }
                        for (var i = 0; i < group.length; i++) {
                            objectsToSave.push(group[i]);
                        }

                        additionStarted = true;
                    }
                    runStarted = true;
                    var pointer = self.canvas.getPointer(event.e);

                    options.ordinal = options.ordinal + 1;

                    if (type === 'circle') {
                        point = self.objects.buildCircle(options, pointer.x, pointer.y, null, null);
                    } else {
                        point = self.objects.buildRectangle(options, pointer.y, pointer.x, options.width, options.height);
                    }


                    pointList.push(point);
                    self.utils.setObjectSpecialStyle(point);
                    self.canvas.add(point);
                    objectsToSave.push(point);
                    self.currentRun = objectsToSave;
                    // self.getCurrentRunCallBack();
                    self.callback({ name: self.CALLBACK.getCurrentRunCallBack, type: "notify", data: { currentRun: self.currentRun } });
                }
            });

        self.canvas.on('key:down',
            function (e) {
                if (isSearchResult() && e.which === self.HOTKEYS.Enter) {
                    endRun();
                } else if (isSearchResult() && e.which === self.HOTKEYS.Escape) {
                    cancelRun();
                }
            });

        self.canvas.on(self.EVENTS.endRun,
            function () {
                if (isSearchResult()) {
                    endRun();
                }
            });

        self.canvas.on(self.EVENTS.cancelRun,
            function (external) {
                if (isSearchResult()) {
                    cancelRun(external);
                }
            });

        function endRun() {
            runStarted = false;
            self.data.saveObjects(objectsToSave, {isNew: true, unCount: false, notify:true, context: null, runEnded: true});
            resetToolState();
        }

        function cancelRun(external) {
            runStarted = false;

            for (var obj in objectsToSave) {
                if (objectsToSave.hasOwnProperty(obj)) {
                    if (self.tool.isAddition && obj < additionStarts) {
                        //if addition dont erase the last vertex
                    } else {
                        self.canvas.remove(objectsToSave[obj]);
                    }
                }
            }
            resetToolState();
            //   self.cancelRunCallBack(external);
            self.callback({ name: self.CALLBACK.cancelRunCallBack, type: "notify", data: { external: external } });
        }

        function resetToolState() {
            self.tool.groupId = '';
            self.tool.takeoffId = null;
            self.tool.takeoffItem = null;
            options.groupId = '';
            options.counted = true;
            options.takeoffId = null;
            options.takeoffItem = null;
            objectsToSave.length = 0;
            options.ordinal = 0;
            options.fill = undefined;
            options.baseFill = undefined;
            options.baseStroke = undefined;
            options.baseVertexStroke = undefined;
            options.stroke = undefined;
            options.vertexStroke = undefined;
            additionStarts = 0;
            additionStarted = false;
            self.utils.resetActiveTool();
        }
    };


    return self;
}(MEPCanvas || {}));
var MEPCanvas = (function (self) {
 /** Sticky Note Tool
 *  Tool that allows the user to enter some notes and change the font and color of said note
 * 
 *  canvas.manager.js init calls bindToolStickyNote
 *  set self.tool.name = 'stickyNote' to activate
 * 
 * 
 */
    self.bindToolStickyNote = function() {
        var mouseState, sticky, mouseStartCoord;
        //var newObject = function (args) {
        //    switch (self.tool.name) {
        //        case 'rectangle':
        //            return new fabric.Rect(args);
        //            break;
        //    }
        //};

        var options = {
            groupId: '',
            groupType: 'stickyNote'
        };

        var isStickyNote = function() {
            return self.tool && 'stickyNote' === self.tool.name && self.mode.name !== self.MODES.pan;
        };

        self.canvas.on('mouse:down',
            function(event) {
                if (isStickyNote()) {
                    mouseStartCoord = self.canvas.getPointer(event.e);
                    mouseState = 'down';
                    self.canvas.selection = false;
                    options.groupId = self.utils.generateGuid();

                    sticky = self.objects.buildStickyNote(options, mouseStartCoord.y, mouseStartCoord.x, 300, 500);


                    sticky.setCoords();
                    self.canvas.add(sticky);


                }
            });

        self.canvas.on('mouse:up',
            function(event) {
                if (isStickyNote()) {
                    mouseState = 'up';
                    if (sticky) {

                        sticky.setCoords();
                        self.canvas.fire(self.EVENTS.newObjectAdded, sticky);
                        self.utils.resetActiveTool();
                        self.canvas.setActiveObject(sticky);
                        sticky.enterEditing();
                        sticky.selectAll();
                    }
                    //self.canvas.selection = true;
                }

            });
    };


    return self;
}(MEPCanvas || {}));