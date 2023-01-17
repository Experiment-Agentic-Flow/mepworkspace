import { Injectable } from '@angular/core';
import {
  CanvasCommand,
  CanvasTool,
  CANVAS_CALLBACK_NAME,
  CANVAS_OBJECT_GROUP_TYPE,
  CANVAS_OBJECT_TYPE,
  COMMAND,
  ISO_IMPERIAL_SCALE_ID,
  ISO_METRIC_SCALE_ID,
  ToolStyle,
} from '@hcworkspace/shared/canvas-framework/model';
import {
  ActionType,
  Annotation,
  AnnotationPropertiesToUpdate,
  CalibrationKnownLength,
  CrudOperation,
  DrawingCompareConfig,
  ImageName,
  ManualAlignStep,
  SCALE_TO_BE_CALIBRATED_ID,
} from '@hcworkspace/shared/estimating/annotations/model';
import {
  AnnotationObjectInfo,
  AnnotationObjectStyler,
  AnnotationQuantityProcessor,
  AnnotationsConstants,
  ObjectUtils,
} from '@hcworkspace/shared/estimating/annotations/util';
import { Count, ResultsToDraw, SecondarySearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { Drawing, TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { ConfirmationDialog } from '@hcworkspace/shared/legacy/ui';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { fabric } from 'fabric';
import { AnnotationCanvas, Canvas } from 'fabric/fabric-impl';
import includes from 'lodash/includes';
import sortBy from 'lodash/sortBy';
import { BehaviorSubject } from 'rxjs';
import ActiveCanvas from './+state/active-canvas';
import { ActiveKeys } from './+state/active-keys';
import ActiveMode, { CanvasMode } from './+state/active-mode';
import ActiveRun from './+state/active-run';
import ActiveTool from './+state/active-tool';
import ActiveUser from './+state/active-user';
import { ActiveCanvasService } from './+state/active.canvas.service';
import Config from './config/config';
import Constants, { MODES, REVIEW_COLOR, TOOLS } from './config/constants';
import { AnnotationDeleteProcessor } from './core/annotation-delete.processor';
import { AnnotationMergeProcessor } from './core/annotation-merge.processor';
import { AnnotationSplitProcessor } from './core/annotation-split.processor';
import Calculate from './core/calculate';
import CallbackInvoker, { SaveWorkspaceCallbackData } from './core/callback-invoker';
import Connection, { ObjectConnection } from './core/connection';
import DataSerializer from './core/data-serializer';
import Decoration from './core/decoration';
import { DrawingCompareProcessor } from './core/drawing-compare.processor';
import { ObjectFactory } from './core/object-factory';
import Selector from './core/selector';
import Utilities from './core/utilities';
import { DisconnectUtils } from './core/utilities.disconnect';
import { PatternUtils } from './core/utilities.pattern';
import { PolarUtils } from './core/utilities.polar';
import { UncountUtils } from './core/utilities.uncount';
import WorkspaceUtil from './core/utilities.workspace';
import CursorEventsHandler from './events/cursor-events.handler';
import { CursorEventsProcessor } from './events/cursor-events.processor';
import { KeyboardEventsHandler } from './events/keyboard-events.handler';
import ObjectEventsHandler from './events/object-events.handler';
import PanZoomEventsHandler from './events/pan-zoom-events.handler';
import { PositionSettings } from './extensions/fabric.extensions.annotation-canvas';
import { FabricExtensionsService } from './extensions/fabric.extensions.service';
import ArrowLineTool from './tools/arrow-line';
import CalibrateScaleTool from './tools/calibrate-scale';
import CircleTool from './tools/circle';
import ConnectedLineTool from './tools/connected-line';
import DimensionLineTool from './tools/dimension-line';
import HighlighterTool from './tools/highlighter';
import HighlighterLineTool from './tools/highlighter-line';
import LinkedViewTool from './tools/linked-view';
import PatternSearchTool from './tools/pattern-search';
import PointGroupTool from './tools/point-group';
import PointGroupDrawingCompareTool from './tools/point-group-drawing-compare';
import PolygonTool from './tools/polygon';
import { PolygonWorkspaceTool } from './tools/polygon-workspace';
import RectangleTool from './tools/rectangle';
import RectangleWorkspaceTool from './tools/rectangle-workspace';
import SearchResultsTool from './tools/search-result';
import StickyNoteTool from './tools/sticky-note';
import { AnnotationToolsHandler } from './tools/tools.handler';
import { CanvasStyleMapper } from './utils/canvas-style-mapper';
import * as pdfjsLib from 'pdfjs-dist';
import { PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist';

@Injectable({
  providedIn: 'root',
})
export class CanvasManager {
  private loadedDrawingUrl = new BehaviorSubject<string>(null);
  loadedDrawingUrl$ = this.loadedDrawingUrl.asObservable();

  private pasteInProgress = false;
  private copyInProgress = false;
  private nextView;
  private renderPdf = false;

  constructor(
    fabricExtensionsService: FabricExtensionsService,
    private activeCanvasService: ActiveCanvasService,
    private annotationDeleteProcessor: AnnotationDeleteProcessor,
    private annotationMergeProcessor: AnnotationMergeProcessor,
    private annotationObjectInfo: AnnotationObjectInfo,
    private annotationObjectStyler: AnnotationObjectStyler,
    private annotationQuantityProcessor: AnnotationQuantityProcessor,
    private annotationSplitProcessor: AnnotationSplitProcessor,
    private annotationToolsHandler: AnnotationToolsHandler,
    private canvasStyleMapper: CanvasStyleMapper,
    private confirmationDialog: ConfirmationDialog,
    private connection: Connection,
    private cursorEventsHandler: CursorEventsHandler,
    private cursorEventsProcessor: CursorEventsProcessor,
    private dataSerializer: DataSerializer,
    private decoration: Decoration,
    private drawingCompareProcessor: DrawingCompareProcessor,
    private keyboardEventsHandler: KeyboardEventsHandler,
    private objectEventsHandler: ObjectEventsHandler,
    private panZoomEventsHandler: PanZoomEventsHandler,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private utilities: Utilities,
    private workspaceUtil: WorkspaceUtil,
    private patternUtils: PatternUtils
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
    objects = sortBy(objects, ['groupId', 'ordinal']);
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (objects[obj].type !== 'line' && objects[obj].decorations && objects[obj].decorations.length > 0)
          objects[obj].removeDecorations();
      }
    }

    objects = objectsToBind || ActiveCanvas.canvas.getObjects();

    objects = sortBy(objects, ['groupId', 'ordinal']);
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
        const position = object.ordinal === 1 ? 'left' : 'right';
        const link = Decoration.drawLink({
          position: position,
          multiDrawingLink: object.multiDrawingLink,
        });
        _this.decoration.attach(object, link, true);
        object.updateDecorations(false);
        object.showDecorations(true);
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
    Config.snapAngles = options.snapAngles;
    ActiveCanvas.adderValue = options.adderValue;
    Config.showAdderAndElevation = options.showAdderAndElevation !== false;
    PolarUtils.polarCountEnabled = Boolean(options.polarCountEnabled);

    //text
    Config.perimeter = options.perimeter;
    Config.area = options.area;
    ActiveCanvas.stickyNoteText = options.stickyNoteText;

    //callbacks
    CallbackInvoker.deleteRemoteAnnotationById = options.deleteAnnotationById;
    CallbackInvoker.invoke = options.callback;

    Config.loadScreen = options.loadScreen;
    Config.completeLoad = options.completeLoad;

    ActiveCanvas.canvasLock = options.canvasLock;
    ActiveCanvas.detached = options.detached;
    ActiveCanvas.detachedWindowSelect = options.detachedWindowSelect;
    ActiveCanvas.canvas.stateful = false;
    ActiveRun.valid = options.runValid;

    //events
    this.objectEventsHandler.bindObjectEvents();
    this.keyboardEventsHandler.bindDocumentEvents();
    this.cursorEventsHandler.bindCursorEvents();
    this.panZoomEventsHandler.bindPanZoomEvents();

    this.annotationToolsHandler.bindTools(ActiveCanvas.foregroundCanvas, [
      new DimensionLineTool(this.connection, this.dataSerializer, this.decoration, this.workspaceUtil),
      new HighlighterLineTool(this.connection, this.dataSerializer),
      new LinkedViewTool(this.dataSerializer),
      new RectangleWorkspaceTool(this.annotationObjectStyler, this.utilities),
      new PointGroupTool(this.annotationQuantityProcessor, this.dataSerializer, this.utilities, this.decoration),
      new PointGroupDrawingCompareTool(),
      new ConnectedLineTool(
        this.annotationQuantityProcessor,
        this.connection,
        this.cursorEventsProcessor,
        this.dataSerializer,
        this.decoration,
        this.utilities,
        this.workspaceUtil
      ),
      new PolygonTool(this.dataSerializer, this.utilities, this.workspaceUtil),
      new PolygonWorkspaceTool(this.utilities, this.workspaceUtil),
      new HighlighterTool(this.annotationObjectStyler, this.dataSerializer),
      new PatternSearchTool(
        this.patternUtils,
        this.toastService,
        this.translocoService,
        this.utilities,
        this.workspaceUtil
      ),
      new ArrowLineTool(this.connection, this.dataSerializer),
      new RectangleTool(this.utilities, this.workspaceUtil),
      new SearchResultsTool(this.dataSerializer, this.utilities, this.decoration),
      new CircleTool(this.utilities, this.workspaceUtil),
      new StickyNoteTool(),
    ]);

    this.annotationToolsHandler.bindTools(ActiveCanvas.canvas, [new CalibrateScaleTool(this.connection)]);

    Utilities.resetCursorForActiveMode();
    this.endRun(false);

    // reset texture size to default value in case was modified during drawing compare, etc
    this.setTextureSize(2048);

    this.activeCanvasService.setInitializedCanvasManager();
    return true;
  }

  setShowSegmentLength(segmentLength: boolean) {
    Config.showSegmentLength = segmentLength !== false;
  }

  teardown() {
    this.activeCanvasService.resetInitializedCanvasManager();
    this.loadedDrawingUrl.next(null);

    this.activeCanvasService.setAnyAnnotationsLoaded(false);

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

  setManualAlignStep(step: ManualAlignStep) {
    ActiveCanvas.manualAlignStep = step;
  }

  toggleAddersAndElevationsMode() {
    CallbackInvoker.invoke({
      name: CANVAS_CALLBACK_NAME.addersOrElevationsModeCallback,
      type: 'notify',
    });
  }

  activateMergeMode(contextInfo) {
    // Show the merge toast message, etc
    CallbackInvoker.invoke({
      name: CANVAS_CALLBACK_NAME.activateMergeModeCallback,
      type: 'notify',
    });

    this.annotationMergeProcessor.startMerge(contextInfo.selectedObject);
  }

  cancelMerge() {
    this.annotationMergeProcessor.endMerge();
  }

  cancelSplit() {
    this.annotationSplitProcessor.deactivateSplitMode();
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

    CallbackInvoker.invoke({
      name: CANVAS_CALLBACK_NAME.annotationsExtracted,
      type: 'notify',
      data: { canvasData: canvasData },
    });

    ActiveCanvas.canvas.clear();
  }

  setDrawingView(drawingId, viewport) {
    if (ActiveCanvas.drawingId !== drawingId) {
      this.nextView = viewport; // When the drawing has finished loading, this view will be applied
      CallbackInvoker.invoke({ name: CANVAS_CALLBACK_NAME.changeDrawingCallBack, type: 'notify', data: drawingId });
    } else {
      this.setView(viewport);
    }
  }

  setView(viewport) {
    ActiveCanvas.setPosition({ scale: viewport.a, x: viewport.tx, y: viewport.ty });
  }

  setViewport(viewport: { width: number; height: number }) {
    this.forEachCanvas((canvas) => {
      canvas.setDimensions({ width: viewport.width, height: viewport.height });
    });
  }

  fitToViewport() {
    ActiveCanvas.fitToViewport();
  }

  forEachCanvas(func: (canvas: AnnotationCanvas) => void) {
    func(ActiveCanvas.backgroundCanvas);
    func(ActiveCanvas.canvas);
    func(ActiveCanvas.foregroundCanvas);
  }

  private readonly cachedPdfPage = {
    url: '',
    document: null as PDFDocumentProxy,
    pageNumber: -1,
    pagePromise: Promise.resolve(null) as Promise<PDFPageProxy>,
  };

  private getPdfjsLib() {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'assets/pdf.worker.js';
    return pdfjsLib;
  }

  private async getPdfDocument(url: string) {
    if (this.cachedPdfPage.url === url) {
      return this.cachedPdfPage.document;
    }

    this.cachedPdfPage.document?.destroy();

    const pdfjsLib = this.getPdfjsLib();
    const documentPromise = pdfjsLib.getDocument(url).promise;
    return documentPromise;
  }

  private async getPdfPage(url: string, pageNumber: number) {
    if (this.cachedPdfPage.url === url && this.cachedPdfPage.pageNumber === pageNumber) {
      return this.cachedPdfPage.pagePromise;
    }

    const document = await this.getPdfDocument(url);
    const page = document.getPage(pageNumber);

    this.cachedPdfPage.url = url;
    this.cachedPdfPage.document = document;
    this.cachedPdfPage.pageNumber = pageNumber;
    this.cachedPdfPage.pagePromise = page;

    return page;
  }

  private async loadPdf(pdfFilePath: string, pageNumber: number, timeLabel: string, transforMatrix: TransformMatrix, angle: number, loadedDrawingUrl: string) {
    ActiveCanvas.backgroundCanvas.clear();

    const page = await this.getPdfPage(pdfFilePath, pageNumber);

    const MAX_ZOOM_LEVEL = 5; // 5 is max zoom level;
    // TODO: higher zoom levels may result in images too large to be displayed on the canvas

    const DEFAULT_PDF_DPI = 72; // https://mozilla.github.io/pdf.js/examples/#:~:text=size%20in%20pixels%28-,72DPI,-%29%20and%20initial%20rotation
    const DPI_SCALE = Config.PNG_IMAGE_DPI / DEFAULT_PDF_DPI; // attempting to use same DPI as PNG conversions

    const viewport = page.getViewport({ scale: MAX_ZOOM_LEVEL });
    // TODO: we may wish to have a lower resolution (scale) image that displays better when zoomed out

    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;

    const canvasContext = canvas.getContext('2d');
    canvasContext.imageSmoothingEnabled = true;

    viewport.width /= 2;
    viewport.height /= 2;
    const renderContext = {
      canvasContext,
      viewport,
    };
    await page.render(renderContext).promise;

    const image = new fabric.Image(canvas as any);
    const fabricImageScale = (1 / MAX_ZOOM_LEVEL) * DPI_SCALE;
    image.scale(fabricImageScale); // TODO: AutoCount coords calculations are affected by this!

    const backgroundImage = await this.setBackgroundImageAsync(image);

    this.applyBackgroundImage(backgroundImage, transforMatrix, angle, timeLabel, loadedDrawingUrl)
  }

  private timeLabel = 0;

  loadDrawing(drawing: Drawing, switchRender: boolean) {
    this.setActualSize();

    if (!drawing) {
      return;
    }

    if (switchRender) {
      this.renderPdf = !this.renderPdf;
    }

    const timeLabel = this.renderPdf ? 'loadPdf' + this.timeLabel++ : 'loadImage' + this.timeLabel++;
    console.time(timeLabel);

    drawing.rotation ||= 0;

    if (this.renderPdf) {
      const path = drawing.pngPath.substring(0, 91);
      // TODO: get actual pdf path and page index - HON-19460

      const pageNumber = (() => {
        const pageString = drawing.name.split(' Page ')[1];
        try {
          return parseInt(pageString, 10) || 1;
        } catch {
          return 1;
        }
      })();

      const loadedDrawingUrl = drawing.pngPath; // TODO: use actual pdf path - HON-19460
      this.loadPdf(path, pageNumber, timeLabel, drawing.transformMatrix, drawing.rotation, loadedDrawingUrl);
    } else {
      let backgroundUrl: string;
      if (drawing.imagePath) {
        backgroundUrl = drawing.imagePath;
        this.setDrawingDPI(Config.SVG_IMAGE_DPI);
      } else {
        backgroundUrl = drawing.pngPath;
        this.setDrawingDPI(Config.PNG_IMAGE_DPI);
      }
      this.setBackgroundImage(backgroundUrl, drawing.rotation, drawing.transformMatrix, timeLabel);
    }

    this.setActiveRevisionId(drawing.id);
    this.setActiveRevisionName(drawing.name);
    this.setDrawingScale(drawing.scale);
  }

  activateManualAlignmentMode() {
    this.setManualAlignStep(ManualAlignStep.step1);
    this.drawingCompareProcessor.hideImage(ImageName.revised);
    const originalImage = this.drawingCompareProcessor.getImageObject(ImageName.original);
    originalImage.top = 0;
    originalImage.left = 0;
    originalImage.originX = 'center';
    originalImage.originY = 'center';
    ActiveCanvas.fitImageToViewport(originalImage);
  }

  activateStep2ManualAlignmentMode() {
    this.setManualAlignStep(ManualAlignStep.step2);
    this.drawingCompareProcessor.hideAnnotations(ManualAlignStep.step1);
    this.drawingCompareProcessor.hideImage(ImageName.original);
    const revisedImage = this.drawingCompareProcessor.resetRevisedImage();
    revisedImage.top = 0;
    revisedImage.left = 0;
    revisedImage.originX = 'center';
    revisedImage.originY = 'center';

    ActiveCanvas.fitImageToViewport(revisedImage);
    this.drawingCompareProcessor.addImageToCanvas(revisedImage);
  }

  resetDrawingCompare() {
    this.drawingCompareProcessor.removeAllAnnotations();
    this.drawingCompareProcessor.removeAllImages();
    this.setManualAlignStep(null);
  }

  async loadDrawingsForCompare(drawingCompareConfig: DrawingCompareConfig, transformMatrix: TransformMatrix) {
    //Remove any existing images or annotations before loading the drawing compare images
    this.resetDrawingCompare();

    const [originalImageConfig, revisedImageConfig] = this.drawingCompareProcessor.configureImages(
      drawingCompareConfig,
      transformMatrix
    );

    const originalImage = await this.drawingCompareProcessor.loadImage(originalImageConfig).catch((error) => {
      console.error(error);
    });

    if (originalImageConfig.transformMatrix) {
      //The matrix on teh original drawing will move the image x and y amount from the centre.
      //We need to allow for this by adding adding the difference from teh centre to the returned matrix
      revisedImageConfig.transformMatrix.tx =
        originalImageConfig.transformMatrix.tx + revisedImageConfig.transformMatrix.tx;
      revisedImageConfig.transformMatrix.ty =
        originalImageConfig.transformMatrix.ty + revisedImageConfig.transformMatrix.ty;
      this.applyTransform(originalImage, originalImageConfig.transformMatrix);
    }

    const revisedImage = await this.drawingCompareProcessor.loadImage(revisedImageConfig).catch((error) => {
      console.error(error);
    });

    if (!originalImage || !revisedImage) {
      const confirmDialog = this.confirmationDialog.okConfirmation(
        this.translocoService.translate('sharedAnnotations.drawingCompare.errorNotification.unsuccessful'),
        true
      );
      confirmDialog.afterClosed$.subscribe((confirmed) => {
        if (confirmed) {
          CallbackInvoker.invokeNotify(CANVAS_CALLBACK_NAME.cancelDrawingCompareCallBack);
        }
      });
    } else {
      originalImageConfig.image = originalImage as fabric.Image;
      revisedImageConfig.image = revisedImage as fabric.Image;

      this.applyTransform(
        revisedImage,
        revisedImageConfig.transformMatrix,
        Math.abs(originalImage.angle).toFixed(0) === '0'
      );

      // By default fabric filters only process images up to 2048px (and will crop larger images)
      // Set textureSize to override: http://fabricjs.com/fabric-filters ('Common errors and problems')
      // Spike to look into safer/better ways of setting textureSize: https://jira.trimble.tools/browse/HON-14161
      //Use the combined width and height of both drawings to allow for them not overlapping during an auto compare and cutting off part of the drawing
      const width = revisedImage.width + originalImage.width;
      const height = revisedImage.height + originalImage.height;
      const dimensionToUse = width > height ? width : height;
      if (dimensionToUse > fabric.textureSize) {
        this.setTextureSize(dimensionToUse);
      }

      //Set the viewport to fit the larger of the two images
      if (revisedImage.width > originalImage.width) {
        ActiveCanvas.fitImageToViewport(revisedImageConfig.image);
      } else {
        ActiveCanvas.fitImageToViewport(originalImageConfig.image);
      }

      [originalImageConfig, revisedImageConfig].forEach((config) => {
        this.drawingCompareProcessor.applyColorToImage(config.image, config.color);
        this.drawingCompareProcessor.addImageToCanvas(config.image);
      });

      CallbackInvoker.invokeNotify(CANVAS_CALLBACK_NAME.drawingsLoadedForCompareCallBack);
    }
  }

  getCalculatedTransformMatrixOptions(image, transformMatrix: number[]) {
    // get the current transform matrix, from the image.
    var currentT = image.calcTransformMatrix();

    // multiply the matrices together to get the combined transform
    var mT = fabric.util.multiplyTransformMatrices(currentT, transformMatrix);

    // Unfold the matrix in a combination of scaleX, scaleY, skewX, skewY...
    var options = fabric.util.qrDecompose(mT);

    return options;
  }

  getTransformMatrixAsArray(transformMatrix: TransformMatrix) {
    const { a, b, c, d, tx, ty } = transformMatrix;

    return [a, b, c, d, tx, ty];
  }

  applyTransform(image, transformMatrix: TransformMatrix, setTranslations = true) {
    const transformMatrixArray = this.getTransformMatrixAsArray(transformMatrix);
    let options = this.getCalculatedTransformMatrixOptions(image, transformMatrixArray);

    if (Math.abs(options.angle).toFixed(0) === '0' && setTranslations) {
      const newCenter = { x: options.translateX, y: options.translateY };
      delete options.translateX;
      delete options.translateY;

      image.set(options);
      image.top = newCenter.y;
      image.left = newCenter.x;
    } else {
      const existingLeft = image.left;
      const existingTop = image.top;

      //Apply transform when the drawing has been rotated.
      image.set(options);

      //reset the top and left back to its current position
      image.left = existingLeft;
      image.top = existingTop;
      transformMatrix.tx = 0;
      transformMatrix.ty = 0;
    }
  }

  setTextureSize(size: number) {
    fabric.textureSize = size;
  }

  loadAnnotations(annotations: { objects: Annotation[] }) {
    if (annotations) {
      const defaultSelectedIds = this.getActiveObjectIds();

      ActiveCanvas.processEvent.select = false;
      const oldObjects = ActiveCanvas.canvas.getObjects();
      ActiveCanvas.canvas.remove(...oldObjects);
      const enlivenedObjects = this.enlivenObjects(annotations);
      ActiveCanvas.canvas.add(...enlivenedObjects);

      this.updateAnnotationVersion();
      ActiveCanvas.processEvent.select = true;
      ActiveCanvas.activeSelectionGroupId = null;
      this.bindConnectedObjects();
      this.bindObjectDecorations();
      this.toggleShadows(Config.renderShadows);

      this.selectObjectsByIds(defaultSelectedIds);

      if (ActiveCanvas.detached) {
        if (ActiveCanvas.detachedWindowSelect) {
          this.disableAllTakeoff();
          this.disableByGroupType('linkedView', false);
        } else {
          Utilities.disableAll();
        }
      } else if (!this.activeCanvasService.takeoffEditingEnabled) {
        this.disableAllTakeoff();
      }

      this.activeCanvasService.setAnyAnnotationsLoaded(true);
    }
  }

  private getActiveObjectIds(): string[] {
    return ActiveCanvas.canvas.getActiveObjects().map((x: any) => {
      // if a polygon circle is selected, we need to select the polygon object
      if (x.polygon) {
        return x.polygon.id;
      }
      return x.id;
    });
  }

  private selectObjectsByIds(ids: string[]) {
    if (!this.trySelectObjectsByIds(ids)) {
      ActiveCanvas.canvas.discardActiveObject();
    }
  }

  private trySelectObjectsByIds(ids: string[]) {
    if (!Array.isArray(ids) || ids.length < 1) {
      return false;
    }

    const objsToSelect = ActiveCanvas.canvas.getObjects().filter((x: any) => ids.includes(x.id));
    if (objsToSelect.length < 1) {
      return false;
    }

    if (objsToSelect.length === 1) {
      ActiveCanvas.canvas.setActiveObject(objsToSelect[0]);
      return true;
    }

    const activeSelection = new fabric.ActiveSelection(objsToSelect, { canvas: ActiveCanvas.canvas });
    ActiveCanvas.canvas.setActiveObject(activeSelection);
    return true;
  }

  private removeAnnotationGroupById(groupId: string) {
    const group = Selector.getObjectGroup(groupId);
    group.forEach((obj, i) => {
      ObjectUtils.destroy(group[i]);
    });
    ActiveCanvas.canvas.requestRenderAll();
  }

  /**
   * Converts json annotation objects into fabric objects
   */
  enlivenObjects(annotations: { objects: Annotation[] }) {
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

  cancelLinkToEstimatingStep() {
    const nextTakeoff = this.activeCanvasService.nextTakeoff;
    if (!nextTakeoff?.isLinkToEstimatingStep) {
      return;
    }

    this.setTakeoffTool(nextTakeoff.command, nextTakeoff.takeoffId);
  }

  setTakeoffTool(command: CanvasCommand, takeoffId: string) {
    this.cancelRun(true);
    this.activeCanvasService.setNextTakeoff({
      takeoffId,
      command: { ...command },
      isLinkToEstimatingStep: false,
    });
    this.changeTool(command);
  }

  private setNextTakeoffOnTool(tool: CanvasTool) {
    const nextTakeoff = this.activeCanvasService.nextTakeoff;
    if (nextTakeoff && tool.name === nextTakeoff.command.tool.name) {
      tool.takeoffId = nextTakeoff.takeoffId;
    }
  }

  private setMultiPageRunInfoOnTool(tool: CanvasTool) {
    if (!this.activeCanvasService.isMultiPageRunInprogress || !this.activeCanvasService.currentMultiPageRunInfo) {
      return;
    }

    if (ActiveCanvas.drawingId === this.activeCanvasService.currentMultiPageRunInfo?.revisionId) {
      this.activeCanvasService.cancelRun(false);
      return;
    }

    tool.continuedRun = true;
    tool.runInfo = this.activeCanvasService.currentMultiPageRunInfo;
  }

  changeTool(command: CanvasCommand) {
    const tool = { ...command.tool };
    this.changeMode({ name: MODES.select });

    if (command.command === COMMAND.drawAnnotation) {
      this.clearSelection();
    }

    this.setMultiPageRunInfoOnTool(tool);
    this.setNextTakeoffOnTool(tool);

    if (tool.style) {
      this.changeToolProperties(tool.style);
    }

    if (tool.secondarySearchArea) {
      this.drawSecondarySearchArea(tool.secondarySearchArea);
    }

    this.activeCanvasService.setSecondarySearchAreaInProgress(!!tool.secondarySearchArea);

    if (ActiveRun.inProgress && ActiveTool.tool && ActiveTool.tool.name !== tool.name) {
      this.cancelRun(false);
    }

    if (command.state) {
      this.cancelRun(false);
    } else {
      ActiveTool.setTool(tool);

      const shouldEnableForegroundCanvas = command.command === COMMAND.drawAnnotation;

      CallbackInvoker.invokeToggleForegroundCanvasCallback(shouldEnableForegroundCanvas);
    }

    if (ActiveTool.tool.name !== '') {
      if (ActiveTool.tool.name === TOOLS.autoCount) {
        this.utilities.hideAnnotations([
          AnnotationsConstants.GROUP_TYPE.polygonWorkspace,
          AnnotationsConstants.GROUP_TYPE.rectangleWorkspace,
          AnnotationsConstants.GROUP_TYPE.secondarySearchAreaRectangle,
        ]);
      }
      ActiveCanvas.canvas.isDrawingMode = false;
      ActiveRun.inProgress = true;
      Utilities.disableAll();
    } else {
      ActiveRun.inProgress = false;
      Utilities.enableAll();
    }

    Utilities.resetCursorForActiveMode();

    if (ActiveRun.inProgress) {
      ActiveCanvas.canvas.fire(Constants.EVENTS.startRun, { tool: tool });
    }

    ActiveCanvas.foregroundCanvas.clear();
  }

  //This functionality needs to be implemented in individual tools to take affect, see Linked-view for implementation example
  pauseActiveTool() {
    ActiveTool.tool.paused = true;
  }

  resumeActiveTool() {
    ActiveTool.tool.paused = false;
  }

  private drawSecondarySearchArea(secondarySearchArea: SecondarySearchArea) {
    const rectangle = this.patternUtils.createSecondarySearchAreaRectangle({ ...secondarySearchArea });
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
    if (ActiveMode.mode.name === mode.name) {
      ActiveMode.mode.name = MODES.select;
    } else {
      ActiveMode.mode.name = mode.name;
    }

    if (ActiveTool.tool?.name !== TOOLS.autoCount && !this.activeCanvasService.hideAnnotations) {
      Utilities.showAnnotations();
    }

    if (ActiveMode.mode.name === MODES.pan) {
      Utilities.disableAll();
    } else {
      Utilities.enableAll();
    }

    if (ActiveCanvas.detached && !ActiveCanvas.detachedWindowSelect) {
      ActiveMode.mode.name = MODES.pan;
    }

    Utilities.resetCursorForActiveMode();

    this.activeCanvasService.setAnnotationMode(ActiveMode.mode.name);

    ActiveCanvas.canvas.selection = ActiveMode.mode.name === MODES.select;
  }

  changeToolProperties(properties: Partial<ToolStyle>) {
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
        totalIsoLength: properties.totalIsoLength,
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
    if (object.groupId) {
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

  updateAnnotationProperties(properties: AnnotationPropertiesToUpdate) {
    const group = Selector.getObjectGroup(properties.groupId);
    group.forEach((obj) => {
      if (properties.selectedAnnotationIds && !properties.selectedAnnotationIds.includes(obj.id)) {
        return;
      }

      const objectsToUpdate = [obj];
      if (properties.selectedAnnotationIds?.length > 1) {
        const previousLine = obj.connections?.find((connection) => connection.attach === 'end')?.line;
        if (previousLine) {
          objectsToUpdate.push(previousLine);
        }
      }

      objectsToUpdate.forEach((objToUpdate) => {
        Object.keys(properties).forEach((propKey) => {
          if (this.canUpdateProperty(objToUpdate, propKey)) {
            objToUpdate[propKey] = properties[propKey];
          }
        });

        this.utilities.setObjectSpecialStyle(objToUpdate);

        objToUpdate.dirty = true;
      });
    });

    ActiveCanvas.canvas.requestRenderAll();
    this.dataSerializer.saveObjects(group, { isNew: false, unCount: false, notify: true, context: null });
    this.bindObjectDecorations();
  }

  private canUpdateProperty(obj, propKey: string) {
    if (obj.groupType === CANVAS_OBJECT_GROUP_TYPE.stickyNote) {
      return !['baseStroke', 'strokeWidth'].includes(propKey);
    }

    if (obj.groupType === CANVAS_OBJECT_GROUP_TYPE.circle) {
      return !['circleStyle', 'radius', 'pointText'].includes(propKey);
    }

    if (obj.groupType === CANVAS_OBJECT_GROUP_TYPE.highlighterLine && obj.type === CANVAS_OBJECT_TYPE.circle) {
      return false;
    }
    return true;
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
        obj.pointText = properties.pointText;
        this.utilities.setObjectSpecialStyle(obj);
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

  updateObjectLengthById(properties: { groupId: string; id: string; counted: boolean }) {
    let objectGroup: any[];
    const objectsToSave = [];
    if (!properties.groupId) {
      return;
    }
    objectGroup = Selector.getObjectGroup(properties.groupId);

    objectGroup.forEach((obj: any, i) => {
      if (obj?.id === properties.id) {
        obj.set({
          counted: properties.counted,
        });
      }

      this.utilities.setObjectSpecialStyle(obj);
      obj.dirty = true;
      objectsToSave.push(obj);
    });

    ActiveCanvas.canvas.requestRenderAll();
    this.saveObjects(objectsToSave, { isNew: false, unCount: false, notify: true, context: null });
    this.bindObjectDecorations();
    objectsToSave.length = 0;
  }

  updateObjectLayer(properties: { groupId: string; layerId: string; linkedView: any }) {
    let objectGroup: any[];

    if (!properties.groupId) {
      return;
    }

    if (properties.linkedView?.linkedViewPartnerGroupId) {
      this.updateLinkedViewLayer(properties);
    } else {
      objectGroup = Selector.getObjectGroup(properties.groupId);
      const objectsToSave = this.updateLayerIdOnGroup(objectGroup, properties.layerId);

      ActiveCanvas.canvas.requestRenderAll();
      this.dataSerializer.saveObjects(objectsToSave, { isNew: false, unCount: false, notify: true });
      this.bindObjectDecorations();
      objectsToSave.length = 0;
    }
  }

  updateLayerIdOnGroup(objectGroup, layerId: string) {
    const objectsToSave = [];
    objectGroup.forEach((obj) => {
      if (obj) {
        obj.set({
          layerId: layerId,
        });

        obj.dirty = true;
        objectsToSave.push(obj);
      }
    });

    return objectsToSave;
  }

  updateLinkedViewLayer(properties: { groupId: string; layerId: string; linkedView: any }) {
    const objectLinkedViewGroup = Selector.getObjectGroup(properties.groupId);
    const groupSaveObjects = [
      {
        group: this.updateLayerIdOnGroup(objectLinkedViewGroup, properties.layerId),
        crudOperation: CrudOperation.save,
      },
    ];

    //if the other link is on the same drawing, then update its layer too
    if (objectLinkedViewGroup[0].drawingId === properties.linkedView.linkedViewPartnerDrawingId) {
      const otherLinkedViewGroup = Selector.getObjectGroup(properties.linkedView.linkedViewPartnerGroupId);
      groupSaveObjects.push({
        group: this.updateLayerIdOnGroup(otherLinkedViewGroup, properties.layerId),
        crudOperation: CrudOperation.save,
      });
    }

    ActiveCanvas.canvas.requestRenderAll();
    this.dataSerializer.saveAnnotationGroups(groupSaveObjects, {
      isNew: false,
      unCount: false,
      notify: false,
      actionType: ActionType.linkedViewUpdate,
    });
    this.bindObjectDecorations();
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

        if (properties.detailScale?.id === SCALE_TO_BE_CALIBRATED_ID) {
          const workspace: SaveWorkspaceCallbackData = {
            workspace: obj,
            saveCallback: () => {
              this.objectDetailScaleToSaveAfterCallback(obj, objectGroup, objectsToSave);
            },
            cancelCallback: () => {},
          };
          CallbackInvoker.invokeCalibrateWorkspaceCallback(workspace);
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

    if (collidingObjects.length > 0) {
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
    this.utilities.hideAnnotations([]);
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
        if (includes(takeoffIds, objects[obj].takeoffId)) {
          objects[obj].set({ visible: true, hidden: false });
          if (objects[obj].decorations) objects[obj].showDecorations(true);
          resultsToSave.push(objects[obj]);
        }
      }
    }
    this.dataSerializer.saveObjects(resultsToSave, { isNew: false, unCount: false, notify: true, context: null });
    ActiveCanvas.canvas.requestRenderAll();
  }

  showAnnotations() {
    if (!this.activeCanvasService.isReviewOnDrawingInProgress) {
      Utilities.showAnnotations();
    }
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

  disableAllTakeoff() {
    this.clearSelection();
    var objects = ActiveCanvas.canvas.getObjects() as any;
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (this.annotationObjectInfo.isLinked(objects[obj])) {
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

  enableAllTakeoff() {
    var objects = ActiveCanvas.canvas.getObjects() as any;
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (this.annotationObjectInfo.isLinked(objects[obj])) {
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
    PolarUtils.polarMode = active;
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

  toggleCrosshair(showCrosshair: boolean) {
    this.activeCanvasService.toggleCrosshair(showCrosshair);
  }

  getCurrentRun() {
    return ActiveRun.run;
  }

  endRun(continueRun: boolean) {
    this.changeMode({ name: MODES.select });
    ActiveCanvas.canvas.fire(Constants.EVENTS.endRun, { continueRun: continueRun });
    ActiveCanvas.foregroundCanvas.fire(Constants.EVENTS.endRun, { continueRun: continueRun });
    this.resumeActiveTool();
  }

  endCurrentPageRun(continueRun: boolean) {
    this.changeMode({ name: MODES.select });
    ActiveCanvas.canvas.fire(Constants.EVENTS.endCurrentPageRun, {
      continueRun: continueRun,
      isMultiPageRun: true,
    });
    ActiveCanvas.foregroundCanvas.fire(Constants.EVENTS.endCurrentPageRun, {
      continueRun: continueRun,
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

    const isValid = reviewGroupId && reviewGroupId.trim() !== '';

    if (!isValid) {
      return;
    }

    DataSerializer.deleteTemporaryObjects(reviewGroupId);
    Utilities.showAnnotations();
  }

  deleteAnnotationById(annotationId: string) {
    var anno = Selector.getAnnotationById(annotationId);
    if (anno) this.deleteAnnotation(anno, true);
  }

  cancelRun(isExternal: boolean) {
    CallbackInvoker.invoke({ name: CANVAS_CALLBACK_NAME.closeContextMenuCallBack, type: 'notify', data: {} });
    ActiveCanvas.canvas?.fire(Constants.EVENTS.cancelRun, { isExternal });
    ActiveCanvas.foregroundCanvas?.fire(Constants.EVENTS.cancelRun, { isExternal });
  }

  cancelGroup(groupId: string, isExternal: boolean) {
    this.removeAnnotationGroupById(groupId);
    CallbackInvoker.invoke({
      name: CANVAS_CALLBACK_NAME.cancelRunCallBack,
      type: 'notify',
      data: { isExternal, groupId },
    });
  }

  calibrateScaleMode(knownLength?: CalibrationKnownLength) {
    ActiveCanvas.knownLength = knownLength;
    ActiveCanvas.calibratingScale = true;

    Utilities.disableAll();
  }

  setCalibrateKnownLength(knownLength: CalibrationKnownLength) {
    ActiveCanvas.knownLength = knownLength;
    ActiveCanvas.canvas.fire(Constants.EVENTS.calculateCalibration);
  }

  cleanupCalibration() {
    ActiveCanvas.canvas.fire(Constants.EVENTS.cleanupCalibration);

    Utilities.enableAll();
  }

  setDrawingScale(scale: any) {
    let newScale = scale;
    if (!newScale) {
      newScale = Config.getDefaultScale();
    }
    Config.SCALEMULTIPLIER = Calculate.getScaleMultiplier(newScale);
    Config.DRAWINGSCALE = newScale;
    const isIsoMode = [ISO_IMPERIAL_SCALE_ID, ISO_METRIC_SCALE_ID].includes(Config.DRAWINGSCALE.id);
    this.setIsoMode(isIsoMode);
  }

  setDrawingRotation(rotation: number) {
    const backgroundImage = ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image;
    if (rotation && backgroundImage) {
      backgroundImage.setAngle(rotation);
    }
  }

  selectObjectsByGroupId(groupId: string, isExternal: boolean) {
    const group = this.utilities.selectObjectsByGroup(groupId);

    this.selectObjects(group, isExternal);
  }

  selectObjectsByTakeoffId(takeoffId: string, isExternal: boolean) {
    const group = Selector.getObjectsByTakeoffId(takeoffId);

    this.selectObjects(group, isExternal);
  }

  selectAllObjectsByTakeoffIds(takeoffIds: string[], isExternal: boolean) {
    let allTakeoffs = [];

    takeoffIds.forEach((takeoffId) => {
      const group = Selector.getObjectsByTakeoffId(takeoffId);

      allTakeoffs = allTakeoffs.concat(group);
    });

    this.selectObjects(allTakeoffs, isExternal);
  }

  private selectObjects(getObjectsToSelect: any[], isExternal: boolean) {
    const objects = getObjectsToSelect || [];

    const objectsToSelect = objects.filter((obj) => obj.selectable);
    if (objectsToSelect.length < 1) {
      ActiveCanvas.canvas.discardActiveObject();
      return;
    }

    const activeObjects = ActiveCanvas.canvas.getActiveObjects();
    const objectsAlreadySelected = activeObjects.length > 0 && activeObjects.every((x) => objectsToSelect.includes(x));
    if (!objectsAlreadySelected) {
      ActiveCanvas.canvas.discardActiveObject();
      ActiveCanvas.canvas.setActiveObject(objectsToSelect[objectsToSelect.length - 1], { isExternal } as any);
    }

    ActiveCanvas.canvas.requestRenderAll();
  }

  getObjectsByTakeoffId(takeoffId: string) {
    return Selector.getObjectsByTakeoffId(takeoffId);
  }

  getAllCountedTakeoffByGroupType(type: any) {
    return Selector.getAllCountedTakeoffByGroupTypes(type);
  }

  async setBackgroundImage(imageUrl: string, rotation: number, transformMatrix: TransformMatrix, timeLabel: string) {
    ActiveCanvas.backgroundCanvas.clear();
    const image = await this.setBackgroundImageAsync(imageUrl, { crossOrigin: 'anonymous' });
    this.applyBackgroundImage(image, transformMatrix, rotation, timeLabel, imageUrl);
  }

  private applyBackgroundImage(
    image: fabric.Image,
    transformMatrix: TransformMatrix,
    angle: number,
    timeLabel: string,
    imageUrl: string,
  ) {
    const imageOptions = {
      top: Config.DEFAULT_CENTER_TOP,
      left: Config.DEFAULT_CENTER_LEFT,
      stroke: 'red',
      originX: 'center',
      originY: 'center',
      angle,
    };

    //Set here because the values are required when calculating the translations in applyTransfrom
    image.top = Config.DEFAULT_CENTER_TOP;
    image.left = Config.DEFAULT_CENTER_LEFT;

    if (transformMatrix) {
      this.applyTransform(image, transformMatrix);
      delete imageOptions.angle;
      delete imageOptions.top;
      delete imageOptions.left;
    }

    image.setOptions(imageOptions);
    CallbackInvoker.invokeNotify(CANVAS_CALLBACK_NAME.drawingLoadedCallback);
    console.timeEnd(timeLabel);

    if (this.nextView) {
      this.setView(this.nextView);
      this.nextView = null;
    } else {
      const shouldChangeZoom = this.loadedDrawingUrl.value !== imageUrl;
      if (shouldChangeZoom) {
        this.fitToViewport();
      }
    }

    this.loadedDrawingUrl.next(imageUrl);
  }

  private setBackgroundImageAsync(imageOrImageUrl: fabric.Image | string, options?: fabric.IImageOptions) {
    return new Promise<fabric.Image>((resolve) => {
      ActiveCanvas.backgroundCanvas.setBackgroundImage(
        imageOrImageUrl,
        () => {
          const backgroundImage = ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image;
          resolve(backgroundImage);
        },
        options
      );
    });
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

    const options: any = this.canvasStyleMapper.mapToCanvasProperties(results.style);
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
        const coords = Calculate.getCanvasCoordsFromPatternCoords(x, y);

        options.left = coords.x;
        options.top = coords.y;
        options.ordinal += 1;
        // build a new shape and add to canvas for each object in results
        const newShape = ObjectFactory.buildCircle(options, options.left, options.top) as any;
        this.utilities.setObjectSpecialStyle(newShape);

        ActiveCanvas.canvas.add(newShape);
        resultsToSave.push(newShape);

        //add them to an array and save it up, clear the array after save
      }
    }

    ActiveCanvas.canvas.requestRenderAll();

    if (resultsToSave.length > 0) this.saveObjects(resultsToSave, options);

    resultsToSave.length = 0;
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

      const coords = Calculate.getCanvasCoordsFromPatternCoords(x, y);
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
      ActiveCanvas.canvas.add(newShape);
      newShape.className = match.className;
      reviewAnnotations.push(newShape);
    });

    this.utilities.hideAnnotations([
      AnnotationsConstants.GROUP_TYPE.polygonWorkspace,
      AnnotationsConstants.GROUP_TYPE.rectangleWorkspace,
      AnnotationsConstants.GROUP_TYPE.drawReviewResult,
    ]);

    this.changeReviewAnnotationZOrder(reviewAnnotations);
    ActiveCanvas.canvas.requestRenderAll();
  }

  public getExistingCounts(countableAnnotations: Annotation[]): Count[] {
    const counts: Count[] = [];
    countableAnnotations.forEach((counted) => {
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

      CallbackInvoker.invoke({
        name: CANVAS_CALLBACK_NAME.svgExportedCallback,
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
    CallbackInvoker.invokeNotify(CANVAS_CALLBACK_NAME.toggleAutoCountResultsCallback);
  }

  toggleDebugTools() {
    CallbackInvoker.invokeNotify(CANVAS_CALLBACK_NAME.toggleDebugToolsCallback);
  }

  copy() {
    if (this.copyInProgress) {
      return;
    }

    this.copyInProgress = true;

    CallbackInvoker.invoke({
      name: CANVAS_CALLBACK_NAME.copyAnnotationsCallback,
      type: 'keyboard',
      data: {},
    });

    window.setTimeout(() => {
      this.copyInProgress = false;
    }, 500);
  }

  paste() {
    if (this.pasteInProgress) {
      return;
    }

    this.pasteInProgress = true;

    CallbackInvoker.invoke({
      name: CANVAS_CALLBACK_NAME.pasteAnnotationsCallback,
      type: 'keyboard',
      data: {},
    });

    window.setTimeout(() => {
      this.pasteInProgress = false;
    }, 500);
  }

  undo() {
    this.undoInRun();
  }

  togglePolarModeOverride() {
    PolarUtils.override = true;
  }

  toggleDisconnect() {
    DisconnectUtils.isDisconnectIsActive = true;
  }

  toggleUncounted() {
    UncountUtils.isUncountedIsActive = true;
  }

  getViewportTransform() {
    return ActiveCanvas.canvas.viewportTransform;
  }

  filterAnnotationsByTakeoffIds(filterTakeoffIds: string[]) {
    CallbackInvoker.invoke({
      name: CANVAS_CALLBACK_NAME.filterAnnotationByTakeoffIds,
      type: 'notify',
      data: { filterTakeoffIds },
    });
  }

  getBackgroundCanvasTopLeft(): { left: number; top: number } {
    const result = { left: 0, top: 0 };
    const image = ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image;

    if (image) {
      result.left = image.width / 2 - image.left;
      result.top = image.height / 2 - image.top;
    }

    return result;
  }
}
