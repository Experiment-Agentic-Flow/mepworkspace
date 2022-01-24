import { Injectable } from '@angular/core';
import { CanvasCommand, COMMAND } from '@hcworkspace/data-models/estimate-models';
import { CalibrationKnownLength, DrawingCompareConfig, ImageConfig, ImageNames, ImageOptions, SCALE_TO_BE_CALIBRATED_ID, TransformValues } from '@hcworkspace/shared/annotations/model';
import { AnnotationsConstants, ObjectUtils } from '@hcworkspace/shared/annotations/util';
import { Count, ResultsToDraw, SecondarySearchArea } from '@hcworkspace/shared/autocount/model';
import { fabric } from 'fabric';
import { AnnotationCanvas, Canvas } from 'fabric/fabric-impl';
import _ from 'lodash';
import ActiveCanvas from './+state/active-canvas';
import { ActiveKeys } from './+state/active-keys';
import ActiveMode, { CanvasMode } from './+state/active-mode';
import ActiveRun from './+state/active-run';
import ActiveTool, { CanvasTool } from './+state/active-tool';
import ActiveUser from './+state/active-user';
import { ActiveCanvasService } from './+state/active.canvas.service';
import Config from './config/config';
import Constants, { MODES, REVIEW_COLOR } from './config/constants';
import { AnnotationDeleteProcessor } from './core/annotation-delete.processor';
import Calculate from './core/calculate';
import CallbackHandler, { SaveWorkspaceCallbackData } from './core/callback-handler';
import Connection, { ObjectConnection } from './core/connection';
import DataSerializer from './core/data-serializer';
import Decoration from './core/decoration';
import Filter from './core/filter';
import { ObjectFactory } from './core/object-factory';
import Selector from './core/selector';
import Utilities from './core/utilities';
import { PolarUtils } from './core/utilities.polar';
import WorkspaceUtil from './core/utilities.workspace';
import CursorEventsHandler from './events/cursor-events.handler';
import { CursorEventsProcessor } from './events/cursor-events.processor';
import { KeyboardEventsHandler } from './events/keyboard-events.handler';
import ObjectEventsHandler from './events/object-events.handler';
import PanZoomEventsHandler from './events/pan-zoom-events.handler';
import { PositionSettings } from './extensions/fabric.extensions.annotation-canvas';
import { FabricExtensionsService } from './extensions/fabric.extensions.service';
import CrosshairMode from './modes/crosshair';
import ArrowLineTool from './tools/arrow-line';
import CalibrateScaleTool from './tools/calibrate-scale';
import CircleTool from './tools/circle';
import ConnectedLineTool from './tools/connected-line';
import DimensionLineTool from './tools/dimension-line';
import HighlighterTool from './tools/highlighter';
import HighlighterLineTool from './tools/highlighter-line';
import LinkedViewTool from './tools/linked-view';
import PaintBrushTool from './tools/paint-brush';
import PatternSearchTool from './tools/pattern-search';
import PointGroupTool from './tools/point-group';
import PolygonTool from './tools/polygon';
import { PolygonWorkspaceTool } from './tools/polygon-workspace';
import RectangleTool from './tools/rectangle';
import RectangleWorkspaceTool from './tools/rectangle-workspace';
import SearchResultsTool from './tools/search-result';
import StickyNoteTool from './tools/sticky-note';
import { AnnotationToolsHandler } from './tools/tools.handler';
import { AnnotationMergeProcessor } from './core/annotation-merge.processor';
import { AnnotationObjectInfo } from '@hcworkspace/shared/annotations/util';
import { Subject } from 'rxjs';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({
  providedIn: 'root',
})
export class CanvasManager {
  private loadedDrawingUrl: Subject<string> = new Subject<string>();
  loadedDrawingUrl$ = this.loadedDrawingUrl.asObservable();

  private potentialCountGroupTypes = [
    AnnotationsConstants.GROUP_TYPE.pointGroup,
    AnnotationsConstants.GROUP_TYPE.searchResults,
  ];

  constructor(
    private activeCanvasService: ActiveCanvasService,
    private annotationDeleteProcessor: AnnotationDeleteProcessor,
    private annotationMergeProcessor: AnnotationMergeProcessor,
    private annotationObjectInfo: AnnotationObjectInfo,
    private connection: Connection,
    private cursorEventsHandler: CursorEventsHandler,
    private cursorEventsProcessor: CursorEventsProcessor,
    private dataSerializer: DataSerializer,
    private decoration: Decoration,
    fabricExtensionsService: FabricExtensionsService,
    private keyboardEventsHandler: KeyboardEventsHandler,
    private objectEventsHandler: ObjectEventsHandler,
    private panZoomEventsHandler: PanZoomEventsHandler,
    private utilities: Utilities,
    private workspaceUtil: WorkspaceUtil,
    private toastService: ToastService,
    private translocoService: TranslocoService
  ) {
    fabricExtensionsService.initialize();

    ActiveTool.setToolCallback = (tool: CanvasTool) => activeCanvasService.setActiveTool(tool.name);
  }

  bindConnectedObjects(objs: any[] = null) {
    const objects = objs ? objs : ActiveCanvas.canvas.getObjects();
    this.connection.bindConnectedObjects(objects);
  }

  bindObjectDecorations(objectsToBind: Array<any> = null) {
    const _this = this;

    var objects = objectsToBind || (ActiveCanvas.canvas.getObjects() as any);
    objects = _.sortBy(objects, ['groupId', 'ordinal']);
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (objects[obj].type !== 'line' && objects[obj].decorations && objects[obj].decorations.length > 0)
          objects[obj].removeDecorations();
      }
    }

    objects = objectsToBind || ActiveCanvas.canvas.getObjects();

    objects = _.sortBy(objects, ['groupId', 'ordinal']);
    var currentElevation = 0;
    var currentGroupId = '';
    var elevationChanged = false;
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (currentGroupId !== objects[obj].groupId) {
          currentGroupId = objects[obj].groupId;
          currentElevation = 0;
        }

        if (
          objects[obj].elevation !== null &&
          objects[obj].elevation !== undefined &&
          objects[obj].type === 'circle' &&
          !objects[obj].hidden
        ) {
          bindElevationIndicator(objects, obj); //bind elevation indicator, x goes on point prior to change, number label goes on change point
        }

        bindDecoration(objects[obj]);

        if (objects[obj].type === 'line') {
          objects[obj].sendToBack();
        }
      }
    }

    function bindElevationIndicator(objects: any, obj: any) {
      if (objects[obj].elevation !== currentElevation) {
        elevationChanged = true;
      } else {
        elevationChanged = false;
      }
      const previousElevation = currentElevation;
      currentElevation = objects[obj].elevation;

      if (elevationChanged) {
        var crossPoint: any = {};
        var bindInfo = {
          left: 0,
          top: 0,
          radius: 0,
          solidStroke: true,
          bindObj: {} as any,
        };
        elevationChanged = false;

        bindInfo.left = objects[obj].left;
        bindInfo.top = objects[obj].top;
        bindInfo.radius = objects[obj].radius;
        bindInfo.bindObj = objects[obj];

        if (objects[obj].ordinal !== 1) {
          const indicatorStyle =
            previousElevation < currentElevation ? Config.ELEVATION_INDICATOR.above : Config.ELEVATION_INDICATOR.below;
          crossPoint = Decoration.drawCrossPoint(bindInfo.left, bindInfo.top, bindInfo.radius, indicatorStyle);
          _this.decoration.attach(bindInfo.bindObj, crossPoint.line1, true);
          _this.decoration.attach(bindInfo.bindObj, crossPoint.line2, true);
        }

        var elevationText = Decoration.drawElevationText(
          objects[obj].elevation,
          Config.DRAWINGSCALE.drawingUoM.abbreviation,
          null
        );
        _this.decoration.attach(bindInfo.bindObj, elevationText, true);

        if (bindInfo.bindObj.decorations) {
          bindInfo.bindObj.updateDecorations(false);
          bindInfo.bindObj.showDecorations(true, false);
        }
      }
    }

    function bindDecoration(object: any) {
      if (object.type === 'circle' && object.adder && object.adder > 0) {
        var adderText = Decoration.drawAdderText(object.adder + Config.DRAWINGSCALE.drawingUoM.abbreviation, null);
        _this.decoration.attach(object, adderText, true);
        object.updateDecorations(false);
        object.showDecorations(true);
      }

      if (object.type === 'circle' && object.pointText && Config.showPointText) {
        const pointText = Decoration.drawText(object.pointText, <any>{
          position: (object.adder && object.adder > 0) || object.elevation ? 'bottom-right' : 'top-right',
        });
        _this.decoration.attach(object, pointText, true);
        object.updateDecorations(false);
        object.showDecorations(true);
      }

      if (object.type === 'line' && object.groupType === 'dimensionLine') {
        var lengthText = Decoration.drawLengthText(object.length + Config.DRAWINGSCALE.drawingUoM.abbreviation, null);
        _this.decoration.attach(object, lengthText, true);
        object.updateDecorations(false);
        object.showDecorations(true);
      }

      if (object.type === 'circle' && object.multiDrawingLink && object.multiDrawingLink.linkRevisionId !== 'PENDING') {
        var character = object.ordinal === 1 ? '3' : '4';
        var position = object.ordinal === 1 ? 'left' : 'right';
        var linkText = Decoration.drawLink(character, {
          position: position,
        });
        _this.decoration.attach(object, linkText, true);
        object.updateDecorations(false);
        object.showDecorations(false);
      }
    }
  }

  updateAnnotationVersion() {
    const _this = this;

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

    if (objectsToUpdate.length > 0)
      this.dataSerializer.saveObjects(objectsToUpdate, { isNew: false, unCount: false, notify: false });

    function updateToCurrentVersion(object: any) {
      //Null to V1 change: counted property on any takeoffable object is counted by default (ignoring items that have been linked to estimating client)
      if (!object.takeoffId && !object.counted) {
        object.counted = true;
        _this.utilities.setObjectSpecialStyle(object); // required to normalize all the active styles
      }
      //TODO add logic to update line1id/line2id to follow new connection model

      object.version = ActiveCanvas.annotationVersion;
      return object;
    }
  }

  init(options: any) {
    for (var i = 0; i < 256; i++) ActiveKeys.keys.pressedKeys[i] = 0;

    if (options.canvasId === null) {
      console.log('error no canvas id provided');
      return;
    }

    ActiveCanvas.backgroundCanvas = new fabric.AnnotationCanvas('backgroundCanvas');

    const canvasOptions: fabric.ICanvasOptions = {
      renderOnAddRemove: false,
      enableRetinaScaling: false,
      skipOffscreen: true,
      centeredRotation: true,
      fireRightClick: true,
      fireMiddleClick: true,
      selection: true,
      selectionKey: 'ctrlKey',
    };
    ActiveCanvas.canvas = new fabric.AnnotationCanvas(options.canvasId, canvasOptions);

    const foregroundCanvasOptions = Object.assign({}, canvasOptions, {
      skipTargetFind: true,
      selection: false,
    });
    ActiveCanvas.foregroundCanvas = new fabric.AnnotationCanvas('foregroundCanvas', foregroundCanvasOptions);

    //moving all these to config
    ActiveCanvas.drawingId = options.drawingId;
    ActiveCanvas.drawingName = options.drawingName;
    ActiveCanvas.jobId = options.jobId;
    ActiveCanvas.jobName = options.jobName;
    ActiveCanvas.subJobId = options.subJobId;
    ActiveUser.user.id = options.activeUser;
    ActiveCanvas.activeLayer = options.activeLayer;
    ActiveCanvas.activeIndustry = options.activeIndustry;
    Config.keybindings = options.keybindings;
    Config.snapAngles = options.snapAngles;
    ActiveCanvas.adderValue = options.adderValue;
    Config.showAdderAndElevation = options.showAdderAndElevation !== false;
    PolarUtils.polarCountEnabled = Boolean(options.polarCountEnabled);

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

    ActiveCanvas.canvas.stateful = false;

    //events
    this.objectEventsHandler.bindObjectEvents();
    this.keyboardEventsHandler.bindDocumentEvents();
    this.cursorEventsHandler.bindCursorEvents();
    this.panZoomEventsHandler.bindPanZoomEvents();

    //tools
    PolygonTool.bindTool(this.dataSerializer, this.utilities, this.workspaceUtil);
    CalibrateScaleTool.bindToolCalibrateScale(this.connection);
    ArrowLineTool.bindToolArrowLine(this.connection, this.dataSerializer);
    RectangleTool.bindToolRectangle(this.utilities, this.workspaceUtil);
    CircleTool.bindToolCircle(this.utilities, this.workspaceUtil);
    StickyNoteTool.bindToolStickyNote();
    SearchResultsTool.bindToolSearchResult(this.dataSerializer, this.utilities);
    LinkedViewTool.bindToolLinkedView(this.dataSerializer, this.utilities);
    PaintBrushTool.bindToolBrush(this.dataSerializer);

    const toolsHandler = new AnnotationToolsHandler();
    toolsHandler.bindTools(ActiveCanvas.foregroundCanvas, [
      new DimensionLineTool(this.connection, this.dataSerializer, this.decoration, this.workspaceUtil),
      new HighlighterLineTool(this.connection, this.dataSerializer),
      new RectangleWorkspaceTool(),
      new PointGroupTool(this.dataSerializer, this.utilities, this.decoration),
      new ConnectedLineTool(
        this.connection,
        this.cursorEventsProcessor,
        this.dataSerializer,
        this.decoration,
        this.utilities,
        this.workspaceUtil
      ),
      new PolygonWorkspaceTool(this.utilities, this.workspaceUtil),
      new HighlighterTool(this.dataSerializer),
      new PatternSearchTool(this.utilities, this.toastService, this.translocoService),
    ]);

    //modes
    CrosshairMode.bindCrosshairMode();

    Utilities.resetCursorForActiveMode();
    this.endRun(false);
    this.setPolarMode(false);

    // reset texture size to default value in case was modified during drawing compare, etc
    this.setTextureSize(2048);

    return true;
  }

  setShowSegmentLength(segmentLength: boolean) {
    Config.showSegmentLength = segmentLength !== false;
  }

  teardown() {
    this.cancelRun(false);

    ActiveCanvas.backgroundCanvas?.dispose();
    ActiveCanvas.canvas?.dispose();
    ActiveCanvas.foregroundCanvas?.dispose();

    this.keyboardEventsHandler.unbindDocumentEvents();
  }

  setActiveRevisionId(revisionId: string) {
    ActiveCanvas.drawingId = revisionId;
  }

  setActiveRevisionName(name: string) {
    ActiveCanvas.drawingName = name;
  }

  setDrawingDPI(dpi: number) {
    Config.DRAWING_DPI = dpi;
  }

  setActiveIndustry(industry: string) {
    ActiveCanvas.activeIndustry = industry;
  }

  setNextLinkedView(view: any) {
    ActiveCanvas.nextLinkedView = view;
  }

  setActiveLayer(layer: any) {
    ActiveCanvas.activeLayer = layer.name;
    ActiveCanvas.activeLayerId = layer.id;
  }

  setRunValid(valid: boolean) {
    ActiveRun.valid = valid;
  }

  lockCanvas(state: boolean) {
    ActiveCanvas.canvasLock = state;
  }

  setAdderValue(adderValue: number) {
    ActiveCanvas.adderValue = adderValue;
  }

  setElevation(elevationValue: number) {
    ActiveTool.properties.elevation = elevationValue;
    ActiveCanvas.isElevationMode = true;
    this.sendElevationChange(elevationValue);
  }

  setAdderModeOnCanvas(enabled: boolean) {
    ActiveCanvas.isInAdderMode = enabled;
  }

  toggleAddersAndElevationsMode() {
    CallbackHandler.invoke({
      name: Constants.CALLBACK.addersOrElevationsModeCallback,
      type: 'notify',
    });
  }

  activateMergeMode(contextInfo) {
    // Show the merge toast message, etc
    CallbackHandler.invoke({
      name: Constants.CALLBACK.activateMergeModeCallback,
      type: 'notify',
    });

    this.annotationMergeProcessor.startMerge(contextInfo.selectedObject);
  }

  cancelMerge() {
    this.annotationMergeProcessor.endMerge();
  }

  extractBackground() {
    let canvasData = ActiveCanvas.canvas.toSVG({
      viewBox: {
        x: 0,
        y: 0,
        width: ActiveCanvas.canvas.width as number,
        height: ActiveCanvas.canvas.height as number,
      },
    });

    CallbackHandler.invoke({
      name: Constants.CALLBACK.annotationsExtracted,
      type: 'notify',
      data: { canvasData: canvasData },
    });

    ActiveCanvas.canvas.clear();
  }

  setViewport(viewport: { width: number; height: number }) {
    this.forEachCanvas((canvas) => {
      canvas.setDimensions({ width: viewport.width, height: viewport.height });
    });
  }

  fitToViewport() {
    const backgroundImage = ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image;
    this.fitImageToViewport(backgroundImage);
  }

  fitImageToViewport(image, centerDrawing = true, absoluteOffsetX = 0) {
    if (!image) {
      return;
    }

    const viewport = {
      width: ActiveCanvas.backgroundCanvas.getWidth(),
      height: ActiveCanvas.backgroundCanvas.getHeight(),
    };

    // important: each time we setViewport ensure we start out with zoom (re)set to 1
    // otherwise the ActiveCanvas.canvas.calcViewportBoundaries() will use the zoom value that was previously set
    ActiveCanvas.setZoom(1);

    const imgRotation = image.angle;
    const imgAbsRotation = Math.abs(imgRotation);

    // use derived values for img width and height in case image has rotation value
    let derivedImgWidth = image.width;
    let derivedImgHeight = image.height;
    // looking for values like 90, 270, 450, 630, etc
    if (imgAbsRotation % 360 !== 0 && imgAbsRotation % 180 !== 0 && imgAbsRotation % 90 === 0) {
      // transpose width and height
      derivedImgWidth = image.height;
      derivedImgHeight = image.width;
    }
    const zoom = this.determineZoom(derivedImgHeight, derivedImgWidth, viewport, 1);

    if (centerDrawing) {
      // get coordinates of top-left corner of background image (drawing) on the canvas then pan the viewport to there
      // https://stackoverflow.com/questions/32207966/how-to-zoom-in-and-center-on-an-object-with-fabricjs

      // passing true argument returns absolute coordinates (aCoords)
      const imgCoordinates = image.calcCoords(true);

      // top-left of the drawing is actually found in different location names depending on rotation
      const imgTopLeftPosition = this.determineTopLeft(imgCoordinates, imgRotation, imgAbsRotation);

      const zoomedViewPortWidth = viewport.width / zoom;
      const zoomedTakeoffListWidth = absoluteOffsetX / zoom; // the list of items that have been taken-off on left side in old graphical takeoff
      const offsetX = (zoomedViewPortWidth - zoomedTakeoffListWidth - derivedImgWidth) / 2 + zoomedTakeoffListWidth;
      let panToLocationX = imgTopLeftPosition.x - offsetX;
      let panToLocationY = imgTopLeftPosition.y;

      const panToLocation = new fabric.Point(panToLocationX, panToLocationY);

      // move the viewport so that top-left of viewport matches the given canvas coordinates
      ActiveCanvas.absolutePan(panToLocation);
    }

    ActiveCanvas.setZoom(zoom);
  }

  forEachCanvas(func: (canvas: AnnotationCanvas) => void) {
    func(ActiveCanvas.backgroundCanvas);
    func(ActiveCanvas.canvas);
    func(ActiveCanvas.foregroundCanvas);
  }

  private determineZoom(derivedImgHeight: number, derivedImgWidth: number, viewport: any, zoom: number) {
    const isPortraitOrientation = derivedImgHeight > derivedImgWidth;
    if (isPortraitOrientation) {
      // portrait image, using height comparison should result in safe reduction/enlargement to display on monitor
      zoom = viewport.height / derivedImgHeight;
    } else {
      // landscape image, compare width first
      zoom = viewport.width / derivedImgWidth;
      let newHeight = derivedImgHeight * zoom;
      if (newHeight > viewport.height) {
        zoom = viewport.height / derivedImgHeight;
      }
    }
    return zoom;
  }

  private determineTopLeft(imgCoordinates: any, imgRotation: number, imgAbsRotation: number) {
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
    let negatedValues = rotatedValues.map((val) => -val);
    if (negatedValues.includes(imgRotation)) {
      return { x: imgCoordinates.tr.x, y: imgCoordinates.tr.y };
    }
    // default
    return { x: imgCoordinates.tl.x, y: imgCoordinates.tl.y };
  }

  loadDrawing(drawing: any) {
    if (drawing) {
      if (!drawing.rotation) drawing.rotation = 0;
      this.setBackgroundImage(drawing.imagePath, drawing.rotation);
      this.setActiveRevisionId(drawing.id);
      this.setActiveRevisionName(drawing.name);
      this.setDrawingScale(drawing.scale);
    }
  }

  async loadDrawingsForCompare(drawings: DrawingCompareConfig, transformValues: TransformValues) {
    const center = ActiveCanvas.backgroundCanvas.getCenter();

    const baseOptions = {
      top: center.top,
      left: center.left,
      originX: 'center',
      originY: 'center',
    }

    const originalImageConfig : ImageConfig = {
      url: drawings.originalDrawing.imagePath,
      color: '#A10000',
      options: {
        ...baseOptions,
        opacity: 1,
        name: ImageNames.original
      }
    }

    const revisedImageConfig : ImageConfig = {
      url: drawings.revisedDrawing.imagePath,
      color: '#012394',
      transformValues: transformValues,
      options: {
        ...baseOptions,
        opacity: .65,
        name: ImageNames.revised
      }
    }

    const originalImage = await this.loadImageForCompare(originalImageConfig);
    const revisedImage = await this.loadImageForCompare(revisedImageConfig);

    // Ensure we set the viewport dimensions before fit to viewport
    CallbackHandler.invokeNotify(Constants.CALLBACK.drawingLoadedCallback);
    this.fitImageToViewport(originalImage);

    // By default, fabric filters only process images up to 2048px (and will crop larger images)
    // Set textureSize to override: http://fabricjs.com/fabric-filters (see 'Common errors and problems')

    // Tech debt spike to look into safer/better ways of setting fabric.textureSize
    // https://jira.trimble.tools/browse/HON-14161
    const dimensionToUse = originalImage.width > originalImage.height ? originalImage.width : originalImage.height;
    if (dimensionToUse > fabric.textureSize) {
      this.setTextureSize(dimensionToUse);
    }

    this.addImageToCanvasForCompare(originalImage, originalImageConfig.color);
    this.addImageToCanvasForCompare(revisedImage, revisedImageConfig.color);
  }

  loadImageForCompare(imageConfig: ImageConfig): Promise<fabric.Image> {
    const image = new fabric.Image();

    // Apply transform values to revised image. Do this before setting image options because:
    // The transformation from eCog leaves us with incorrect offset (values in top and left)
    // In setOptions() we set the "normal" values for left and top which corrects for this
    if (imageConfig.options.name === ImageNames.revised) {
      const {a,b,c,d,tx,ty} = imageConfig.transformValues;
      (fabric.util as any).applyTransformToObject(image, [a,b,c,d,tx,ty]);
    }
    image.setOptions(imageConfig.options);

    const result = new Promise<fabric.Image>((resolve) => {
      image.setSrc(
        imageConfig.url, 
        () => resolve(image),
        { crossOrigin: 'anonymous' }
      );
    });

    // Lock image in place
    ['lockRotation', 'lockScalingX', 'lockScalingY', 'lockMovementX', 'lockMovementY'].forEach(attr => {
      image[attr] = true;
    });
    image.hasControls = false;
    image.selectable = false;

    return result;
  }

  addImageToCanvasForCompare(image: fabric.Image, color: string) {
    const f = fabric.Image.filters;
    const blend = new f.BlendColor({
      color: color,
      mode: 'screen',
      alpha: 1,
    });
    image.filters.push(blend);
    image.applyFilters();
    ActiveCanvas.backgroundCanvas.add(image);
  }

  setTextureSize(size: number) {
    fabric.textureSize = size;
  }

  loadAnnotations(annotations: any, drawing: any, defaultSelectedId: any) {
    if (annotations) {
      ActiveCanvas.processEvent.select = false;
      ActiveCanvas.canvas.loadFromJSON(annotations, () => {}, undefined);
      this.updateAnnotationVersion();
      ActiveCanvas.processEvent.select = true;
      ActiveCanvas.activeSelectionGroupId = '';
      this.bindConnectedObjects();
      this.bindObjectDecorations();
      this.toggleShadows(Config.renderShadows);

      if (defaultSelectedId) {
        var groupId = Selector.getObjectGroupIdById(defaultSelectedId);
        this.selectObjectsByGroupId(groupId, false);
      }

      if (ActiveCanvas.detached) {
        //lock all takeoff if user is running in detached mode (no signaLR)
        this.disableAllTakeoff(false);
        this.disableByGroupType('linkedView', false);
      }
    }

    CallbackHandler.invokeNotify(Constants.CALLBACK.annotationsLoadedCallback);
  }

  //Returns an annotation Id if a merge has just taken place
  getMergedAnnotationId() {
    return this.annotationMergeProcessor.getMergedAnnotationId();
  }

  clearMergedAnnotationId() {
    this.annotationMergeProcessor.clearMergedAnnotationId();
  }

  loadAnnotationsWithoutRefresh(annotations, defaultSelectedId) {
    if (annotations) {
      const oldObjects = ActiveCanvas.canvas.getObjects();
      ActiveCanvas.canvas.remove(...oldObjects);
      const enlivenedObjects = this.enlivenObjects(annotations);
      ActiveCanvas.canvas.add(...enlivenedObjects);

      ActiveCanvas.processEvent.select = false;
      this.updateAnnotationVersion();
      ActiveCanvas.processEvent.select = true;
      ActiveCanvas.activeSelectionGroupId = null;
      this.bindConnectedObjects();
      this.bindObjectDecorations();
      this.toggleShadows(Config.renderShadows);

      if (defaultSelectedId) {
        const groupId = Selector.getObjectGroupIdById(defaultSelectedId);
        this.selectObjectsByGroupId(groupId, false);
      }

      if (ActiveCanvas.detached) {
        //lock all takeoff if user is running in detached mode (no signaLR)
        this.disableAllTakeoff(false);
        this.disableByGroupType('linkedView', false);
      }

      //have to make a callback to update counts because save and delete of hcui linked annotations
      //are not applied from the canvas, and are only reflected on reload. This should happend only for this case.
      //For all other shoud not have differences between old and enlivened objects
      const result = this.getDifferenceBetweenOldAndNewCanvasObjects(oldObjects, enlivenedObjects);

      if (Array.isArray(result) && result.some((annotation) => this.isPotentialCount(annotation))) {
        CallbackHandler.invokeNotify(Constants.CALLBACK.updateCountCallback);
      }
    }
  }

  private getDifferenceBetweenOldAndNewCanvasObjects(
    oldObjects: fabric.Object[],
    newObjects: fabric.Object[]
  ): fabric.Object[] {
    // A comparer annotation by position.
    const isSame = (a, b) => a.left == b.left && a.top == b.top;
    // Get items that only occur in the left array,
    // using the compareFunction to determine equality.
    const onlyInLeft = (left, right, compareFunction) =>
      left.filter((leftValue) => !right.some((rightValue) => compareFunction(leftValue, rightValue)));

    const onlyInOld = onlyInLeft(oldObjects, newObjects, isSame);
    const onlyInNew = onlyInLeft(newObjects, oldObjects, isSame);

    return [...onlyInOld, ...onlyInNew];
  }

  removeAnnotationGroupById(groupId: string) {
    const group = Selector.getObjectGroup(groupId);
    group.forEach((obj, i) => {
      ObjectUtils.destroy(group[i]);
    });
    ActiveCanvas.canvas.requestRenderAll();
  }

  /**
   * Converts json annotation objects into fabric objects
   */
  enlivenObjects(annotations: { objects: any[] }) {
    const enlivenedObjects = [];
    annotations.objects.forEach((obj) => {
      try {
        if (!obj || !obj.type) {
          throw new Error('The type of the object to be enlivened is falsy.');
        }

        const klass = (fabric.util as any).getKlass(obj.type);
        klass.fromObject(obj, function (enlivened, error) {
          if (error) {
            throw error;
          }
          if (!enlivened) {
            throw new Error('Enlivened object is falsy.');
          }

          enlivenedObjects.push(enlivened);
        });
      } catch (err) {
        console.error('Failed to enliven deserialized annotation object.', err);
      }
    });

    return enlivenedObjects;
  }

  rotateDrawing(drawing: any) {
    if (!drawing.rotation) drawing.rotation = 0;
    this.setBackgroundImage(drawing.imagePath, drawing.rotation);
  }

  toggleShadows(state: boolean) {
    Config.renderShadows = state;
    var objects = ActiveCanvas.canvas.getObjects();

    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        this.utilities.setObjectSpecialStyle(objects[obj]);
      }
    }
    ActiveCanvas.canvas.requestRenderAll();
  }

  clearAnnotations() {
    ActiveCanvas.processEvent.select = false;
    ActiveCanvas.canvas.remove(...ActiveCanvas.canvas.getObjects().concat());
    this.forEachCanvas((canvas) => {
      canvas.clear();
      canvas.setDimensions({ width: 300, height: 150 });
    });
    this.resetZoom();
    ActiveCanvas.processEvent.select = true;
    CallbackHandler.invokeNotify(Constants.CALLBACK.unloadAnnotationsCallback);
  }

  changeTool(command: CanvasCommand) {
    const tool = command.tool;
    this.changeMode({ name: MODES.select });

    if (tool.style) {
      this.changeToolProperties(tool.style);
    }

    if (tool.secondarySearchArea) {
      this.drawSecondarySearchArea(tool.secondarySearchArea);
    }

    this.activeCanvasService.setSecondarySearchAreaInProgress(!!tool.secondarySearchArea);

    if (ActiveRun.inProgress && ActiveTool.tool && ActiveTool.tool.name !== tool.name) {
      this.cancelRun(true);
    }

    if (command.state) {
      this.cancelRun(false);
      ActiveTool.setDefaultTool();

      CallbackHandler.invokeToggleForegroundCanvasCallback(false);
    } else {
      ActiveTool.setTool({ ...tool });

      const shouldEnableForegroundCanvas = command.command === COMMAND.drawAnnotation;

      CallbackHandler.invokeToggleForegroundCanvasCallback(shouldEnableForegroundCanvas);
    }

    if (
      ActiveTool.tool.name === AnnotationsConstants.GROUP_TYPE.connectedLine ||
      ActiveTool.tool.name === AnnotationsConstants.GROUP_TYPE.pointGroup ||
      ActiveTool.tool.name === AnnotationsConstants.GROUP_TYPE.linkedView
    ) {
      ActiveRun.inProgress = true;
    }
    if (ActiveTool.tool.name !== '') {
      ActiveCanvas.canvas.isDrawingMode = false;
      ActiveRun.inProgress = true;
      this.disableAll();
    } else {
      ActiveRun.inProgress = false;
      this.enableAll();
    }

    Utilities.resetCursorForActiveMode();

    if (ActiveRun.inProgress) {
      ActiveCanvas.canvas.fire(Constants.EVENTS.startRun, { tool: tool });
    }

    ActiveCanvas.foregroundCanvas.clear();
    this.activeCanvasService.setActiveTool(ActiveTool.tool.name);
  }

  private drawSecondarySearchArea(secondarySearchArea: SecondarySearchArea) {
    const options = {
      groupId: secondarySearchArea.searchId,
      groupType: AnnotationsConstants.GROUP_TYPE.secondarySearchAreaRectangle,
      stroke: '#ffa500',
      vertexStroke: '#ffa500',
    };

    const coords = this.calculateTopLeftForMatch(secondarySearchArea.centerX, secondarySearchArea.centerY);

    const rectangle = ObjectFactory.buildRectangle(
      options,
      coords.y,
      coords.x,
      secondarySearchArea.width / (Config.RASTER_IMAGE_DPI / Config.DRAWING_DPI),
      secondarySearchArea.height / (Config.RASTER_IMAGE_DPI / Config.DRAWING_DPI)
    );

    this.utilities.setObjectSpecialStyle(rectangle);
    rectangle.setCoords();

    ActiveCanvas.canvas.add(rectangle);
    ActiveCanvas.canvas.requestRenderAll();

    const viewport = {
      width: ActiveCanvas.backgroundCanvas.getWidth(),
      height: ActiveCanvas.backgroundCanvas.getHeight(),
    };

    let scale = viewport.height / (rectangle.height + rectangle.strokeWidth * 2);
    if (scale > 5) scale = 5;
    if (scale < 0.1) scale = 0.1;

    const centerMatchX = ((rectangle.aCoords.tl.x + rectangle.aCoords.br.x) * scale) / 2 - viewport.width / 2;
    const centerMatchY = ((rectangle.aCoords.tl.y + rectangle.aCoords.br.y) * scale) / 2 - viewport.height / 2;

    const positionSettings: PositionSettings = { x: -centerMatchX, y: -centerMatchY, scale };

    ActiveCanvas.setPosition(positionSettings);
  }

  changeMode(mode: CanvasMode) {
    ActiveCanvas.canvas.fire(Constants.EVENTS.toggleCrosshair);

    ActiveCanvas.canvas.fire('pan:cancelled');

    if (ActiveMode.mode.name === mode.name) {
      ActiveMode.mode.name = MODES.select;
    } else {
      ActiveMode.mode.name = mode.name;
    }

    if (ActiveMode.mode.name === MODES.reviewOnDrawing) {
      this.filterSearchResults();
    } else {
      this.showAnnotations();
    }

    if (ActiveMode.mode.name === MODES.pan) {
      this.disableAll();
    } else {
      this.enableAll();
    }

    Utilities.resetCursorForActiveMode();

    this.activeCanvasService.setAnnotationMode(ActiveMode.mode.name);

    ActiveCanvas.canvas.selection = ActiveMode.mode.name === MODES.select;
  }

  changeToolProperties(properties: any) {
    ActiveTool.changeProperties(properties);
  }

  updateAnnotationReviewStyle(annotation: any) {
    this.utilities.setObjectSpecialStyle(annotation);
    ActiveCanvas.canvas.requestRenderAll();
  }

  updateAnnotationReview(object: any, properties: any) {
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
        type: 'circleReview',
      });

      this.utilities.setObjectSpecialStyle(object);
      ActiveCanvas.canvas.requestRenderAll();
    }
  }

  updateAnnotationTakeoffId(object: any, takeoffId: string) {
    var objectsToSave = [];
    if ((object.groupId !== '' || object.groupId !== undefined) && ActiveCanvas.groupMode === true) {
      var objects = ActiveCanvas.canvas.getObjects() as any;

      for (var obj in objects) {
        if (objects.hasOwnProperty(obj)) {
          if (objects[obj].groupId === object.groupId) {
            objects[obj].set({
              takeoffId: takeoffId,
            });

            this.utilities.setObjectSpecialStyle(objects[obj]);

            objectsToSave.push(objects[obj]);
          }
        }
      }
    } else {
      object.set({
        takeoffId: takeoffId,
      });

      this.utilities.setObjectSpecialStyle(object);

      objectsToSave.push(object);
    }
    ActiveCanvas.canvas.requestRenderAll();
    this.dataSerializer.saveObjects(objectsToSave, { isNew: false, unCount: false, notify: true });
    this.bindObjectDecorations();
    objectsToSave.length = 0;
  }

  clearAnnotationTakeoffId(takeoffId: string, groupId: string) {
    var objects = Selector.getObjectsByTakeoffId(takeoffId);

    var objectsToSave = [];

    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (groupId === undefined || groupId.toLowerCase() === objects[obj].groupId.toLowerCase() || groupId === '') {
          objects[obj].set({
            takeoffId: '',
            locked: false,
          });

          this.utilities.setObjectSpecialStyle(objects[obj]);

          objectsToSave.push(objects[obj]);
        }
      }
    }

    ActiveCanvas.canvas.requestRenderAll();
    this.dataSerializer.saveObjects(objectsToSave, { isNew: false, unCount: false, notify: true });
    this.bindObjectDecorations();
    objectsToSave.length = 0;
  }

  updateAnnotationCountedByGroupId(groupId: string, isCounted: boolean) {
    var objectsToSave = [];

    var objects = ActiveCanvas.canvas.getObjects() as any;

    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (objects[obj].groupId.toLowerCase() === groupId.toLowerCase()) {
          objects[obj].set({
            counted: isCounted,
          });

          this.utilities.setObjectSpecialStyle(objects[obj]);

          objectsToSave.push(objects[obj]);
        }
      }
    }

    ActiveCanvas.canvas.requestRenderAll();
    this.dataSerializer.saveObjects(objectsToSave, { isNew: false, unCount: false, notify: true });
    this.bindObjectDecorations();
    objectsToSave.length = 0;
  }

  updateObjectStyle(properties: any) {
    var objectGroup;
    var objectsToSave = [];
    if (properties.groupId) {
      objectGroup = Selector.getObjectGroup(properties.groupId);
    }
    for (var obj in objectGroup) {
      if (objectGroup.hasOwnProperty(obj)) {
        objectGroup[obj as any].set({
          baseStroke: objectGroup[obj].groupType === 'stickyNote' ? objectGroup[obj].baseStroke : properties.baseStroke,
          baseVertexStroke: properties.baseVertexStroke,
          baseFill: properties.baseFill,
          strokeDashArray: properties.baseStrokeDashArray,
          baseStrokeDashArray: properties.baseStrokeDashArray,
          strokeWidth:
            objectGroup[obj].groupType === 'stickyNote' ? objectGroup[obj].strokeWidth : properties.strokeWidth,
          styleId: properties.styleId,
          pointText: properties.pointText,
          circleStyle: objectGroup[obj].groupType !== 'circle' ? properties.circleStyle : objectGroup[obj].circleStyle,
          radius: objectGroup[obj].groupType !== 'circle' ? properties.radius : objectGroup[obj].radius,
          opacity: properties.opacity,
        });

        this.utilities.setObjectSpecialStyle(objectGroup[obj]);

        objectGroup[obj as any].dirty = true;

        objectsToSave.push(objectGroup[obj as any]);
      }
    }

    ActiveCanvas.canvas.requestRenderAll();
    this.dataSerializer.saveObjects(objectsToSave, { isNew: false, unCount: false, notify: true, context: null });
    this.bindObjectDecorations();
    objectsToSave.length = 0;
  }

  updateObjectText(properties: any) {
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
          text: properties.text,
        });

        this.utilities.setObjectSpecialStyle(objectGroup[obj as any]);

        objectGroup[obj as any].dirty = true;

        objectsToSave.push(objectGroup[obj as any]);
      }
    }

    ActiveCanvas.canvas.requestRenderAll();
    this.dataSerializer.saveObjects(objectsToSave, { isNew: false, unCount: false, notify: true, context: null });
    this.bindObjectDecorations();
    objectsToSave.length = 0;
  }

  updateObjectNoteText(properties: any) {
    let objectGroup;
    const objectsToSave = [];
    if (!properties.groupId) {
      return;
    }
    objectGroup = Selector.getObjectGroup(properties.groupId);
    objectGroup.forEach((obj: any) => {
      if (obj) {
        obj.set({
          text: properties.text,
        });
        this.utilities.setObjectSpecialStyle(obj);
        obj.dirty = true;
        objectsToSave.push(obj);
      }
    });

    ActiveCanvas.canvas.requestRenderAll();
    this.dataSerializer.saveObjects(objectsToSave, { isNew: false, unCount: false, notify: true, context: null });
    this.bindObjectDecorations();
    objectsToSave.length = 0;
  }

  updateObjectAdderElevationValue(properties: any) {
    let objectGroup: any[];
    let objectsToSave = [];

    if (!properties.groupId && !properties.selectedAnnotationId) {
      return;
    }

    objectGroup = Selector.getObjectGroup(properties.groupId);

    objectGroup.forEach((obj: any) => {
      if (properties.selectedAnnotationIds.includes(obj?.id)) {
        obj[properties.adderOrElevation] = properties.adderElevationValue;
        this.utilities.setObjectSpecialStyle(obj);
        obj.dirty = true;
      }
    });
    objectsToSave = objectGroup;

    ActiveCanvas.canvas.requestRenderAll();
    this.saveObjects(objectsToSave, { isNew: false, unCount: false, notify: true, context: null });
    this.bindObjectDecorations();
  }
  updateObjectPointText(properties: any) {
    let objectGroup: any[];
    let objectsToSave = [];

    if (!properties.groupId && !properties.selectedAnnotationIds) {
      return;
    }

    objectGroup = Selector.getObjectGroup(properties.groupId);

    objectGroup.forEach((obj: any) => {
      if (properties.selectedAnnotationIds?.includes(obj?.id)) {
        (obj.pointText = properties.pointText), this.utilities.setObjectSpecialStyle(obj);
        obj.dirty = true;
      }
    });
    objectsToSave = objectGroup;
    ActiveCanvas.canvas.requestRenderAll();
    this.saveObjects(objectsToSave, { isNew: false, unCount: false, notify: true, context: null });
    this.bindObjectDecorations();
  }
  updateObjectTakeoff(properties: any) {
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
        isIsometric: properties.isIsometric,
      });
      this.utilities.setObjectSpecialStyle(object);

      object.dirty = true;
      objectsToSave.push(object);
    }

    ActiveCanvas.canvas.requestRenderAll();
    this.dataSerializer.saveObjects(objectsToSave, { isNew: false, unCount: false, notify: true, context: null });
    this.bindObjectDecorations();
    objectsToSave.length = 0;
  }

  updateObjectCountById(properties: { groupId: string; id: string; counted: boolean }) {
    let objectGroup: any[];
    const objectsToSave = [];
    if (!properties.groupId) {
      return;
    }
    objectGroup = Selector.getObjectGroup(properties.groupId);

    const index = objectGroup.findIndex((x) => x.id === properties.id);
    const type = objectGroup.filter((x) => x.id === properties.id)[0].type;

    objectGroup.forEach((obj: any, i) => {
      if (objectGroup.hasOwnProperty(i)) {
        if (type === AnnotationsConstants.TYPE.line) {
          if (objectGroup[i].type === AnnotationsConstants.TYPE.circle) {
            objectGroup[i].counted = properties.counted;
          }
        } else if (i === index) {
          objectGroup[i].counted = properties.counted;
        }
      }
      this.utilities.setObjectSpecialStyle(objectGroup[i]);

      objectGroup[i].dirty = true;

      objectsToSave.push(objectGroup[i]);
    });

    ActiveCanvas.canvas.requestRenderAll();
    this.dataSerializer.saveObjects(objectsToSave, { isNew: false, unCount: false, notify: true });
    this.bindObjectDecorations();
    objectsToSave.length = 0;
  }

  updateObjectLayer(properties: { groupId: string; layerId: string }) {
    let objectGroup: any[];
    const objectsToSave = [];
    if (!properties.groupId) {
      return;
    }
    objectGroup = Selector.getObjectGroup(properties.groupId);

    objectGroup.forEach((obj) => {
      if (obj) {
        obj.set({
          layerId: properties.layerId,
        });

        obj.dirty = true;
        objectsToSave.push(obj);
      }
    });

    ActiveCanvas.canvas.requestRenderAll();
    this.dataSerializer.saveObjects(objectsToSave, { isNew: false, unCount: false, notify: true });
    this.bindObjectDecorations();
    objectsToSave.length = 0;
  }

  updateObjectLabel(properties: any) {
    let objectGroup: any[];
    const objectsToSave = [];

    if (!properties.groupId) {
      return;
    }

    objectGroup = Selector.getObjectGroup(properties.groupId);
    objectGroup.forEach((obj: any) => {
      if (obj) {
        obj.set({
          label: properties.label,
        });

        obj.dirty = true;
        objectsToSave.push(obj);
      }
    });

    ActiveCanvas.canvas.requestRenderAll();
    this.saveObjects(objectsToSave, { isNew: false, unCount: false, notify: true, context: null });
    this.bindObjectDecorations();
  }

  updateObjectDetailScale(properties: any) {
    let objectGroup: any[];
    let objectsToSave = [];
    let canSave = false;

    if (!properties.groupId) {
      return;
    }

    objectGroup = Selector.getObjectGroup(properties.groupId);
    objectGroup.forEach((obj: any) => {
      if (obj) {
        if (properties.detailScale?.id !== SCALE_TO_BE_CALIBRATED_ID) {
          obj.set({
            detailScale: properties.detailScale,
          });
        }

        obj.dirty = true;

        const workspace: SaveWorkspaceCallbackData = {
          workspace: obj,
          saveCallback: () => {
            this.objectDetailScaleToSaveAfterCallback(obj, objectGroup, objectsToSave);
          },
          cancelCallback: () => {},
        };

        if (properties.detailScale?.id === SCALE_TO_BE_CALIBRATED_ID) {
          CallbackHandler.invokeCalibrateWorkspaceCallback(workspace);
        } else {
          canSave = true;
          objectsToSave = this.prepareObjectDetailScaleToSave(obj, objectGroup, objectsToSave);
        }
      }
    });

    if (canSave) {
      ActiveCanvas.canvas.requestRenderAll();
      this.saveObjects(objectsToSave, { isNew: false, unCount: false, notify: true, context: null });
      this.bindObjectDecorations();
    }
  }

  private prepareObjectDetailScaleToSave(obj: any, objectGroup: any[], objectsToSave: any[]) {
    const collidingObjects = this.workspaceUtil.getCollidingObjects(obj);

    if (collidingObjects.length > 0 && obj.detailScale?.drawingUoM?.isMetric) {
      let changedObjects = this.workspaceUtil.updateAnnotationsScale(collidingObjects, obj.detailScale);

      changedObjects = changedObjects.filter(
        (a) =>
          a.groupType !== AnnotationsConstants.GROUP_TYPE.polygonWorkspace &&
          a.groupType !== AnnotationsConstants.GROUP_TYPE.rectangleWorkspace
      );

      objectGroup.push(...changedObjects);
    }
    objectsToSave = objectGroup;
    return objectsToSave;
  }

  private objectDetailScaleToSaveAfterCallback(obj: any, objectGroup: any[], objectsToSave: any[]) {
    objectsToSave = this.prepareObjectDetailScaleToSave(obj, objectGroup, objectsToSave);
    ActiveCanvas.canvas.requestRenderAll();
    this.saveObjects(objectsToSave, { isNew: false, unCount: false, notify: true, context: null });
    this.bindObjectDecorations();
  }

  convertSVGStringToObject(svgString: any) {
    fabric.loadSVGFromString(svgString, function (objects, options) {
      var obj = fabric.util.groupSVGElements(objects, options);
      ActiveCanvas.canvas.add(obj).requestRenderAll();
    });
  }

  private changeReviewAnnotationZOrder(objects: any) {
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        ActiveCanvas.canvas.bringToFront(objects[obj]);
      }
    }
  }

  changeAnnotationZOrder(object, direction: 'forward' | 'backward' | 'front' | 'back') {
    let changeOrderFuncName;
    switch (direction) {
      case 'forward':
        changeOrderFuncName = 'bringForward';
        break;
      case 'backward':
        changeOrderFuncName = 'sendBackwards';
        break;
      case 'front':
        changeOrderFuncName = 'bringToFront';
        break;
      case 'back':
        changeOrderFuncName = 'sendToBack';
        break;
      default:
        return;
    }

    const objects = Selector.getGroupByObject(object);
    objects.forEach((obj) => ActiveCanvas.canvas[changeOrderFuncName](obj));

    ActiveCanvas.canvas.requestRenderAll();
  }

  hideAnnotations() {
    var objects = ActiveCanvas.canvas.getObjects() as any;
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        objects[obj].set({ visible: false });
        if (objects[obj].decorations) objects[obj].showDecorations(false);
      }
    }
    ActiveCanvas.canvas.requestRenderAll();
  }

  hideAnnotationsByTakeoffIdsOnCanvas(takeoffIds: string[]) {
    this.setAnnotationVisibility(false, (obj) => obj.takeoffId && takeoffIds.indexOf(obj.takeoffId) !== -1);
  }

  private setAnnotationVisibility(visibility: boolean, filterAnnotationCallback: (annotation) => boolean) {
    const objects: any[] = [...ActiveCanvas.canvas.getObjects()];

    let changedAny;
    objects.forEach((obj) => {
      if (filterAnnotationCallback && !filterAnnotationCallback(obj)) {
        return;
      }
      if (obj.visible === visibility && obj.hidden === !visibility) {
        return;
      }
      // remember last changed object
      changedAny = obj;

      obj.set({ visible: visibility, hidden: !visibility });

      if (obj.decorations) {
        obj.showDecorations(visibility, true);
      }
    });

    if (changedAny) {
      if (!visibility) {
        const activeObjects: any[] = ActiveCanvas.canvas.getActiveObjects();

        if (activeObjects.find((x) => x.polygon === changedAny || x === changedAny)) {
          ActiveCanvas.canvas.discardActiveObject();
        }
      }

      ActiveCanvas.canvas.requestRenderAll();
    }
  }

  showAnnotationsByTakeoffId(takeoffIds: any) {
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
    this.dataSerializer.saveObjects(resultsToSave, { isNew: false, unCount: false, notify: true, context: null });
    ActiveCanvas.canvas.requestRenderAll();
  }

  filterCanvas(filter: any) {
    if (filter) {
      Filter.filterByProperty(filter.property, [filter.key], true);
    } else {
      Filter.showAll();
    }
  }

  filterSearchResults() {
    var objects = ActiveCanvas.canvas.getObjects() as any;
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (objects[obj].groupType !== 'searchResults' && objects[obj].type !== 'rectangleWorkspace') {
          objects[obj].set({ visible: false });
        }
      }
    }
    ActiveCanvas.canvas.requestRenderAll();
  }

  hideTakeoff() {
    var objects = ActiveCanvas.canvas.getObjects() as any;
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (objects[obj].type !== 'rectangleWorkspace') {
          objects[obj].set({ visible: false });
          if (objects[obj].decorations) objects[obj].showDecorations(false);
        }
      }
    }
    ActiveCanvas.canvas.requestRenderAll();
  }

  showAnnotations() {
    if (!this.activeCanvasService.isReviewOnDrawingInProgress) {
      var objects = ActiveCanvas.canvas.getObjects() as any;
      for (var obj in objects) {
        if (objects.hasOwnProperty(obj)) {
          if (objects[obj].hidden !== true) {
            objects[obj].set({ visible: true });
            if (objects[obj].decorations) objects[obj].showDecorations(true);
          }
          if (objects[obj].groupType === 'searchBox') {
            ActiveCanvas.canvas.remove(objects[obj]);
          }
        }
      }
      ActiveCanvas.canvas.requestRenderAll();
    }
  }

  disableAll() {
    ActiveCanvas.readOnly = true;
    var objects = ActiveCanvas.canvas.getObjects();
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        objects[obj].set({
          selectable: false,
          hasControls: false,
          hasBorders: false,
        });
      }
    }
    ActiveCanvas.canvas.requestRenderAll();
  }

  disableByGroupType(groupType: any, renderCanvas: any) {
    var objects = ActiveCanvas.canvas.getObjects() as any;
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (objects[obj].groupType === groupType) {
          objects[obj].set({
            selectable: false,
            hasControls: false,
            hasBorders: false,
            locked: true,
          });
        }
      }
    }
    if (renderCanvas) ActiveCanvas.canvas.requestRenderAll();
  }

  disableAllTakeoff(renderCanvas: any) {
    var objects = ActiveCanvas.canvas.getObjects() as any;
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (objects[obj].takeoffId !== '' && objects[obj].takeoffId !== null) {
          objects[obj].set({
            selectable: false,
            hasControls: false,
            hasBorders: false,
            locked: true,
          });
        }
      }
    }
    if (renderCanvas) ActiveCanvas.canvas.requestRenderAll();
  }

  enableAllTakeoff() {
    var objects = ActiveCanvas.canvas.getObjects() as any;
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (objects[obj].takeoffId !== '' && objects[obj].takeoffId !== null) {
          objects[obj].set({
            locked: false,
          });
          Utilities.setObjectSelectionBehavior(objects[obj]);
        }
      }
    }
    ActiveCanvas.canvas.requestRenderAll();
  }

  disableAllExcept(groupId: string) {
    var objects = ActiveCanvas.canvas.getObjects() as any;
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (objects[obj].groupId && objects[obj].groupId.toLowerCase() !== groupId.toLowerCase()) {
          objects[obj].set({
            selectable: false,
            hasControls: false,
            hasBorders: false,
            locked: true,
          });
        }
      }
    }
    ActiveCanvas.canvas.requestRenderAll();
  }

  enableAll() {
    Utilities.enableAll();
  }

  clearSelection() {
    this.utilities.clearSelection();
  }

  resetActiveTool() {
    Utilities.resetActiveTool();
  }

  resetZoom() {
    ActiveCanvas.setZoom(1);
  }

  changeZoom(step: number) {
    if (!step) {
      return;
    }

    let zoom = ActiveCanvas.backgroundCanvas.getZoom();
    if (step > 0) {
      zoom *= step;
    } else {
      zoom /= step;
    }
    zoom = Math.abs(zoom);
    if (zoom > 5) zoom = 5;
    if (zoom < 0.1) zoom = 0.1;

    const width = (ActiveCanvas.backgroundCanvas.width || 0) / 2;
    const height = (ActiveCanvas.backgroundCanvas.height || 0) / 2;
    const point = new fabric.Point(width, height);

    ActiveCanvas.zoomToPoint(point, zoom);
  }

  setActualSize() {
    const position: PositionSettings = {
      scale: 1,
      x: 0,
      y: 0,
    };

    const image = ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image;
    if (image) {
      position.x = image.width / 2 - image.left;
      position.y = image.height / 2 - image.top;
    }

    ActiveCanvas.setPosition(position);
  }

  setIsoMode(isIsoMode: boolean) {
    ActiveCanvas.isIsoMode = isIsoMode;
  }

  setPolarMode(active: boolean) {
    this.activeCanvasService.setPolarMode(active);
    ActiveCanvas.polarMode = active;
  }

  togglePointText(showPointText: boolean) {
    Config.showPointText = showPointText !== false;
    this.activeCanvasService.setPointText(showPointText);
    const objects = ActiveCanvas.canvas?.getObjects();
    if (objects?.length > 0) {
      this.bindObjectDecorations();
      ActiveCanvas.canvas.requestRenderAll();
    }
  }

  getCurrentRun() {
    return ActiveRun.run;
  }

  endRun(continueRun: boolean) {
    this.changeMode({ name: MODES.select });
    ActiveCanvas.canvas.fire(Constants.EVENTS.endRun, { continueRun: continueRun, runEndedFromCanvas: true });
    ActiveCanvas.foregroundCanvas.fire(Constants.EVENTS.endRun, { continueRun: continueRun, runEndedFromCanvas: true });
  }

  endCurrentPageRun(continueRun: boolean) {
    this.changeMode({ name: MODES.select });
    ActiveCanvas.canvas.fire(Constants.EVENTS.endCurrentPageRun, {
      continueRun: continueRun,
      runEndedFromCanvas: true,
      isMultiPageRun: true,
    });
    ActiveCanvas.foregroundCanvas.fire(Constants.EVENTS.endCurrentPageRun, {
      continueRun: continueRun,
      runEndedFromCanvas: true,
      isMultiPageRun: true,
    });
  }

  undoInRun() {
    ActiveCanvas.canvas.fire(Constants.EVENTS.undoInRun);
    ActiveCanvas.foregroundCanvas.fire(Constants.EVENTS.undoInRun);
  }

  sendElevationChange(elevation: number) {
    ActiveCanvas.canvas.fire(Constants.EVENTS.setElevation, { elevation: elevation });
    ActiveCanvas.foregroundCanvas.fire(Constants.EVENTS.setElevation, { elevation: elevation });
  }

  deleteAnnotation(deleteObject: any, removeGroup: boolean) {
    this.annotationDeleteProcessor.deleteObject(deleteObject, removeGroup);
  }

  removeReviewAnnotations(reviewGroupId: string) {
    this.activeCanvasService.setReviewOnDrawingInProgress(false);
    const isValid = !(reviewGroupId === null || reviewGroupId === undefined || reviewGroupId.toString().trim() === '');
    if (isValid) {
      DataSerializer.deleteTemporaryObjects(reviewGroupId);
      ActiveCanvas.canvas.requestRenderAll();
    }
  }

  deleteAnnotationById(annotationId: string) {
    var anno = Selector.getAnnotationById(annotationId);
    if (anno) this.deleteAnnotation(anno, true);
  }

  cancelRun(isExternal: boolean) {
    CallbackHandler.invoke({ name: Constants.CALLBACK.closeContextMenuCallBack, type: 'notify', data: {} });
    ActiveCanvas.canvas.fire(Constants.EVENTS.cancelRun, isExternal);
    ActiveCanvas.foregroundCanvas.fire(Constants.EVENTS.cancelRun, isExternal);
  }

  setUoMList(uomList: any) {
    ActiveCanvas.uomList = uomList;
  }

  calibrateScaleMode(knownLength?: CalibrationKnownLength) {
    ActiveCanvas.knownLength = knownLength;
    ActiveCanvas.calibratingScale = true;

    this.disableAll();
  }

  setCalibrateKnownLength(knownLength: CalibrationKnownLength) {
    ActiveCanvas.knownLength = knownLength;
    ActiveCanvas.canvas.fire(Constants.EVENTS.calculateCalibration);
  }

  cleanupCalibration() {
    ActiveCanvas.canvas.fire(Constants.EVENTS.cleanupCalibration);

    this.enableAll();
  }

  setDrawingScale(scale: any) {
    let newScale = scale;
    if (!newScale) {
      newScale = Config.getDefaultScale();
    }
    Config.SCALEMULTIPLIER = Calculate.getScaleMultiplier(newScale);
    Config.DRAWINGSCALE = newScale;
  }

  setDrawingRotation(rotation: number) {
    const backgroundImage = ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image;
    if (rotation && backgroundImage) {
      backgroundImage.setAngle(rotation);
    }
  }

  setGroupMode(groupMode: boolean) {
    ActiveCanvas.groupMode = groupMode;
  }

  selectObjectsByGroupId(groupId: string, isExternal: boolean) {
    ActiveCanvas.canvas.discardActiveObject();
    const group = this.utilities.selectObjectsByGroup(groupId);

    ActiveCanvas.canvas.requestRenderAll();
    CallbackHandler.invoke({
      name: Constants.CALLBACK.objectsSelectedCallBack,
      type: 'notify',
      data: { group: group, isExternal: isExternal },
    });
  }

  selectObjectsByTakeoffId(takeoffId: string, isExternal: boolean) {
    ActiveCanvas.canvas.discardActiveObject();
    const group = this.utilities.selectObjectsByTakeoff(takeoffId);

    ActiveCanvas.canvas.requestRenderAll();
    CallbackHandler.invoke({
      name: Constants.CALLBACK.objectsSelectedCallBack,
      type: 'notify',
      data: { group: group, isExternal: isExternal },
    });
  }

  selectAllObjectsByTakeoffId(takeoffIds: any[], isExternal: boolean) {
    ActiveCanvas.canvas.discardActiveObject();
    var allTakeoff: any[] = [];
    for (var i = 0; i < takeoffIds.length; i++) {
      const group = this.utilities.selectObjectsByTakeoff(takeoffIds[i]);

      allTakeoff = allTakeoff.concat(group);
    }
    ActiveCanvas.canvas.requestRenderAll();
    CallbackHandler.invoke({
      name: Constants.CALLBACK.objectsSelectedCallBack,
      type: 'notify',
      data: { group: allTakeoff, isExternal: isExternal },
    });
  }

  getObjectsByTakeoffId(takeoffId: string) {
    return Selector.getObjectsByTakeoffId(takeoffId);
  }

  getAllCountedTakeoffByGroupType(type: any) {
    return Selector.getAllCountedTakeoffByGroupTypes(type);
  }

  setBackgroundImage(imageUrl: string, rotation: number = 0) {
    const center = ActiveCanvas.backgroundCanvas.getCenter();

    ActiveCanvas.backgroundCanvas.setBackgroundImage(
      imageUrl,
      () => {
        CallbackHandler.invokeNotify(Constants.CALLBACK.drawingLoadedCallback);
        this.fitToViewport();
        this.loadedDrawingUrl.next(imageUrl);
      },
      {
        top: center.top,
        left: center.left,
        stroke: 'red',
        originX: 'center',
        originY: 'center',
        angle: rotation,
      }
    );
  }

  drawPaths(paths: any) {
    for (var obj in paths) {
      if (paths.hasOwnProperty(obj)) {
        var newPath = new fabric.Path(paths[obj].Data, {
          fill: 'red',
          stroke: 'red',
          strokeWidth: 5,
          //  transformMatrix: paths[obj].Transform no longer exists on type options
        });

        ActiveCanvas.canvas.add(newPath);
      }
    }
    ActiveCanvas.canvas.requestRenderAll();
  }

  drawSearchResults(results: ResultsToDraw) {
    const matches = results.matches;

    const options: any = {};
    options.searchId = results.searchId;
    options.groupId = ObjectUtils.generateGuid();
    options.groupType = 'searchResults';
    options.ordinal = 0;
    options.version = ActiveCanvas.annotationVersion;
    const resultsToSave = [];

    for (const obj in matches) {
      if (matches.hasOwnProperty(obj)) {
        // compute x and y from results x and y offset
        let x, y;

        //if this is a secondary change x and y to parent
        if (matches[obj].parentCenterX !== 0.0 && matches[obj].parentCenterY !== 0.0) {
          x = matches[obj].parentCenterX;
          y = matches[obj].parentCenterY;
        } else {
          x = matches[obj].centerX;
          y = matches[obj].centerY;
        }

        // this is needed for the calculations done as part of calculatePatternArea in pattern-search.ts
        const coords = this.calculateTopLeftForMatch(x, y);

        options.left = coords.x;
        options.top = coords.y;
        options.ordinal += 1;
        // build a new shape and add to canvas for each object in results
        const newShape = ObjectFactory.buildCircle(options, options.left, options.top);
        this.utilities.setObjectSpecialStyle(newShape);
        Utilities.setObjectSelectionBehavior(newShape);

        ActiveCanvas.canvas.add(newShape);
        resultsToSave.push(newShape);

        //add them to an array and save it up, clear the array after save
      }
    }

    ActiveCanvas.canvas.requestRenderAll();

    if (resultsToSave.length > 0) this.saveObjects(resultsToSave, options);

    resultsToSave.length = 0;
  }

  calculateTopLeftForMatch(patternX: number, patternY: number) {
    const img = ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image;

    const RASTER_IMAGE_DPI = 150; // assuming PNG image used for pattern search uses this DPI
    const vectorRasterDpiRatio = RASTER_IMAGE_DPI / Config.DRAWING_DPI;

    let x = patternX / vectorRasterDpiRatio;

    if (img.originX === 'center') {
      x -= img.width / 2;
    }
    x += img.left;

    let y = img.height - patternY / vectorRasterDpiRatio;
    if (img.originY === 'center') {
      y -= img.height / 2;
    }
    y += img.top;

    return { x, y };
  }

  drawReviewResults(results: ResultsToDraw) {
    this.activeCanvasService.setReviewOnDrawingInProgress(true);

    const matches = results.matches;
    const searchId = results.searchId;
    const options: any = {};

    options.searchId = searchId;
    options.groupId = searchId; //for use downstream
    options.groupType = AnnotationsConstants.GROUP_TYPE.drawReviewResult;
    options.baseStroke = null;
    options.baseVertexStroke = null;
    options.stroke = 'rgba(0,0,0,0.4)';
    options.vertexStroke = 'rgba(0,0,0,0.4)';
    options.ordinal = 0;
    options.version = ActiveCanvas.annotationVersion;

    const reviewAnnotations = [];
    matches.forEach((match) => {
      if (match.counted) {
        options.baseFill = REVIEW_COLOR.yellow;
        options.selected = false;
      } else if (match.selected === true) {
        options.baseFill = REVIEW_COLOR.green;
        options.selected = true;
      } else {
        // color red
        options.baseFill = REVIEW_COLOR.red;
        options.selected = false;
      }
      let x, y;

      //if this is a secondary change x and y to parent
      if (match.parentCenterX !== 0.0 && match.parentCenterY !== 0.0) {
        x = match.parentCenterX;
        y = match.parentCenterY;
      } else {
        x = match.centerX;
        y = match.centerY;
      }

      const coords = this.calculateTopLeftForMatch(x, y);
      options.left = coords.x;
      options.top = coords.y;
      options.width = match.width;
      options.height = match.height;
      options.radius = options.height > options.width ? options.height : options.width;
      options.ordinal += 1;
      options.counted = match.counted;
      // build a new shape and add to canvas for each object in results
      const newShape = ObjectFactory.buildCircleForReview(options, options.left, options.top, options.radius) as any;
      newShape.reviewCircle = true;
      this.utilities.setObjectSpecialStyle(newShape);
      Utilities.setObjectSelectionBehavior(newShape);
      ActiveCanvas.canvas.add(newShape);
      newShape.className = match.className;
      reviewAnnotations.push(newShape);
    });

    this.changeReviewAnnotationZOrder(reviewAnnotations);
    ActiveCanvas.canvas.requestRenderAll();

    CallbackHandler.invoke({
      name: Constants.CALLBACK.reviewAnnotationsDrawnCallback,
      type: 'notify',
      data: { reviewAnnotations: reviewAnnotations },
    });
  }

  public getExistingCounts(): Count[] {
    const counts: Count[] = [];
    const countedByType = this.getAllCountedTakeoffByGroupType(this.potentialCountGroupTypes);
    countedByType.forEach((counted) => {
      const coords = this.annotationObjectInfo.getAbsoluteCoords(counted);
      const calculatedCoords = Calculate.getPatternCoordsFromCanvasCoords(coords.left, coords.top);
      const count: Count = {
        centerX: calculatedCoords.x + counted.width / 2,
        centerY: calculatedCoords.y + counted.height / 2,
        height: counted.height,
        width: counted.width,
      };
      counts.push(count);
    });

    return counts;
  }

  public isPotentialCount(annotation: any): boolean {
    return this.potentialCountGroupTypes.includes(annotation.groupType);
  }

  getObjectsByGroupId(groupId: any) {
    return Selector.getObjectGroup(groupId);
  }

  svgExport() {
    const objects = ActiveCanvas.canvas.getObjects();
    Utilities.cloneObjects(objects).then((clones) => {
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

  getActiveCanvas(): Canvas {
    return ActiveCanvas.canvas;
  }

  getActiveDrawingScale(): any {
    return Config.DRAWINGSCALE;
  }

  saveObjects(objectsToSave: any[], options: any) {
    this.dataSerializer.saveObjects(objectsToSave, options);
  }

  toggleAnnotationLock(obj) {
    obj.selectable = !obj.selectable;
    obj.locked = !obj.selectable;
    obj.hoverCursor = obj.locked ? 'default' : 'move';

    this.saveObjects([obj], {});
  }

  connectObject(object: any, connections: ObjectConnection[]) {
    this.connection.connect(object, connections);
  }

  toggleAutoCountResults() {
    CallbackHandler.invokeNotify(Constants.CALLBACK.toggleAutoCountResultsCallback);
  }
  
  toggleDebugTools() {
    CallbackHandler.invokeNotify(Constants.CALLBACK.toggleDebugToolsCallback);
  }
}
