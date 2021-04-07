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
