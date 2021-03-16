
import _ from "lodash";
import ActiveCanvas from "./+state/active-canvas";
import { ActiveKeys } from "./+state/active-keys";
import ActiveMode from "./+state/active-mode";
import ActiveRun from "./+state/active-run";
import ActiveTool from "./+state/active-tool";
import ActiveUser from "./+state/active-user";
import Config from "./config/config";
import Constants from "./config/constants";
import Calculate from "./core/calculate";
import CallbackHandler from "./core/callback-handler";
import Connection from "./core/connection";
import DataSerializer from "./core/data-serializer";
import Decoration from "./core/decoration";
import Filter from "./core/filter";
import ObjectFactory from "./core/object-factory";
import Selector from "./core/selector";
import Utilities from "./core/utilities";
import CursorEvents from "./events/cursor";
import KeyboardEvents from "./events/keyboard";
import ObjectEvents from "./events/object";
import CrosshairMode from "./modes/crosshair";
import PanMode from "./modes/pan";
import PatternSearchMode from "./modes/pattern-search";
import ArrowLineTool from "./tools/arrow-line";
import CalibrateScaleTool from "./tools/calibrate-scale";
import CircleTool from "./tools/circle";
import ConnectedLineTool from "./tools/connected-line";
import DimensionLineTool from "./tools/dimension-line";
import HighlighterTool from "./tools/highlighter";
import LinkedViewTool from "./tools/linked-view";
import PaintBrushTool from "./tools/paint-brush";
import RectangleTool from "./tools/rectangle";
import RectangleWorkspaceTool from "./tools/rectangle-workspace";
import SearchResultsTool from "./tools/search-result";
import StickyNoteTool from "./tools/sticky-note";
import SVGPointGroupTool from "./tools/SVG-point-group";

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
export default class CanvasManager {
  // toggles to turn event processing on or off
  // self.processEvent = {
  //   select: true,
  //   added: true,
  //   moving: true
  // };
  //activemode
  // ActiveMode.mode = {
  //   name: "Select"
  // };
  // self.annotationVersion = 1;
  // ActiveCanvas.canvasVersion = 1;
  // self.activeIndustry = "";
  // self.activeLayer = "";
  // self.activeLayerId = "";
  //  self.hasTarget = false; //active mouse over target
  // self.tool = {
  //   name: "",
  //   selectMode: false,
  //   takeoffId: null
  // };
  // self.runValid = false;
  // moved to state.tool
  // ActiveTool.properties = {
  //   id: null,
  //   stroke: "#084a91",
  //   baseStroke: "#084a91",
  //   strokeStyle: "#000",
  //   strokeWidth: 3,
  //   vertexStroke: "#084a91",
  //   baseVertexStroke: "#084a91",
  //   radius: 3,
  //   smallRadius: 3,
  //   tinyRadius: 2,
  //   opacity: 1,
  //   fill: "#084a91",
  //   baseFill: "#084a91",
  //   label: "My Workspace",
  //   apprentice: false,
  //   counted: true,
  //   adder: 0,
  //   elevation: 0,
  //   isoLength: 0,
  //   calcLength: 0,
  //   detailScale: null,
  //   linePattern: { name: "Solid", strokeDashArray: null }
  // };


  //moved to active canvas
  // self.adderValue = 0;
  // self.adderMode = false;
  // self.readOnly = false;
  // self.groupMode = true;
  // self.contextOpen = false;
  // self.tempObjects = [];

  //move to config
  //self.renderShadows = false;

  //moved to active canvas
  //self.activeSelectionGroupId = null;



  //moved to active-keys
  // self.keys = {
  //   pressedKeys: [],
  //   active: null,
  //   activeCode: null,
  //   shift: false,
  //   ctrl: false,
  //   alt: false
  // };

  //self.scale = 1; //always 1

  //moved to active canvas
  //self.calibratingScale = false;
  //ActiveCanvas.isIsoMode = false;
  //ActiveCanvas.polarMode = false;
  //self.knownLength = { value: "", uom: "" };

  // activecanvas self.viewport = null;
  //active run self.currentRun = [];
  //active run ActiveRun.inProgress = false;
  //active run self.reviewOnDrawingInProgress = false;


  //ActiveCanvas.canvasSettings = { width: 0, height: 0, scale: 1, x: 0, y: 0 };

  //moved to canvas state ActiveCanvas.locked
  //ActiveCanvas.canvasLock = false;
  //ActiveCanvas.detached = false;

  //moved to activeKeys
  // static sendKeyboardInfo(event: any, keyData: any) {
  //   var keys: any[] = [];

  //   var info = {
  //     category: keyData.category,
  //     event: event,
  //     keys: keys,
  //     isCapturing: keyData.isCapturing,
  //     capture: keyData.capture
  //   };
  //   CallbackHandler.invoke({
  //     name: "inputModeCallback",
  //     type: "input",
  //     data: { info: info }
  //   });
  // }

  static bindConnectedObjects() {
    var objects = ActiveCanvas.canvas.getObjects() as any;

    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        //if connectee has an entering line (line1)

        if (objects[obj].connectionIds) {
          //loop through connectionIds and locate matching object by id, connect found object to object being iterated on.
          for (const key in objects[obj].connectionIds) {
            if (objects[obj].connectionIds.hasOwnProperty(key)) {
              const foundObj = objects[obj].connectionIds[key];
              const objToConnect = objects.filter((objs: { id: any; }) => objs.id === foundObj.lineId);
              if (objToConnect && objToConnect.length === 1) {
                var connection = [{ attach: foundObj.attach, line: objToConnect[0], mirror: foundObj.mirror, mirrorObj: null }];
                if (foundObj.mirror && foundObj.mirrorObjId) {
                  const mirrorObj = objects.filter((objs: { id: any; }) => objs.id === foundObj.mirrorObjId);
                  connection[0].mirrorObj = mirrorObj[0];
                }
                Connection.connect(objects[obj], connection);
                objects[obj].updateConnections(true);
              }
            }
          }
        }
      }
    }
  };

  static bindObjectDecorations() {
    var objects = ActiveCanvas.canvas.getObjects() as any;
    objects = _.sortBy(objects, ["groupId", "ordinal"]);
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (objects[obj].type !== "line" && objects[obj].decorations && objects[obj].decorations.length > 0) objects[obj].removeDecorations();
      }
    }

    objects = ActiveCanvas.canvas.getObjects();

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

    function bindElevationIndicator(objects: any, obj: any) {
      if (objects[obj].ordinal > 1 && objects[obj].elevation !== currentElevation) {
        elevationChanged = true;
      } else {
        elevationChanged = false;
      }
      currentElevation = objects[obj].elevation;
      if (elevationChanged) {
        var crossPoint: any = {};
        var bindInfo = {
          left: 0,
          top: 0,
          radius: 0,
          solidStroke: true,
          bindObj: {} as any
        };
        elevationChanged = false;

        bindInfo.left = objects[obj].left;
        bindInfo.top = objects[obj].top;
        bindInfo.radius = objects[obj].radius;
        bindInfo.bindObj = objects[obj];

        if (objects[obj].elevation !== 0) {
          var indicatorStyle = objects[obj].elevation > 0 ? Config.ELEVATION_INDICATOR.above : Config.ELEVATION_INDICATOR.below;
          crossPoint = Decoration.drawCrossPoint(bindInfo.left, bindInfo.top, bindInfo.radius, indicatorStyle);
          Decoration.attach(bindInfo.bindObj, crossPoint.line1, true);
          Decoration.attach(bindInfo.bindObj, crossPoint.line2, true);
          var elevationText = Decoration.drawElevationText(objects[obj].elevation, Config.DRAWINGSCALE.drawingUoM.abbreviation, null);
          Decoration.attach(bindInfo.bindObj, elevationText, true);
        }

        if (bindInfo.bindObj.decorations) {
          bindInfo.bindObj.updateDecorations(false);
          bindInfo.bindObj.showDecorations(true, true); //second arg flattens lines behind circle (sendtoback)
        }
      }
    }

    function bindDecoration(object: any) {
      if (object.type === "circle" && object.adder && object.adder > 0) {
        var adderText = Decoration.drawAdderText(object.adder + Config.DRAWINGSCALE.drawingUoM.abbreviation, null);
        Decoration.attach(object, adderText, true);
        object.updateDecorations(false);
        object.showDecorations(true);
      }

      if (object.type === "line" && object.groupType === "dimensionLine") {
        var lengthText = Decoration.drawLengthText(object.length + Config.DRAWINGSCALE.drawingUoM.abbreviation, null);
        Decoration.attach(object, lengthText, true);
        object.updateDecorations(false);
        object.showDecorations(true);
      }

      if (object.type === "circle" && object.multiDrawingLink && object.multiDrawingLink.linkRevisionId !== "PENDING") {
        var character = object.ordinal === 1 ? "3" : "4";
        var position = object.ordinal === 1 ? "left" : "right";
        var linkText = Decoration.drawLink(character, {
          position: position
        });
        Decoration.attach(object, linkText, true);
        object.updateDecorations(false);
        object.showDecorations(false);
      }
    }
  };

  static updateAnnotationVersion() {
    var objects = ActiveCanvas.canvas.getObjects() as any;
    var objectsToUpdate = [];
    for (var objIdx in objects) {
      if (objects.hasOwnProperty(objIdx)) {
        if (!objects[objIdx].version || objects[objIdx].version < ActiveCanvas.annotationVersion) {
          //if object does not have a version or that version is less than the global we need to update it to the latest
          //TODO: this should be factorizied with passed in functions so we can update objects if something changes in the model.
          //Version null to version 1 requires any non linked takeoff object to have it's counted property switched to true.  after updating to version 1 we no longer want to update those objects

          objectsToUpdate.push(updateToCurrentVersion(objects[objIdx]));
        }
      }
    }

    if (objectsToUpdate.length > 0) DataSerializer.saveObjects(objectsToUpdate, { isNew: false, unCount: false, notify: false });

    function updateToCurrentVersion(object: any) {
      //Null to V1 change: counted property on any takeoffable object is counted by default (ignoring items that have been linked to estimating client)
      //setObjectSpecialStyle is required to normalize all the active styles.
      if (!object.takeoffId && !object.counted) {
        object.counted = true;
        Utilities.setObjectSpecialStyle(object);
      }

      object.version = ActiveCanvas.annotationVersion;
      return object;
    }
  };

  // Public API
  // self.init = init;
  // self.setActiveRevisionId = setActiveRevisionId;
  // self.setActiveRevisionName = setActiveRevisionName;
  // self.setBackgroundImage = setBackgroundImage;
  // self.setRunValid = setRunValid;
  // self.loadAnnotations = loadAnnotations;
  // self.loadDrawing = loadDrawing;
  // self.rotateDrawing = rotateDrawing;
  // self.clearAnnotations = clearAnnotations;
  // self.changeTool = changeTool;
  // self.changeMode = changeMode;
  // self.changeToolProperties = changeToolProperties;
  // self.updateAnnotationReview = updateAnnotationReview;
  // self.updateAnnotationTakeoffId = updateAnnotationTakeoffId;
  // self.updateAnnotationCountedByGroupId = updateAnnotationCountedByGroupId;
  // self.changeAnnotationZOrder = changeAnnotationZOrder;
  // self.hideAnnotations = hideAnnotations;
  // self.hideAnnotationsByTakeoffId = hideAnnotationsByTakeoffId;
  // self.hideTakeoff = hideTakeoff;
  // self.filterSearchResults = filterSearchResults;
  // self.showAnnotations = showAnnotations;
  // self.showAnnotationsByTakeoffId = showAnnotationsByTakeoffId;
  // self.disableAll = disableAll;
  // self.disableAllExcept = disableAllExcept;
  // self.enableAll = enableAll;
  // self.enableAllTakeoff = enableAllTakeoff;
  // self.disableAllTakeoff = disableAllTakeoff;
  // self.clearSelection = clearSelection;
  // self.resetTools = resetTools;
  // self.changeZoom = changeZoom;
  // self.zoomOut = zoomOut;
  // self.resetZoom = resetZoom;
  // self.setPosition = setPosition;
  // self.setCrosshairMode = setCrosshairMode;
  // self.setIsoMode = setIsoMode;
  // self.setPolarMode = setPolarMode;
  // self.getCurrentRun = getCurrentRun;
  // self.endRun = endRun;
  // self.cancelRun = cancelRun;
  // self.setElevation = setElevation;
  // self.sendElevationChange = sendElevationChange;
  // self.deleteAnnotation = deleteAnnotation;
  // self.setUoMList = setUoMList;
  // self.calibrateScaleMode = calibrateScaleMode;
  // self.setDrawingScale = setDrawingScale;
  // self.setDrawingRotation = setDrawingRotation;
  // self.setGroupMode = setGroupMode;
  // self.selectObjectsByGroupId = selectObjectsByGroupId;
  // self.selectObjectsByTakeoffId = selectObjectsByTakeoffId;
  // self.selectAllObjectsByTakeoffId = selectAllObjectsByTakeoffId;
  // self.getObjectsByTakeoffId = getObjectsByTakeoffId;
  // self.clearAnnotationTakeoffId = clearAnnotationTakeoffId;
  // self.drawTestShape = drawTestShape;
  // self.drawPaths = drawPaths;
  // self.drawSearchResults = drawSearchResults;
  // self.getAllCountedTakeoffByGroupType = getAllCountedTakeoffByGroupType;
  // self.toggleShadows = toggleShadows;
  // self.setCalibrateKnownLength = setCalibrateKnownLength;
  // self.cleanupCalibration = cleanupCalibration;
  // self.setActiveIndustry = setActiveIndustry;
  // self.setActiveLayer = setActiveLayer;
  // self.lockCanvas = lockCanvas;
  // self.setAdder = setAdder;
  // self.toggleAdderMode = toggleAdderMode;
  // self.setNextLinkedView = setNextLinkedView;
  // self.deleteAnnotationById = deleteAnnotationById;
  // self.deleteByTakeoffId = deleteByTakeoffId;
  // self.setViewport = setViewport;
  // self.setDrawingDPI = setDrawingDPI;
  // self.drawReviewResults = drawReviewResults;
  // self.removeReviewAnnotations = removeReviewAnnotations;
  // self.getObjectsByGroupId = getObjectsByGroupId;
  // self.svgExport = svgExport;
  // self.extractBackground = extractBackground;
  // self.filterCanvas = filterCanvas;

  // // simple canvas commands
  // self.updateObjectStyle = updateObjectStyle;
  // self.updateObjectText = updateObjectText;
  // self.updateObjectTakeoff = updateObjectTakeoff;

  // self.convertSVGStringToObject = convertSVGStringToObject;

  static init(options: any) {
    for (var i = 0; i < 256; i++) ActiveKeys.keys.pressedKeys[i] = 0;

    if (options.canvasId === null) {
      console.log("error no canvas id provided");
      return;
    }

    ActiveCanvas.canvas = new fabric.Canvas(options.canvasId, {
      renderOnAddRemove: false,
      enableRetinaScaling: false,
      skipOffscreen: true,
      // objectCaching: true, moved to object level
      defaultCursor: "default",
      centeredRotation: true,
      fireRightClick: true
    });

    this.addPrototypes();

    if (options.viewport) {
      ActiveCanvas.viewport = options.viewport;
    }
    //moving all these to config
    ActiveCanvas.drawingId = options.drawingId;
    ActiveCanvas.drawingName = options.drawingName;
    ActiveCanvas.jobId = options.jobId;
    ActiveCanvas.jobName = options.jobName;
    ActiveUser.user.id = options.activeUser;
    ActiveCanvas.activeLayer = options.activeLayer;
    ActiveCanvas.activeIndustry = options.activeIndustry;
    Config.keybindings = options.keybindings;
    Config.snapAngles = options.snapAngles;

    ActiveCanvas.adderValue = options.adderValue;
    Config.showAdderAndElevation = options.showAdderAndElevation;

    //text
    Config.perimeter = options.perimeter;
    Config.area = options.area;
    ActiveCanvas.stickyNoteText = options.stickyNoteText;

    //callbacks
    CallbackHandler.linkedViewInitialPointPlaced = options.linkedViewInitialPointPlaced;
    CallbackHandler.linkedViewSecondaryPointPlaced = options.linkedViewSecondaryPointPlaced;
    CallbackHandler.deleteRemoteAnnotationById = options.deleteAnnotationById;
    CallbackHandler.invoke = options.callback;

    Config.loadScreen = options.loadScreen;
    Config.completeLoad = options.completeLoad;
    ActiveCanvas.canvasLock = options.canvasLock;

    ActiveCanvas.detached = options.detached;

    //show edit dialog when annotation is selected
    Config.allowCanvasEdits = options.allowCanvasEdits;

    //show context menus outside of active run
    //TODO moved to config
    Config.showStaticContextMenu = options.showStaticContextMenu;

    ActiveCanvas.canvas.stateful = false;
    ActiveCanvas.canvas.selection = false;

    //events
    ObjectEvents.bindObjectEvents();
    KeyboardEvents.bindKeyboardEvents();
    CursorEvents.bindCursorEvents();

    //tools
    ConnectedLineTool.bindToolConnectedLine();
    //self.bindToolConnectedPolygon(); NUKED OLD IMPLEMENTATION IT WAS VERY VERY BAD
    CalibrateScaleTool.bindToolCalibrateScale();
    RectangleWorkspaceTool.bindToolRectangleWorkspace();
    ArrowLineTool.bindToolArrowLine();
    SVGPointGroupTool.bindToolPointSVGGroup();
    RectangleTool.bindToolRectangle();
    CircleTool.bindToolCircle();
    StickyNoteTool.bindToolStickyNote();
    HighlighterTool.bindToolHighlighter();
    SearchResultsTool.bindToolSearchResult();
    DimensionLineTool.bindToolDimensionLine();
    LinkedViewTool.bindToolLinkedView();
    // self.bindToolAutoCount(); autocount is now a mode see bindmodepatternsearch
    PaintBrushTool.bindToolBrush();

    //modes
    PatternSearchMode.bindModePatternSearch();
    PanMode.bindPanMode();
    CrosshairMode.bindCrosshairMode();

    Utilities.setCursors(Constants.CURSORS.default, Constants.CURSORS.hover);
    ActiveCanvas.canvas.fireMiddleClick = true;
    CanvasManager.endCurrentRun(false);
  }

  static addPrototypes() {
    fabric.Object.prototype.originX = fabric.Object.prototype.originY = 'center';

    fabric.Object.prototype.toObject = (function (toObject) {
      return function (propertiesToInclude) {
        propertiesToInclude = (propertiesToInclude || []).concat(
          ['drawingId', 'searchId', 'id', 'userId', 'userName', 'groupId', 'groupType', 'takeoffId', 'workspaceId', 'ordinal',
            'line1Id', 'line2Id', 'counted', 'elevation', 'rawLength', 'length', 'locked',
            'area', 'isoLength', 'detailScale', 'detailScaleMultiplier', 'isIsometric', 'linePattern',
            'hidden', 'baseStroke', 'baseVertexStroke', 'baseFill', 'baseStrokeDashArray', 'systemId', 'picklistId',
            'lineEnding', 'relatedVertexId', 'version', 'multiDrawingLink', 'adder', 'linkedView', 'svgPath', 'supportHover', 'connectionIds'
          ]
        );
        return toObject.apply(this, [propertiesToInclude]);
      };
    })(fabric.Object.prototype.toObject);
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
  }

  static setActiveRevisionId(revisionId: string) {
    ActiveCanvas.drawingId = revisionId;
  }

  static setActiveRevisionName(name: string) {
    ActiveCanvas.drawingName = name;
  }

  static setDrawingDPI(dpi: number) {
    Config.DRAWING_DPI = dpi;
  }

  static setActiveIndustry(industry: string) {
    ActiveCanvas.activeIndustry = industry;
  }

  static setNextLinkedView(view: any) {
    ActiveCanvas.nextLinkedView = view;
  }

  static setActiveLayer(layer: any) {
    ActiveCanvas.activeLayer = layer.name;
    ActiveCanvas.activeLayerId = layer.id;
  }

  static setRunValid(valid: boolean) {
    ActiveRun.valid = valid;
  }

  static lockCanvas(state: boolean) {
    ActiveCanvas.canvasLock = state;
  }

  static setAdder(adderValue: number) {
    ActiveCanvas.adderValue = adderValue;
  }

  static setElevation(elevationValue: number) {
    ActiveTool.properties.elevation = elevationValue;
    this.sendElevationChange(elevationValue);
  }

  static toggleAdderMode(state: boolean) {
    ActiveCanvas.adderMode = state;
  }

  static setInitialDimensions() {
    let backgroundAsAny = ActiveCanvas.canvas.backgroundImage as any;
    if (backgroundAsAny) {
      ActiveCanvas.canvas.setDimensions({ width: backgroundAsAny.width as number, height: backgroundAsAny.height as number });
      ActiveCanvas.canvas.calcOffset();
      ActiveCanvas.canvas.requestRenderAll();
      CallbackHandler.invoke({
        name: Constants.CALLBACK.drawingLoadedCallback,
        type: "notify",
        data: { notifyConnectedClient: true }
      });
    }
  }

  static extractBackground() {

    let canvasData = ActiveCanvas.canvas.toSVG({
      viewBox: {
        x: 0,
        y: 0,
        width: ActiveCanvas.canvas.width as number,
        height: ActiveCanvas.canvas.height as number
      }
    });

    CallbackHandler.invoke({
      name: Constants.CALLBACK.annotationsExtracted,
      type: "notify",
      data: { canvasData: canvasData }
    });

    ActiveCanvas.canvas.clear();
  }

  static setViewport(viewport: any, isListExpanded: boolean, centerDrawing: boolean) {
    let zoom = 1;

    // important: each time we setViewport ensure we start out with zoom (re)set to 1
    // otherwise the ActiveCanvas.canvas.calcViewportBoundaries() will use the zoom value that was previously set
    ActiveCanvas.canvas.setZoom(zoom);

    let derivedImgWidth: number = 0;
    let derivedImgHeight: number = 0;
    let imgRotation: number = 0;
    let imgAbsRotation: number = 0;

    let backgroundImgAsAny = ActiveCanvas.canvas.backgroundImage as any;

    if (backgroundImgAsAny
      && backgroundImgAsAny.angle
      && backgroundImgAsAny.width
      && backgroundImgAsAny.height) {

      imgRotation = backgroundImgAsAny.angle;
      imgAbsRotation = Math.abs(imgRotation);

      // use derived values for img width and height in case image has rotation value
      derivedImgWidth = backgroundImgAsAny.width;
      derivedImgHeight = backgroundImgAsAny.height;
      // looking for values like 90, 270, 450, 630, etc
      if (imgAbsRotation % 360 !== 0 && imgAbsRotation % 180 !== 0 && imgAbsRotation % 90 === 0) {
        // transpose width and height
        derivedImgWidth = backgroundImgAsAny.height;
        derivedImgHeight = backgroundImgAsAny.width;
      }
      const isPortraitOrientation = derivedImgHeight > derivedImgWidth;
      zoom = CanvasManager.determineZoom(isPortraitOrientation, derivedImgHeight, derivedImgWidth, viewport, zoom);
    }

    ActiveCanvas.canvas.setDimensions({ width: viewport.width, height: viewport.height });
    ActiveCanvas.canvas.calcOffset();

    ActiveCanvas.canvas.forEachObject(function (o) {
      o.setCoords();
      o.dirty = true;
    });

    if (centerDrawing) {
      // get coordinates of top-left corner of background image (drawing) on the canvas then pan the viewport to there
      // https://stackoverflow.com/questions/32207966/how-to-zoom-in-and-center-on-an-object-with-fabricjs

      // passing true argument returns absolute coordinates (aCoords)
      let backgroundAsAny = ActiveCanvas.canvas.backgroundImage as any;
      const imgCoordinates = backgroundAsAny ? backgroundAsAny.calcCoords(true) : null;

      // top-left of the drawing is actually found in different location names depending on rotation
      const imgTopLeftPosition = this.determineTopLeft(imgCoordinates, imgRotation, imgAbsRotation);

      // for X value, might need to calculate an offset to account for the takeoff list (approx 448px wide)
      const zoomedViewPortWidth = viewport.width / zoom;
      const zoomedTakeoffListWidth = isListExpanded ? 448 / zoom : 0;
      const offsetX = ((zoomedViewPortWidth - zoomedTakeoffListWidth - derivedImgWidth) / 2) + zoomedTakeoffListWidth;
      let panToLocationX = imgTopLeftPosition.x - offsetX;
      let panToLocationY = imgTopLeftPosition.y;

      const panToLocation = new fabric.Point(panToLocationX, panToLocationY);

      // move the viewport so that top-left of viewport matches the given canvas coordinates
      ActiveCanvas.canvas.absolutePan(panToLocation);
    }

    ActiveCanvas.canvas.setZoom(zoom);
    ActiveCanvas.canvas.requestRenderAll();
  }

  static determineZoom(isPortraitOrientation: boolean, derivedImgHeight: number, derivedImgWidth: number, viewport: any, zoom: number) {
    if (isPortraitOrientation) {
      // portrait image, using height comparison should result in safe reduction/enlargement to display on monitor
      zoom = viewport.height / derivedImgHeight;
    }
    else {
      // landscape image, compare width first
      zoom = viewport.width / derivedImgWidth;
      let newHeight = derivedImgHeight * zoom;
      if (newHeight > viewport.height) {
        zoom = viewport.height / derivedImgHeight;
      }
    }
    return zoom;
  }

  static determineTopLeft(imgCoordinates: any, imgRotation: any, imgAbsRotation: any) {
    // if rotated 0 or 360, top left is top left
    if (imgRotation === 0 || imgAbsRotation % 360 === 0) {
      return { x: imgCoordinates.tl.x, y: imgCoordinates.tl.y };
    }
    // if rotated 180, top left value found in bottom right
    if (imgAbsRotation % 180 === 0) {
      return { x: imgCoordinates.br.x, y: imgCoordinates.br.y };
    }
    // if rotated 90 or -270, top left value found in bottom left
    let rotatedValues = [90, 450, 810, 1170, -270, -630, -990, -1350];
    if (rotatedValues.includes(imgRotation)) {
      return { x: imgCoordinates.bl.x, y: imgCoordinates.bl.y };
    }
    // if rotated -90 or 270, top left value found in top right
    let negatedValues = rotatedValues.map(val => -val);
    if (negatedValues.includes(imgRotation)) {
      return { x: imgCoordinates.tr.x, y: imgCoordinates.tr.y };
    }
    // default
    return { x: imgCoordinates.tl.x, y: imgCoordinates.tl.y };
  }

  static loadDrawing(drawing: any) {
    if (drawing) {
      if (!drawing.rotation) drawing.rotation = 0;
      this.setBackgroundImage(drawing.imagePath, drawing.rotation);
      this.setActiveRevisionId(drawing.id);
      this.setActiveRevisionName(drawing.name);
      if (drawing.scale) this.setDrawingScale(drawing.scale);
    }
  }

  static loadAnnotations(annotations: any, drawing: any, defaultSelectedId: any) {
    if (annotations) {
      ActiveCanvas.processEvent.select = false;
      ActiveCanvas.canvas.loadFromJSON(annotations, () => { }, undefined);
      CanvasManager.updateAnnotationVersion();
      ActiveCanvas.processEvent.select = true;
      ActiveCanvas.activeSelectionGroupId = '';
      CanvasManager.bindConnectedObjects();
      CanvasManager.bindObjectDecorations();
      this.toggleShadows(Config.renderShadows);

      if (defaultSelectedId) {
        var groupId = Selector.getObjectGroupIdById(defaultSelectedId);
        this.selectObjectsByGroupId(groupId, false);
      }

      if (ActiveCanvas.detached) {
        //lock all takeoff if user is running in detached mode (no signaLR)
        this.disableAllTakeoff(false);
        this.disableByGroupType("linkedView", false);
      }

      //   drawTestShape();
    }

    CallbackHandler.invoke({
      name: Constants.CALLBACK.annotationsLoadedCallback,
      type: "notify",
      data: { notifyConnectedClient: true }
    });
  }

  static rotateDrawing(drawing: any) {
    if (!drawing.rotation) drawing.rotation = 0;
    this.setBackgroundImage(drawing.imagePath, drawing.rotation);
  }

  static toggleShadows(state: boolean) {
    Config.renderShadows = state;
    var objects = ActiveCanvas.canvas.getObjects();

    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        Utilities.setObjectSpecialStyle(objects[obj]);
      }
    }
    ActiveCanvas.canvas.requestRenderAll();
  }

  static clearAnnotations() {
    ActiveCanvas.processEvent.select = false;
    ActiveCanvas.canvas.remove(...ActiveCanvas.canvas.getObjects().concat());
    ActiveCanvas.canvas.clear();
    ActiveCanvas.canvas.setZoom(1);
    ActiveCanvas.canvas.setDimensions({ width: 300, height: 150 });
    ActiveCanvas.canvas.requestRenderAll();
    ActiveCanvas.processEvent.select = true;
    CallbackHandler.invoke({
      name: Constants.CALLBACK.unloadAnnotationsCallback,
      type: "notify",
      data: { notifyConnectedClient: false }
    });
  }

  static changeTool(tool: any) {
    this.changeMode({ name: 'Select' });
    if (tool.style) {
      this.changeToolProperties(tool.style);
    }

    if (ActiveRun.inProgress && ActiveTool.tool && ActiveTool.tool.name !== tool.name) {
      this.cancelRun(true);
    }

    ActiveTool.tool = tool;
    if (tool.name === "connectedLine" || tool.name === "pointGroup" || tool.name === "linkedView") {
      ActiveRun.inProgress = true;
    }
    if (tool !== "") {
      ActiveCanvas.canvas.isDrawingMode = false;
      Utilities.setCursors(Constants.CURSORS.activeTool, Constants.CURSORS.activeTool);
      ActiveRun.inProgress = true;
      this.disableAll();
    } else {
      Utilities.setCursors(Constants.CURSORS.default, Constants.CURSORS.hover);
      ActiveRun.inProgress = false;
      this.enableAll();
    }

    if (ActiveRun.inProgress) {
      ActiveCanvas.canvas.fire(Constants.EVENTS.startRun, { tool: tool });
    }
  }

  static changeMode(mode: any) {
    ActiveCanvas.canvas.fire(Constants.EVENTS.toggleCrosshair);

    ActiveCanvas.canvas.fire('pan:cancelled');

    if (ActiveMode.mode.name === mode.name) {
      ActiveMode.mode.name = Constants.MODES.select;
    } else {
      ActiveMode.mode.name = mode.name;
    }

    if (ActiveMode.mode.name === "Auto Count" || ActiveMode.mode.name.toLowerCase() === "reviewondrawing") {
      this.filterSearchResults();
    } else {
      this.showAnnotations();
    }

    if (ActiveMode.mode.name === Constants.MODES.pan || ActiveMode.mode.name === "Align" || ActiveMode.mode.name === "Auto Count") {
      this.disableAll();
      Utilities.setCursors(Constants.CURSORS.default, Constants.CURSORS.default);
    } else if (ActiveMode.mode.name === Constants.MODES.select && ActiveRun.inProgress) {
      Utilities.setCursors(Constants.CURSORS.activeTool, Constants.CURSORS.activeTool);
    } else {
      this.enableAll();
    }


  }

  static changeToolProperties(properties: any) {
    ActiveTool.properties.baseFill = ActiveTool.properties.fill = properties.fill;
    ActiveTool.properties.baseStroke = ActiveTool.properties.stroke = properties.stroke;
    ActiveTool.properties.baseVertexStroke = ActiveTool.properties.vertexStroke = properties.vertexStroke;
  }

  static updateAnnotationReview(object: any, properties: any) {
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
        version: ActiveCanvas.annotationVersion,
        type: "circleReview"
      });

      Utilities.setObjectSpecialStyle(object);
      ActiveCanvas.canvas.requestRenderAll();
    }
  }

  static updateAnnotationTakeoffId(object: any, takeoffId: string) {
    var objectsToSave = [];
    if ((object.groupId !== "" || object.groupId !== undefined) && ActiveCanvas.groupMode === true) {
      var objects = ActiveCanvas.canvas.getObjects() as any;

      for (var obj in objects) {
        if (objects.hasOwnProperty(obj)) {
          if (objects[obj].groupId === object.groupId) {
            objects[obj].set({
              takeoffId: takeoffId
            });

            Utilities.setObjectSpecialStyle(objects[obj]);

            objectsToSave.push(objects[obj]);
          }
        }
      }
    } else {
      object.set({
        takeoffId: takeoffId
      });

      Utilities.setObjectSpecialStyle(object);

      objectsToSave.push(object);
    }
    ActiveCanvas.canvas.requestRenderAll();
    DataSerializer.saveObjects(objectsToSave, { isNew: false, unCount: false, notify: true });
    this.bindObjectDecorations();
    objectsToSave.length = 0;
  }

  static clearAnnotationTakeoffId(takeoffId: string, groupId: string) {
    var objects = Selector.getObjectsByTakeoffId(takeoffId);

    var objectsToSave = [];

    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (groupId === undefined || groupId.toLowerCase() === objects[obj].groupId.toLowerCase() || groupId === "") {
          objects[obj].set({
            takeoffId: "",
            locked: false
          });

          Utilities.setObjectSpecialStyle(objects[obj]);

          objectsToSave.push(objects[obj]);
        }
      }
    }

    ActiveCanvas.canvas.requestRenderAll();
    DataSerializer.saveObjects(objectsToSave, { isNew: false, unCount: false, notify: true });
    this.bindObjectDecorations();
    objectsToSave.length = 0;
  }

  static updateAnnotationCountedByGroupId(groupId: string, isCounted: boolean) {
    var objectsToSave = [];

    var objects = ActiveCanvas.canvas.getObjects() as any;

    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (objects[obj].groupId.toLowerCase() === groupId.toLowerCase()) {
          objects[obj].set({
            counted: isCounted
          });

          Utilities.setObjectSpecialStyle(objects[obj]);

          objectsToSave.push(objects[obj]);
        }
      }
    }

    ActiveCanvas.canvas.requestRenderAll();
    DataSerializer.saveObjects(objectsToSave, { isNew: false, unCount: false, notify: true });
    this.bindObjectDecorations();
    objectsToSave.length = 0;
  }

  static updateObjectStyle(properties: any) {
    var objectGroup;
    var objectsToSave = [];
    if (properties.groupId) {
      objectGroup = Selector.getObjectGroup(properties.groupId);
    }
    for (var obj in objectGroup) {
      if (objectGroup.hasOwnProperty(obj)) {
        objectGroup[obj as any].set({
          baseStroke: properties.baseStroke,
          baseVertexStroke: properties.baseVertexStroke,
          baseFill: properties.baseFill,
          strokeDashArray: properties.baseStrokeDashArray,
          baseStrokeDashArray: properties.baseStrokeDashArray,
          strokeWidth: properties.strokeWidth,
          styleId: properties.styleId,
          layerId: properties.layerId
        });

        Utilities.setObjectSpecialStyle(objectGroup[obj as any]);

        objectGroup[obj as any].dirty = true;

        objectsToSave.push(objectGroup[obj as any]);
      }
    }

    ActiveCanvas.canvas.requestRenderAll();
    DataSerializer.saveObjects(objectsToSave, { isNew: false, unCount: false, notify: true, context: null });
    this.bindObjectDecorations();
    objectsToSave.length = 0;
  }

  static updateObjectText(properties: any) {
    var objectGroup;
    var objectsToSave = [];
    if (properties.groupId) {
      objectGroup = Selector.getObjectGroup(properties.groupId);
    }
    for (var obj in objectGroup) {
      if (objectGroup.hasOwnProperty(obj)) {
        objectGroup[obj as any].set({
          fontSize: properties.fontSize,
          fontFamily: properties.fontFamily,
          text: properties.text
        });

        Utilities.setObjectSpecialStyle(objectGroup[obj as any]);

        objectGroup[obj as any].dirty = true;

        objectsToSave.push(objectGroup[obj as any]);
      }
    }

    ActiveCanvas.canvas.requestRenderAll();
    DataSerializer.saveObjects(objectsToSave, { isNew: false, unCount: false, notify: true, context: null });
    this.bindObjectDecorations();
    objectsToSave.length = 0;
  }

  static updateObjectTakeoff(properties: any) {
    var object;
    var objectsToSave = [];
    if (properties.targetId) {
      object = Selector.getAnnotationById(properties.targetId);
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
      Utilities.setObjectSpecialStyle(object);

      object.dirty = true;
      objectsToSave.push(object);
    }

    ActiveCanvas.canvas.requestRenderAll();
    DataSerializer.saveObjects(objectsToSave, { isNew: false, unCount: false, notify: true, context: null });
    this.bindObjectDecorations();
    objectsToSave.length = 0;
  }

  static convertSVGStringToObject(svgString: any) {
    fabric.loadSVGFromString(svgString, function (objects, options) {
      var obj = fabric.util.groupSVGElements(objects, options);
      ActiveCanvas.canvas.add(obj).requestRenderAll();
    });
  }

  static changeReviewAnnotationZOrder(objects: any) {
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        ActiveCanvas.canvas.bringToFront(objects[obj]);
      }
    }
  }

  //TODO: update with utils and better get by group
  static changeAnnotationZOrder(object: any, direction: any) {
    // direction = 'forward, backward, front, back'
    // move the annotation up or down depending on the supplied direction

    // if object belongs to a group, get each object in the group and update it with the same z-order.
    // resave the object(s) to the database TODO: save doesn't appear to persist, I think fabric gives them new zorders when theyre rendered from the json
    var objectsToSave = [];
    if (object.groupId !== "" && object.groupId !== undefined && object.groupId !== "") {
      var objects = ActiveCanvas.canvas.getObjects() as any;

      for (var obj in objects) {
        if (objects.hasOwnProperty(obj)) {
          if (objects[obj].groupId === object.groupId) {
            switch (direction) {
              case "forward":
                ActiveCanvas.canvas.bringForward(objects[obj]);
                break;
              case "backward":
                ActiveCanvas.canvas.sendBackwards(objects[obj]);
                break;
              case "front":
                ActiveCanvas.canvas.bringToFront(objects[obj]);
                break;
              case "back":
                ActiveCanvas.canvas.sendToBack(objects[obj]);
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
          ActiveCanvas.canvas.bringForward(object);
          break;
        case "backward":
          ActiveCanvas.canvas.sendBackwards(object);
          break;
        case "front":
          ActiveCanvas.canvas.bringToFront(object);
          break;
        case "back":
          ActiveCanvas.canvas.sendToBack(object);
          break;
        default:
          return; // do nothing if no direction supplied
      }
      objectsToSave.push(object);
    }

    DataSerializer.saveObjects(objectsToSave, { isNew: false, unCount: false, notify: false, context: null });

    objectsToSave.length = 0;
  }

  static hideAnnotations() {
    var objects = ActiveCanvas.canvas.getObjects() as any;
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        objects[obj].set({ visible: false });
        if (objects[obj].decorations) objects[obj].showDecorations(false);
      }
    }
    ActiveCanvas.canvas.requestRenderAll();
  }

  static hideAnnotationsByTakeoffId(takeoffIds: any) {
    var resultsToSave: any[] = [];
    var objects = ActiveCanvas.canvas.getObjects() as any;
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (objects[obj].takeoffId) {
          _.filter(objects, function (c) {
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
    DataSerializer.saveObjects(resultsToSave, { isNew: false, unCount: false, notify: true, context: null });
    ActiveCanvas.canvas.requestRenderAll();
  }

  static showAnnotationsByTakeoffId(takeoffIds: any) {
    var resultsToSave = [];
    var objects = ActiveCanvas.canvas.getObjects() as any;
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (_.includes(takeoffIds, objects[obj].takeoffId)) {
          objects[obj].set({ visible: true, hidden: false });
          if (objects[obj].decorations) objects[obj].showDecorations(true);
          resultsToSave.push(objects[obj]);
        }
      }
    }
    DataSerializer.saveObjects(resultsToSave, { isNew: false, unCount: false, notify: true, context: null });
    ActiveCanvas.canvas.requestRenderAll();
  }

  static filterCanvas(filter: any) {
    if (filter) {
      Filter.filterByProperty(filter.property, [filter.key], true);
    }
    else {
      Filter.showAll();
    }


  }

  static filterSearchResults() {
    var objects = ActiveCanvas.canvas.getObjects() as any;
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (objects[obj].groupType !== "searchResults" && objects[obj].type !== "rectangleWorkspace") {
          objects[obj].set({ visible: false });
        }
      }
    }
    ActiveCanvas.canvas.requestRenderAll();
  }

  static hideTakeoff() {
    var objects = ActiveCanvas.canvas.getObjects() as any;
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (objects[obj].type !== "rectangleWorkspace") {
          objects[obj].set({ visible: false });
          if (objects[obj].decorations) objects[obj].showDecorations(false);
        }
      }
    }
    ActiveCanvas.canvas.requestRenderAll();
  }

  static showAnnotations() {
    if (!ActiveRun.reviewOnDrawingInProgress) {
      var objects = ActiveCanvas.canvas.getObjects() as any;
      for (var obj in objects) {
        if (objects.hasOwnProperty(obj)) {
          if (objects[obj].hidden !== true) {
            objects[obj].set({ visible: true });
            if (objects[obj].decorations) objects[obj].showDecorations(true);
          }
          if (objects[obj].groupType === "searchBox") {
            ActiveCanvas.canvas.remove(objects[obj]);
          }
        }
      }
      ActiveCanvas.canvas.requestRenderAll();
    }
  }

  static disableAll() {
    ActiveCanvas.canvas.selection = false;
    ActiveCanvas.readOnly = true;
    ActiveCanvas.selection = false;
    var objects = ActiveCanvas.canvas.getObjects();
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        objects[obj].set({
          selectable: false,
          hasControls: false,
          hasBorders: false
        });
      }
    }
    ActiveCanvas.canvas.requestRenderAll();
  }

  static disableByGroupType(groupType: any, renderCanvas: any) {
    var objects = ActiveCanvas.canvas.getObjects() as any;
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
    if (renderCanvas) ActiveCanvas.canvas.requestRenderAll();
  }

  static disableAllTakeoff(renderCanvas: any) {
    var objects = ActiveCanvas.canvas.getObjects() as any;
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
    if (renderCanvas) ActiveCanvas.canvas.requestRenderAll();
  }

  static enableAllTakeoff() {
    var objects = ActiveCanvas.canvas.getObjects() as any;
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (objects[obj].takeoffId !== "" && objects[obj].takeoffId !== null) {
          objects[obj].set({
            locked: false
          });
          Utilities.setObjectSelectionBehavior(objects[obj]);
        }
      }
    }
    ActiveCanvas.canvas.requestRenderAll();
  }

  static disableAllExcept(groupId: string) {
    ActiveCanvas.selection = false;
    var objects = ActiveCanvas.canvas.getObjects() as any;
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
    ActiveCanvas.canvas.requestRenderAll();
  }

  static enableAll() {
    Utilities.enableAll();
  }

  static clearSelection() {
    Utilities.clearSelection();
  }

  static resetTools() {
    Utilities.resetActiveTool();
  }

  static resetZoom() {
    ActiveCanvas.canvas.setZoom(1);
    ActiveCanvas.canvas.requestRenderAll();
  }

  static changeZoom(step: number) {
    var zoom;
    if (step > 0) {
      zoom = ActiveCanvas.canvas.getZoom() * step;
    } else {
      zoom = ActiveCanvas.canvas.getZoom() / step;
    }

    if (step == 0) {
      zoom = 1;
    }


    zoom = Math.abs(zoom);

    if (zoom > 5) zoom = 5;
    if (zoom < 0.1) zoom = 0.1;
    let width = ActiveCanvas.canvas.width ? ActiveCanvas.canvas.width / 2 : 0;
    let height = ActiveCanvas.canvas.height ? ActiveCanvas.canvas.height / 2 : 0;
    let point = new fabric.Point(width, height);

    ActiveCanvas.canvas.zoomToPoint(point, zoom);
    ActiveCanvas.canvas.requestRenderAll();
  }
  //todo maybe use the step value?
  static zoomOut(step: number) {
    ActiveCanvas.canvas.setZoom(1);
  }

  static setPosition(settings: any) {
    if (settings.scale !== ActiveCanvas.canvasSettings.scale || !settings.loaded) ActiveCanvas.canvas.setZoom(settings.scale);

    var delta = new fabric.Point(-settings.x, -settings.y);
    ActiveCanvas.canvas.absolutePan(delta);

    ActiveCanvas.canvasSettings = {
      width: settings.width,
      height: settings.height,
      scale: settings.scale,
      x: settings.x,
      y: settings.y,
      xr: settings.xr,
      xy: settings.yr
    };

    ActiveCanvas.canvas.requestRenderAll();
  }
  //what do?
  static setCrosshairMode(active: boolean) {
    //  self.crosshairMode = active;
  }

  static setIsoMode(isIsoMode: boolean) {
    ActiveCanvas.isIsoMode = isIsoMode;
  }

  static setPolarMode(active: boolean) {
    ActiveCanvas.polarMode = active;
  }

  static getCurrentRun() {
    return ActiveRun.run;
  }

  static endCurrentRun(continueRun: boolean) {
    this.changeMode({ name: 'Select' });
    ActiveCanvas.canvas.fire(Constants.EVENTS.endRun, { continueRun: continueRun });
  }

  static sendElevationChange(elevation: number) {
    ActiveCanvas.canvas.fire(Constants.EVENTS.setElevation, { elevation: elevation });
  }

  static deleteAnnotation(deleteObject: any, removeGroup: boolean) {
    DataSerializer.deleteObject(deleteObject, { removeGroup: removeGroup });
  }

  static removeReviewAnnotations(reviewGroupId: string) {
    ActiveRun.reviewOnDrawingInProgress = false;
    DataSerializer.deleteTemporaryObjects(reviewGroupId);
    ActiveCanvas.canvas.requestRenderAll();
  }

  static deleteAnnotationById(annotationId: string) {
    var anno = Selector.getAnnotationById(annotationId);
    if (anno) this.deleteAnnotation(anno, true);
  }

  static deleteByTakeoffId(takeoffId: string) {
    var takeoff = Selector.getObjectsByTakeoffId(takeoffId);
    if (takeoff.length > 0) this.deleteAnnotation(takeoff[0], true);
  }

  static cancelRun(isExternal: boolean) {
    CallbackHandler.invoke({ name: Constants.CALLBACK.closeContextMenuCallBack, type: "notify", data: {} });
    ActiveCanvas.canvas.fire(Constants.EVENTS.cancelRun, isExternal);
  }

  static setUoMList(uomList: any) {
    ActiveCanvas.uomList = uomList;
  }

  static calibrateScaleMode(knownLength: any) {
    ActiveCanvas.knownLength = knownLength;
    ActiveCanvas.calibratingScale = true;
  }

  static setCalibrateKnownLength(knownLength: any) {
    ActiveCanvas.knownLength = knownLength;
    ActiveCanvas.canvas.fire(Constants.EVENTS.calculateCalibration);
  }

  static cleanupCalibration() {
    ActiveCanvas.canvas.fire(Constants.EVENTS.cleanupCalibration);
  }

  static setDrawingScale(scale: any) {
    if (scale) {
      Config.SCALEMULTIPLIER = Calculate.scaleMultiplier(scale);
      Config.DRAWINGSCALE = scale;
    }
  }

  static setDrawingRotation(rotation: number) {
    let backgroundAsAny = ActiveCanvas.canvas.backgroundImage as any;
    if (rotation && backgroundAsAny) {
      backgroundAsAny.setAngle(rotation);
    }
  }

  static setGroupMode(groupMode: boolean) {
    ActiveCanvas.groupMode = groupMode;
  }

  static selectObjectsByGroupId(groupId: string, isExternal: boolean) {
    ActiveCanvas.canvas.discardActiveObject();
    var group = Utilities.selectObjectsByGroup(groupId);

    ActiveCanvas.canvas.requestRenderAll();
    CallbackHandler.invoke({
      name: Constants.CALLBACK.objectsSelectedCallBack,
      type: "notify",
      data: { group: group, isExternal: isExternal }
    });
  }

  static selectObjectsByTakeoffId(takeoffId: string, isExternal: boolean) {
    ActiveCanvas.canvas.discardActiveObject();
    var group = Utilities.selectObjectsByTakeoff(takeoffId);

    ActiveCanvas.canvas.requestRenderAll();
    CallbackHandler.invoke({
      name: Constants.CALLBACK.objectsSelectedCallBack,
      type: "notify",
      data: { group: group, isExternal: isExternal }
    });
  }

  static selectAllObjectsByTakeoffId(takeoffIds: any[], isExternal: boolean) {
    ActiveCanvas.canvas.discardActiveObject();
    var allTakeoff: any[] = [];
    for (var i = 0; i < takeoffIds.length; i++) {
      var group = Utilities.selectObjectsByTakeoff(takeoffIds[i]);

      allTakeoff = allTakeoff.concat(group);
    }
    ActiveCanvas.canvas.requestRenderAll();
    CallbackHandler.invoke({
      name: Constants.CALLBACK.objectsSelectedCallBack,
      type: "notify",
      data: { group: allTakeoff, isExternal: isExternal }
    });
  }

  static getObjectsByTakeoffId(takeoffId: string) {
    return Selector.getObjectsByTakeoffId(takeoffId);
  }

  static getAllCountedTakeoffByGroupType(type: any) {
    return Selector.getAllCountedTakeoffByGroupTypes(type);
  }

  static setBackgroundImage(imageUrl: string, rotation: number) {
    var center = ActiveCanvas.canvas.getCenter();

    ActiveCanvas.canvas.setBackgroundImage(imageUrl, this.setInitialDimensions.bind(ActiveCanvas.viewport), {
      top: center.top,
      left: center.left,
      stroke: "red",
      originX: "center",
      originY: "center",
      angle: rotation
    });
    ActiveCanvas.canvas.calcOffset();
  }

  static drawTestShape(testShapes: any) {
    ActiveCanvas.canvas.loadFromJSON(testShapes, ActiveCanvas.canvas.renderAll.bind(ActiveCanvas.canvas));
    CallbackHandler.invoke({
      name: "annotationsLoadedCallback",
      type: "notify",
      data: { notifyConnectedClient: false }
    });
  }

  static drawPaths(paths: any) {
    for (var obj in paths) {
      if (paths.hasOwnProperty(obj)) {
        var newPath = new fabric.Path(paths[obj].Data, {
          fill: "red",
          stroke: "red",
          strokeWidth: 5
          //  transformMatrix: paths[obj].Transform no longer exists on type options
        });

        ActiveCanvas.canvas.add(newPath);
      }
    }
    ActiveCanvas.canvas.requestRenderAll();
  }

  static drawSearchResults(results: any, shape: any, options: any, searchId: string) {
    options.searchId = searchId;
    options.groupId = Utilities.generateGuid();
    options.groupType = "searchResults";
    options.baseFill = options.fill;
    options.baseStroke = options.stroke;
    options.baseVertexStroke = options.stroke;
    options.vertexStroke = options.stroke;
    options.ordinal = 0;
    options.version = ActiveCanvas.annotationVersion;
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

          var coord = Calculate.originOffsetFlipY(x, y);
          options.left = coord.x;
          options.top = coord.y;
          options.width = 15;
          options.height = 15;
          options.radius = 3;
          options.ordinal += 1;
          // build a new shape and add to canvas for each object in results
          var newShape = getShape(shape, options);
          Utilities.setObjectSpecialStyle(newShape);
          ActiveCanvas.canvas.add(newShape);
          resultsToSave.push(newShape);
        }
      }
    }

    ActiveCanvas.canvas.requestRenderAll();

    if (resultsToSave.length > 0) DataSerializer.saveObjects(resultsToSave, { isNew: true, unCount: false, notify: true, context: null });

    resultsToSave.length = 0;

    function getShape(shape: any, options: any) {
      switch (shape.name) {
        case "circle":
        case "Circle":
          return ObjectFactory.buildCircle(options, options.left, options.top);
        case "rectangle":
        case "Rectangle":
          return ObjectFactory.buildRectangle(options, options.top, options.left, options.width, options.height);
        default:
          return ObjectFactory.buildCircle(options, options.left, options.top);
      }
    }
  }

  static drawReviewResults(results: any, shape: any, options: any, searchId: string) {
    ActiveRun.reviewOnDrawingInProgress = true;
    options.searchId = searchId;
    options.groupId = searchId; //for use downstream
    options.groupType = "searchResults";
    options.baseStroke = null;
    options.baseVertexStroke = null;
    options.stroke = "rgba(0,0,0,0.4)";
    options.vertexStroke = "rgba(0,0,0,0.4)";
    options.ordinal = 0;
    options.version = ActiveCanvas.annotationVersion;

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

        var coord = Calculate.originOffsetFlipY(x, y);
        options.left = coord.x;
        options.top = coord.y;
        options.width = results[obj].width;
        options.height = results[obj].height;
        options.radius = options.height > options.width ? options.height : options.width;
        options.ordinal += 1;
        // build a new shape and add to canvas for each object in results
        var newShape = ObjectFactory.buildCircleForReview(options, options.left, options.top, options.radius) as any;
        newShape.reviewCircle = true;
        Utilities.setObjectSpecialStyle(newShape);
        Utilities.setObjectSelectionBehavior(newShape);
        ActiveCanvas.canvas.add(newShape);
        newShape.className = results[obj].className;
        reviewAnnotations.push(newShape);
      }
    }
    this.changeReviewAnnotationZOrder(reviewAnnotations);
    ActiveCanvas.canvas.requestRenderAll();

    CallbackHandler.invoke({ name: Constants.CALLBACK.reviewAnnotationsDrawnCallback, type: "notify", data: { reviewAnnotations: reviewAnnotations } });
  }

  static getObjectsByGroupId(groupId: any) {
    return Selector.getObjectGroup(groupId);
  }

  static svgExport() {
    const objects = ActiveCanvas.canvas.getObjects();
    Utilities.cloneObjects(objects).then(clones => {
      if (!Array.isArray(clones) || clones.length < 1) {
        return;
      }

      const group = new fabric.Group(clones);
      const svg = group.toSVG();

      CallbackHandler.invoke({
        name: Constants.CALLBACK.svgExportedCallback,
        type: 'notify',
        data: { svg },
      });
    });
  }
}