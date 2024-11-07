import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LinePatternType } from '@hcworkspace/shared/estimating/annotation-styles/model';
import {
  ActionType,
  Annotation,
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationType,
  CalibrationKnownLength,
  CircleStyle,
  CrudOperation,
  ImageName,
  LinkedView,
  OriginalImageConfig,
  RevisedImageConfig,
  SCALE_TO_BE_CALIBRATED_ID,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { Count, ResultsToDraw, SecondarySearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { getDefaultScale, Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing, TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import {
  CANVAS_CALLBACK_NAME,
  CanvasTool,
  CanvasToolSource,
  ConnectableLine,
  ConnectedObject,
  DecorationSpecialTypes,
  FABRIC_LEGEND_ID,
  FabricFreehandHighlighterAnnotation,
  FabricLegend,
  FabricLengthTakeoffCircleAnnotation,
  FabricLengthTakeoffLineAnnotation,
  FabricLineHighlighterLineAnnotation,
  FabricManualCountTakeoffAnnotation,
  FabricObject,
  FabricReviewCircle,
  ManualAlignStep,
  MiscFabricGroupType,
  MODES,
  MultiPageRunInfo,
  ObjectConnection,
  patternSearchToolName,
  scaleCalibrationToolName,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoService } from '@ngneat/transloco';
import { fabric } from 'fabric';
import { IEvent } from 'fabric/fabric-impl';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, firstValueFrom, of } from 'rxjs';
import { take } from 'rxjs/operators';
import { SharedGraphicalTakeoffFacade } from '../+state/shared-graphical-takeoff.facade';
import AnnotationsHelper from '../../../test/annotations/annotations-helper';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock';
import ActiveCanvas from './+state/active-canvas';
import { CanvasManager } from './canvas-manager';
import Config from './config/config';
import Constants, { REVIEW_COLOR } from './config/constants';
import { AnnotationDeleteProcessor } from './core/annotation-delete.processor';
import { AnnotationMergeProcessor } from './core/annotation-merge.processor';
import { AnnotationObjectLoader } from './core/annotation-object.loader';
import { AnnotationSplitProcessor } from './core/annotation-split.processor';
import Calculate from './core/calculate';
import CallbackInvoker from './core/callback-invoker';
import { CanvasBackgroundManager } from './core/canvas-background.manager';
import Connection from './core/connection';
import DataSerializer from './core/data-serializer';
import Decoration from './core/decoration';
import { DrawingCompareProcessor } from './core/drawing-compare.processor';
import { ObjectFactory } from './core/object-factory';
import Selector from './core/selector';
import Utilities from './core/utilities';
import { ObjectUtils } from './core/utilities.object';
import { PatternUtils } from './core/utilities.pattern';
import { PolarUtils } from './core/utilities.polar';
import WorkspaceUtil from './core/utilities.workspace';
import CursorEventsHandler from './events/cursor-events.handler';
import { KeyboardEventsHandler } from './events/keyboard-events.handler';
import ObjectEventsHandler from './events/object-events.handler';
import PanZoomEventsHandler from './events/pan-zoom-events.handler';
import { PositionSettings } from './extensions/fabric.extensions.mep-canvas';
import { FabricExtensionsService } from './extensions/fabric.extensions.service';
import { CanvasToolHandlersProvider } from './tools/canvas-tool-handlers.provider';
import { CanvasToolHandler } from './tools/tool.handler';
import { CanvasToolsHandler } from './tools/tools.handler';
import { CanvasStyleMapper } from './utils/canvas-style-mapper';
import { RequestUtils } from './utils/request-utils';

describe('CanvasManager', () => {
  let annotationDeleteProcessor: AnnotationDeleteProcessor;
  let annotationMergeProcessor: AnnotationMergeProcessor;
  let annotationObjectInfo: AnnotationObjectInfo;
  let annotationObjectLoader: AnnotationObjectLoader;
  let annotationSplitProcessor: AnnotationSplitProcessor;
  let calculate: Calculate;
  let canvasBackgroundManager: CanvasBackgroundManager;
  let canvasStyleMapper: CanvasStyleMapper;
  let canvasToolHandlersProvider: CanvasToolHandlersProvider;
  let canvasToolsHandler: CanvasToolsHandler;
  let connection: Connection;
  let cursorEventsHandler: CursorEventsHandler;
  let dataSerializer: DataSerializer;
  let decoration: Decoration;
  let dialogService: MepDialogService;
  let drawingCompareProcessor: DrawingCompareProcessor;
  let drawingsApi: DrawingsApi;
  let fabricExtensionsService: FabricExtensionsService;
  let keyboardEventsHandler: KeyboardEventsHandler;
  let objectEventsHandler: ObjectEventsHandler;
  let objectFactory: ObjectFactory;
  let panZoomEventsHandler: PanZoomEventsHandler;
  let patternUtils: PatternUtils;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let translocoService: TranslocoService;
  let utilities: Utilities;
  let workspaceUtil: WorkspaceUtil;

  let spyResults;
  let spies;

  beforeEach(() => {
    annotationDeleteProcessor = MockService(AnnotationDeleteProcessor);
    spyOnAllFunctions(annotationDeleteProcessor);

    annotationMergeProcessor = MockService(AnnotationMergeProcessor);
    spyOnAllFunctions(annotationMergeProcessor);

    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOnAllFunctions(annotationObjectInfo);

    annotationSplitProcessor = MockService(AnnotationSplitProcessor);
    spyOnAllFunctions(annotationSplitProcessor);

    canvasToolsHandler = MockService(CanvasToolsHandler);
    spyOnAllFunctions(canvasToolsHandler);

    calculate = MockService(Calculate);
    spyOnAllFunctions(calculate);

    canvasBackgroundManager = MockService(CanvasBackgroundManager);
    spyOnAllFunctions(canvasBackgroundManager);

    canvasStyleMapper = MockService(CanvasStyleMapper);

    canvasToolHandlersProvider = MockService(CanvasToolHandlersProvider);
    spyOnAllFunctions(canvasToolHandlersProvider);

    connection = MockService(Connection);
    spyOnAllFunctions(connection);

    cursorEventsHandler = MockService(CursorEventsHandler);
    spyOnAllFunctions(cursorEventsHandler);

    dataSerializer = MockService(DataSerializer);
    spyOnAllFunctions(dataSerializer);

    decoration = MockService(Decoration);
    spyOnAllFunctions(decoration);
    (decoration.drawLengthText as jest.Mock).mockImplementation((text: string, options: any) =>
      Object.assign(
        { specialType: DecorationSpecialTypes.lengthDecoration, text: text, set: jest.fn().mockName('decoration.set') },
        options
      )
    );

    drawingCompareProcessor = MockService(DrawingCompareProcessor);
    spyOnAllFunctions(drawingCompareProcessor);

    drawingsApi = MockService(DrawingsApi, {
      get isReviewingPages$() {
        return of(false);
      },
    });

    fabricExtensionsService = MockService(FabricExtensionsService);
    spyOnAllFunctions(fabricExtensionsService);

    keyboardEventsHandler = MockService(KeyboardEventsHandler);
    spyOnAllFunctions(keyboardEventsHandler);

    objectEventsHandler = MockService(ObjectEventsHandler);
    spyOnAllFunctions(objectEventsHandler);

    objectFactory = MockService(ObjectFactory);
    spyOnAllFunctions(objectFactory);

    panZoomEventsHandler = MockService(PanZoomEventsHandler);
    spyOnAllFunctions(panZoomEventsHandler);

    patternUtils = MockService(PatternUtils);
    spyOnAllFunctions(patternUtils);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasMode() {
        return signal(MODES.select);
      },
      get takeoffEditingDisabled() {
        return signal(false);
      },
      get loadedDrawingId() {
        return signal('drawing-id-1');
      },
      get loadedDrawingScale() {
        return signal({ scaleType: ScaleType.Imperial } as Scale);
      },
      get canvasTool() {
        return signal(undefined);
      },
      get areAnnotationsHidden() {
        return signal(false);
      },
      get takeoffInProgress() {
        return signal(undefined);
      },
      get multiPageRunInfo() {
        return signal(undefined);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);
    (sharedGraphicalTakeoffFacade.waitDrawingLoadedForAnnotations as jest.Mock).mockImplementation(() => {
      return new Promise<boolean>((resolve) => {
        resolve(true);
      });
    });

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    workspaceUtil = MockService(WorkspaceUtil);
    spyOnAllFunctions(workspaceUtil);

    annotationObjectLoader = MockService(AnnotationObjectLoader);
    spyOnAllFunctions(annotationObjectLoader);

    translocoService = MockService(TranslocoService);
    spyOnAllFunctions(translocoService);

    dialogService = MockService(MepDialogService);

    annotationObjectLoader = MockService(AnnotationObjectLoader);
    spyOnAllFunctions(annotationObjectLoader);

    fabric.MepCanvas ||= function () {} as any;
    jest.spyOn(fabric, 'MepCanvas').mockImplementation(function () {
      return Object.assign(this, FabricCanvasMock.getCanvas());
    });
    jest.spyOn(fabric, 'isWebglSupported').mockReturnValue(true);

    ActiveCanvas.backgroundCanvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.foregroundCanvas = FabricCanvasMock.getCanvas();

    jest.spyOn(ActiveCanvas, 'setPosition');
    jest.spyOn(ActiveCanvas, 'absolutePan');
    jest.spyOn(ActiveCanvas, 'relativePan');
    jest.spyOn(ActiveCanvas, 'setZoom');
    jest.spyOn(ActiveCanvas, 'zoomToPoint');
    jest.spyOn(ActiveCanvas, 'requestRenderAll');
    jest.spyOn(ActiveCanvas, 'fitToViewport');
    jest.spyOn(ActiveCanvas, 'fitImageToViewport').mockImplementation();
    jest.spyOn(ActiveCanvas, 'applyBackgroundImageOptions');
    jest.spyOn(ActiveCanvas, 'setBackgroundImageAsync');
    jest.spyOn(ActiveCanvas, 'applyTransform');
    jest.spyOn(ActiveCanvas, 'setOverlayImageAsync').mockReturnValue(Promise.resolve());
    jest.spyOn(ActiveCanvas, 'setCanvasTextureSize');
    jest.spyOn(ActiveCanvas, 'removeImageColorFilters');
    jest.spyOn(ActiveCanvas, 'applyColorToImage');
    jest.spyOn(ActiveCanvas, 'applyOverlayImageOptions').mockReturnValue(undefined);
    jest.spyOn(ActiveCanvas, 'resetTransform');
    jest.spyOn(ActiveCanvas, 'invertTransformMatrix');
    jest.spyOn(ActiveCanvas, 'disposeFilterBackend');

    CallbackInvoker.invoke = () => {};
    jest.spyOn(CallbackInvoker, 'invoke');
    jest.spyOn(CallbackInvoker, 'invokeKeyboard');
    jest.spyOn(CallbackInvoker, 'invokeNotify');
    jest.spyOn(CallbackInvoker, 'invokeToggleForegroundCanvasCallback');
    jest.spyOn(CallbackInvoker, 'setCallbackHandler');

    jest.spyOn(Utilities, 'disableAll');
    jest.spyOn(Utilities, 'setCursors');
    jest.spyOn(Utilities, 'showAnnotations');

    spyResults = {
      Selector: {
        getGroupByObject: [],
        getObjectGroup: [],
        getObjectsByTakeoffId: [],
      },
    };

    jest.spyOn(Selector, 'getGroupByObject').mockImplementation(() => spyResults.Selector.getGroupByObject);
    jest.spyOn(Selector, 'getObjectGroup').mockImplementation(() => spyResults.Selector.getObjectGroup);
    jest.spyOn(Selector, 'getObjectsByTakeoffId').mockImplementation(() => spyResults.Selector.getObjectsByTakeoffId);

    spies = {
      fabric: {
        util: {
          getKlass: {},
        },
      },
    };

    jest.spyOn(fabric.util, 'getKlass').mockImplementation((type) => {
      if (!spies.fabric.util.getKlass[type]) {
        spies.fabric.util.getKlass[type] = {};
      }
      if (!spies.fabric.util.getKlass[type].fromObject) {
        spies.fabric.util.getKlass[type].fromObject = jest
          .fn()
          .mockName(`[${type}]fromObject`)
          .mockImplementation((o, cb) => cb(Object.assign({ type, enlivened: true }, o)));
      }

      return { fromObject: spies.fabric.util.getKlass[type].fromObject };
    });

    jest.spyOn(window, 'setTimeout');

    TestBed.configureTestingModule({
      providers: [
        { provide: AnnotationDeleteProcessor, useValue: annotationDeleteProcessor },
        { provide: AnnotationMergeProcessor, useValue: annotationMergeProcessor },
        { provide: AnnotationObjectInfo, useValue: annotationObjectInfo },
        { provide: AnnotationObjectLoader, useValue: annotationObjectLoader },
        { provide: AnnotationSplitProcessor, useValue: annotationSplitProcessor },
        { provide: Calculate, useValue: calculate },
        { provide: CanvasToolsHandler, useValue: canvasToolsHandler },
        { provide: CanvasBackgroundManager, useValue: canvasBackgroundManager },
        { provide: CanvasStyleMapper, useValue: canvasStyleMapper },
        { provide: CanvasToolHandlersProvider, useValue: canvasToolHandlersProvider },
        { provide: Connection, useValue: connection },
        { provide: CursorEventsHandler, useValue: cursorEventsHandler },
        { provide: DataSerializer, useValue: dataSerializer },
        { provide: Decoration, useValue: decoration },
        { provide: DrawingCompareProcessor, useValue: drawingCompareProcessor },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: FabricExtensionsService, useValue: fabricExtensionsService },
        { provide: KeyboardEventsHandler, useValue: keyboardEventsHandler },
        { provide: MepDialogService, useValue: dialogService },
        { provide: ObjectEventsHandler, useValue: objectEventsHandler },
        { provide: ObjectFactory, useValue: objectFactory },
        { provide: PanZoomEventsHandler, useValue: panZoomEventsHandler },
        { provide: PatternUtils, useValue: patternUtils },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: TranslocoService, useValue: translocoService },
        { provide: Utilities, useValue: utilities },
        { provide: WorkspaceUtil, useValue: workspaceUtil },
        // using actual implementation of RequestUtils

        // injected by tool classes (which are not mocked) with injector
        { provide: AutocountApi, useValue: {} },
      ],
    });
  });

  let initOptions;
  beforeEach(() => {
    initOptions = {
      snapAngles: Config.snapAngles,
      callback: CallbackInvoker.invoke,
    };
    ActiveCanvas.detached = false;
  });

  afterEach(() => {
    ActiveCanvas.detached = false;
  });

  function buildDocs(length) {
    const annotationDocuments = [
      { type: 'circle', id: 0, order: 1 },
      { type: 'line', id: 1, order: 2 },
      { type: 'circle', id: 2, order: 3 },
      { type: 'line', id: 3, order: 4 },
      { type: 'circle', id: 4, order: 5 },
      { type: 'line', id: 5, order: 6 },
    ] as any as Annotation[];
    if (length) {
      annotationDocuments.length = length;
    }
    return annotationDocuments;
  }

  describe('constructor', () => {
    it('should initialize fabric extensions', () => {
      TestBed.inject(CanvasManager);
      expect(fabricExtensionsService.initialize).toHaveBeenCalled();
    });

    it('should pan and zoom to secondary search area when autocount tool is set with secondary search area', async () => {
      const secondarySearchArea = {
        centerX: 10,
        centerY: 20,
        width: 30,
        height: 40,
        orientation: 0,
      } as SecondarySearchArea;
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
        .mockImplementation(
          signal({ name: patternSearchToolName, source: CanvasToolSource.autoCountSearch, secondarySearchArea })
        );
      (ActiveCanvas.backgroundCanvas.getWidth as jest.Mock).mockReturnValue(800);
      (ActiveCanvas.backgroundCanvas.getHeight as jest.Mock).mockReturnValue(600);
      jest.spyOn(patternUtils, 'createSecondarySearchAreaRectangle').mockImplementation((area: SecondarySearchArea) => {
        return {
          left: area.centerX,
          top: area.centerY,
          width: area.width,
          height: area.height,
          strokeWidth: 2,
          aCoords: {
            tl: { x: area.centerX - area.width / 2, y: area.centerY - area.height / 2 },
            br: { x: area.centerX + area.width / 2, y: area.centerY + area.height / 2 },
          },
        } as fabric.Rect;
      });

      const canvasManager = TestBed.inject(CanvasManager);

      await Promise.resolve();

      expect(ActiveCanvas.setPosition).toHaveBeenCalledWith({ x: 350, y: 200, scale: 5 });
    });

    it('should enable foreground canvas if a foreground canvas tool is active', async () => {
      const canvasTool = signal<CanvasTool>(undefined);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(canvasTool);

      const canvasManager = TestBed.inject(CanvasManager);

      await Promise.resolve(); // effect is executed after microtask
      expect(CallbackInvoker.invokeToggleForegroundCanvasCallback).toHaveBeenCalledWith(false);

      canvasTool.set({ name: AnnotationGroupType.lengthTakeoff });
      await Promise.resolve();
      expect(CallbackInvoker.invokeToggleForegroundCanvasCallback).toHaveBeenCalledWith(true);
    });

    it('should clear selection when a tool is activated', async () => {
      const canvasTool = signal<CanvasTool>(undefined);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(canvasTool);

      TestBed.inject(CanvasManager);

      await Promise.resolve(); // effect is executed after microtask
      expect(utilities.clearSelection).not.toHaveBeenCalled();

      canvasTool.set({ name: AnnotationGroupType.lengthTakeoff });
      await Promise.resolve();
      expect(utilities.clearSelection).toHaveBeenCalled();
    });

    it(`should set all objects' selection behavior when tool changes`, async () => {
      const canvasTool = signal<CanvasTool>(undefined);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(canvasTool);

      TestBed.inject(CanvasManager);

      await Promise.resolve(); // effect is executed after microtask
      expect(utilities.setAllObjectsSelectionBehavior).toHaveBeenCalledTimes(1);

      canvasTool.set({ name: AnnotationGroupType.note });
      await Promise.resolve();
      expect(utilities.setAllObjectsSelectionBehavior).toHaveBeenCalledTimes(2);
    });
  });

  describe('init', () => {
    it('should bind event handlers', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.init(initOptions);

      expect(objectEventsHandler.bindObjectEvents).toHaveBeenCalled();
      expect(keyboardEventsHandler.bindDocumentEvents).toHaveBeenCalled();
      expect(cursorEventsHandler.bindCursorEvents).toHaveBeenCalled();
      expect(panZoomEventsHandler.bindPanZoomEvents).toHaveBeenCalled();
    });

    it('should bind tools', () => {
      const foregroundAnnotationTool: CanvasToolHandler = {
        onMouseUp: (ev: IEvent<MouseEvent>) => {},
      } as CanvasToolHandler;
      const mainAnnotationTool: CanvasToolHandler = { onKeyDown(ev: IEvent) {} } as CanvasToolHandler;

      (canvasToolHandlersProvider.getForegroundCanvasToolHandlers as jest.Mock).mockReturnValue([
        foregroundAnnotationTool,
      ]);
      (canvasToolHandlersProvider.getMainCanvasToolHandlers as jest.Mock).mockReturnValue([mainAnnotationTool]);

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.init(initOptions);

      expect(canvasToolsHandler.bindTools).toHaveBeenCalledWith(ActiveCanvas.foregroundCanvas, [
        foregroundAnnotationTool,
      ]);
      expect(canvasToolsHandler.bindTools).toHaveBeenCalledWith(ActiveCanvas.canvas, [mainAnnotationTool]);
    });

    it('should set canvasBackgroundManager viewport', async () => {
      jest.spyOn(ActiveCanvas, 'position$', 'get').mockReturnValue(
        of({
          scale: 2,
          x: 10,
          y: 20,
          width: 600,
          height: 400,
        })
      );

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.init(initOptions);

      const viewport = await firstValueFrom(canvasBackgroundManager.viewport$);
      expect(viewport).toEqual({
        scale: 2,
        left: 310,
        top: 170,
        width: 600,
        height: 400,
        origin: 'center',
        xOrientation: 'right-to-left',
        yOrientation: 'bottom-to-top',
      });
    });

    it('should set PolarUtils.polarCountEnabled', () => {
      [null, undefined, false, true].forEach((testCase) => {
        const canvasManager = TestBed.inject(CanvasManager);
        canvasManager.init({
          polarCountEnabled: testCase,
          snapAngles: Config.snapAngles,
          callback: CallbackInvoker.invoke,
        } as Parameters<CanvasManager['init']>[0]);

        expect(PolarUtils.polarCountEnabled).toEqual(Boolean(testCase));
      });
    });

    it('should not reset polar mode', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      jest.spyOn(canvasManager, 'setPolarMode');

      canvasManager.init({
        snapAngles: Config.snapAngles,
        callback: CallbackInvoker.invoke,
        canvasId: 'annotationCanvas',
      } as Parameters<CanvasManager['init']>[0]);

      expect(canvasManager.setPolarMode).not.toHaveBeenCalledWith(false);
    });

    it('should set showPointText', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.init({ ...initOptions, showPointText: true });

      expect(Config.showPointText).toBeTruthy();
    });

    it('should call setTextureSize to (re)set the default fabric texture size', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      jest.spyOn(canvasManager, 'setTextureSize').mockImplementation();

      canvasManager.init(initOptions);

      expect(canvasManager.setTextureSize).toHaveBeenCalledWith(2048);
    });

    it('should set initialized canvas manager on ActiveCanvasService', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.init(initOptions);

      expect(sharedGraphicalTakeoffFacade.toggleIsInitializedCanvasManager).toHaveBeenCalledWith(true);
    });

    it('should set background rendering mode to "default" if drawing pages are being reviewed', async () => {
      const isReviewingPages$ = new BehaviorSubject(false);
      jest.spyOn(drawingsApi, 'isReviewingPages$', 'get').mockReturnValue(isReviewingPages$);
      ActiveCanvas.zoom$ = of(5); // zoom > 1, should prefer pdf if not reviewing pages

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.init(initOptions);
      expect(await firstValueFrom(canvasBackgroundManager.preferredRenderingMode$)).toEqual('pdf');

      isReviewingPages$.next(true);
      expect(await firstValueFrom(canvasBackgroundManager.preferredRenderingMode$)).toEqual('default');
    });
  });

  describe('bindConnectedObjects', () => {
    it('should bind all canvas connected objects when no other objects are specified ', () => {
      const objects = [{ id: 'someObjectId' }, { id: 'anotherObjectId' }];
      (ActiveCanvas.canvas.getObjects as jest.Mock).mockReturnValue([...objects] as any);
      const canvasManager = TestBed.inject(CanvasManager);

      canvasManager.bindConnectedObjects();

      expect(connection.bindConnectedObjects).toHaveBeenCalledWith(objects);
    });

    it('should bind connected objects', () => {
      const objects = [{ id: 'someObjectId' }, { id: 'anotherObjectId' }];
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.bindConnectedObjects(objects);

      expect(connection.bindConnectedObjects).toHaveBeenCalledWith(objects);
    });
  });

  describe('pauseActiveTool()', () => {
    it('should set the ActiveTool.tool.paused property to true', () => {
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
        .mockImplementation(signal({ name: AnnotationGroupType.linkedView, paused: false }));
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.pauseActiveTool();

      expect(sharedGraphicalTakeoffFacade.setCanvasTool).toHaveBeenCalledWith(
        { name: AnnotationGroupType.linkedView, paused: true },
        false
      );
    });
  });

  describe('resumeActiveTool()', () => {
    it('should set the ActiveTool.tool.paused property to false', () => {
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
        .mockImplementation(signal({ name: AnnotationGroupType.linkedView, paused: true }));
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.resumeActiveTool();

      expect(sharedGraphicalTakeoffFacade.setCanvasTool).toHaveBeenCalledWith(
        { name: AnnotationGroupType.linkedView, paused: false },
        false
      );
    });
  });

  describe('changeMode', () => {
    beforeEach(() => {
      ActiveCanvas.detached = false;
      jest.spyOn(Utilities, 'showAnnotations').mockClear();
    });

    it('should change active mode with new value', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockImplementation(signal<MODES>(MODES.pan));
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.changeMode(MODES.pan);
      expect(Utilities.showAnnotations).toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.changeCanvasMode).toHaveBeenCalledWith(MODES.select);
    });

    it('should change active mode to select when the same mode is called', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockImplementation(signal<MODES>(MODES.pan));
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.changeMode(MODES.select);
      expect(Utilities.showAnnotations).toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.changeCanvasMode).toHaveBeenCalledWith(MODES.select);
    });

    [true, false].forEach((hideAnnotations) => {
      it(`should ${
        hideAnnotations ? 'not' : ''
      } show annotations on canvas if tool is not autoCount and sharedGraphicalTakeoffFacade.areAnnotationsHidden = "${hideAnnotations}"`, () => {
        jest.spyOn(sharedGraphicalTakeoffFacade, 'areAnnotationsHidden').mockReturnValue(hideAnnotations);
        const canvasManager = TestBed.inject(CanvasManager);
        canvasManager.changeMode(MODES.select);

        if (hideAnnotations) {
          expect(Utilities.showAnnotations).not.toHaveBeenCalled();
        } else {
          expect(Utilities.showAnnotations).toHaveBeenCalled();
        }
      });
    });

    [MODES.select].forEach((mode) =>
      it(`should enable selection if mode is "${mode}"`, () => {
        const canvasManager = TestBed.inject(CanvasManager);
        canvasManager.changeMode(mode);
        expect(ActiveCanvas.canvas.selection).toBe(true);
      })
    );

    [MODES.pan].forEach((mode) =>
      it(`should disable selection if mode is "${mode}"`, () => {
        jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockImplementation(signal<MODES>(mode));
        ActiveCanvas.detached = true;
        const canvasManager = TestBed.inject(CanvasManager);
        canvasManager.changeMode(mode);
        expect(ActiveCanvas.canvas.selection).toBe(false);
      })
    );
  });

  describe('cancelLinkToEstimatingStep', () => {
    it('should do nothing, if takeoff is not in progress', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'takeoffInProgress').mockReturnValue(null);
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.cancelLinkToEstimatingStep();

      expect(sharedGraphicalTakeoffFacade.startTakeoff).not.toHaveBeenCalled();
    });

    it('should do nothing, if takeoff in progress step is NOT link to estimating', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'takeoffInProgress').mockReturnValue({
        isLinkToEstimatingStep: false,
        takeoffId: 'test-takeoff-id',
        itemDescription: undefined,
        annotationGroupType: AnnotationGroupType.lengthTakeoff,
        canDraw: true,
      });
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.cancelLinkToEstimatingStep();

      expect(sharedGraphicalTakeoffFacade.startTakeoff).not.toHaveBeenCalled();
    });

    it('should set takeoff tool from takeoff in progress command, if takeoff in progress step is link to estimating', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'takeoffInProgress').mockReturnValue({
        takeoffId: 'test-takeoff-id',
        itemDescription: 'Test Description',
        annotationGroupType: AnnotationGroupType.lengthTakeoff,
        isLinkToEstimatingStep: true,
        canDraw: true,
      });
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.cancelLinkToEstimatingStep();

      expect(sharedGraphicalTakeoffFacade.startTakeoff).toHaveBeenCalledWith({
        takeoffId: 'test-takeoff-id',
        itemDescription: 'Test Description',
        annotationGroupType: AnnotationGroupType.lengthTakeoff,
        isLinkToEstimatingStep: false,
        canDraw: true,
      });
    });
  });

  describe('changeAnnotationZOrder', function () {
    let objToChange;
    beforeEach(function () {
      objToChange = {};
    });

    const GROUP_ID = 'gid';
    let groupObj1, groupObj2;
    beforeEach(function () {
      objToChange.groupId = GROUP_ID;
      groupObj1 = { groupId: GROUP_ID, id: 'go1' };
      groupObj2 = { groupId: GROUP_ID, id: 'go2' };
      spyResults.Selector.getGroupByObject = [groupObj1, groupObj2];
    });

    it('"forward" should bring group forward', function () {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.changeAnnotationZOrder(objToChange, 'forward');

      expect((ActiveCanvas.canvas.bringForward as jest.Mock).mock.calls.length).toBe(2);
      expect(ActiveCanvas.canvas.bringForward).toHaveBeenCalledWith(groupObj1);
      expect(ActiveCanvas.canvas.bringForward).toHaveBeenCalledWith(groupObj2);

      expect(ActiveCanvas.canvas.sendBackwards).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.bringToFront).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.sendToBack).not.toHaveBeenCalled();
    });

    it('"backward" should send group backwards', function () {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.changeAnnotationZOrder(objToChange, 'backward');

      expect((ActiveCanvas.canvas.sendBackwards as jest.Mock).mock.calls.length).toBe(2);
      expect(ActiveCanvas.canvas.sendBackwards).toHaveBeenCalledWith(groupObj1);
      expect(ActiveCanvas.canvas.sendBackwards).toHaveBeenCalledWith(groupObj2);

      expect(ActiveCanvas.canvas.bringForward).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.bringToFront).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.sendToBack).not.toHaveBeenCalled();
    });

    it('"front" should bring group to front', function () {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.changeAnnotationZOrder(objToChange, 'front');

      expect((ActiveCanvas.canvas.bringToFront as jest.Mock).mock.calls.length).toBe(2);
      expect(ActiveCanvas.canvas.bringToFront).toHaveBeenCalledWith(groupObj1);
      expect(ActiveCanvas.canvas.bringToFront).toHaveBeenCalledWith(groupObj2);

      expect(ActiveCanvas.canvas.bringForward).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.sendBackwards).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.sendToBack).not.toHaveBeenCalled();
    });

    it('"back" should send group to back', function () {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.changeAnnotationZOrder(objToChange, 'back');

      expect((ActiveCanvas.canvas.sendToBack as jest.Mock).mock.calls.length).toBe(2);
      expect(ActiveCanvas.canvas.sendToBack).toHaveBeenCalledWith(groupObj1);
      expect(ActiveCanvas.canvas.sendToBack).toHaveBeenCalledWith(groupObj2);

      expect(ActiveCanvas.canvas.bringForward).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.sendBackwards).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.bringToFront).not.toHaveBeenCalled();
    });

    it('invalid value should change nothing', function () {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.changeAnnotationZOrder(objToChange, 'invalid' as any);

      expect(Selector.getObjectGroup).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.bringForward).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.sendBackwards).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.bringToFront).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.sendToBack).not.toHaveBeenCalled();
    });
  });

  describe('hideAnnotations', () => {
    it('should hide annotations', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.hideAnnotations();

      expect(utilities.hideAnnotations).toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.hideAnnotations).toHaveBeenCalled();
    });
  });

  describe('showAnnotations', () => {
    it('should show annotations', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.showAnnotations();

      expect(Utilities.showAnnotations).toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.showAnnotations).toHaveBeenCalled();
    });
  });

  describe('hideAnnotationsByTakeoffIdsOnCanvas', () => {
    it('should hide all objects including decorations', () => {
      // This is intended to cover the scenario of MEPLE-4035.
      const objects = AnnotationsHelper.generateAnnotationObjects.connectedLine(2, 'og', {
        takeoffId: 'takeoffToHide',
      });
      jest.spyOn(objects[0], 'set');
      jest.spyOn(objects[1], 'set');
      jest.spyOn(objects[2], 'set');

      const decoration = AnnotationsHelper.generateAnnotationObjects_circles(1);
      objects[1].decorations = [decoration];

      const canvasObjects = [objects[0], decoration, objects[1], objects[2]];
      (ActiveCanvas.canvas.getObjects as jest.Mock).mockReturnValue(canvasObjects);
      (objects[1].showDecorations as jest.Mock).mockImplementation(() => {
        canvasObjects.splice(canvasObjects.indexOf(decoration), 1);
      });
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.hideAnnotationsByTakeoffIdsOnCanvas(['takeoffToHide', 'extra-group']);

      expect(objects[0].set).toHaveBeenCalledWith({ visible: false, hidden: true });
      expect(objects[1].set).toHaveBeenCalledWith({ visible: false, hidden: true });
      expect(objects[2].set).toHaveBeenCalledWith({ visible: false, hidden: true });
    });

    it('should call requestRenderAll if any changed', () => {
      const objects = AnnotationsHelper.generateAnnotationObjects.connectedLine(2, 'og', {
        takeoffId: 'takeoffToHide',
        hidden: false,
        visible: true,
      });
      (ActiveCanvas.canvas.getObjects as jest.Mock).mockImplementation(() => [...objects]);
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.hideAnnotationsByTakeoffIdsOnCanvas(['takeoffToHide']);

      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should NOT call requestRenderAll if nothing changed', () => {
      const objects = AnnotationsHelper.generateAnnotationObjects.connectedLine(2, 'og', {
        takeoffId: 'takeoffToHide',
        hidden: true,
        visible: false,
      });
      (ActiveCanvas.canvas.getObjects as jest.Mock).mockReturnValue(objects);
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.hideAnnotationsByTakeoffIdsOnCanvas(['takeoffToHide']);

      expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();
    });
  });

  describe('enlivenObjects', () => {
    it('it should enliven annotation objects', () => {
      const annotationObject = { objects: buildDocs(2) as (Annotation & { order: number })[] };
      const canvasManager = TestBed.inject(CanvasManager);
      const result = canvasManager.enlivenObjects(annotationObject.objects);

      const fromObject0 = spies.fabric.util.getKlass[buildDocs(2)[0].type].fromObject.mock.calls;
      expect(
        fromObject0.some((call) => {
          return call[0].id === buildDocs(2)[0].id;
        })
      ).toBe(true);

      const expected = buildDocs(2).map((x: any) => {
        x.enlivened = true;
        return x;
      });
      expect(result).toEqual(expected);
    });
  });

  describe('resetZoom', () => {
    it('it should reset zoom for each canvas', () => {
      jest.spyOn(ActiveCanvas, 'setZoom').mockImplementation();
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.resetZoom();

      expect(ActiveCanvas.setZoom).toHaveBeenCalledWith(1);
    });
  });

  describe('changeZoom', () => {
    beforeEach(() => {
      jest.spyOn(ActiveCanvas, 'zoomToPoint').mockImplementation().mockClear();
    });

    it('should zoom in to center point if given a positive step', () => {
      (ActiveCanvas.backgroundCanvas.getZoom as jest.Mock).mockReturnValue(1.25);
      ActiveCanvas.backgroundCanvas.width = 800;
      ActiveCanvas.backgroundCanvas.height = 600;
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.changeZoom(1.25);

      expect(ActiveCanvas.zoomToPoint).toHaveBeenCalledWith(new fabric.Point(400, 300), 1.5625);
    });

    it('should zoom out from center point if given a negative step', () => {
      (ActiveCanvas.backgroundCanvas.getZoom as jest.Mock).mockReturnValue(1.5625);
      ActiveCanvas.backgroundCanvas.width = 800;
      ActiveCanvas.backgroundCanvas.height = 600;
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.changeZoom(-1.25);

      expect(ActiveCanvas.zoomToPoint).toHaveBeenCalledWith(new fabric.Point(400, 300), 1.25);
    });

    it('should not change zoom if given step is 0', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.changeZoom(0);

      expect(ActiveCanvas.zoomToPoint).not.toHaveBeenCalled();
    });
  });

  describe('setDrawingView', () => {
    it('should call setView if drawingId matches loaded drawingId without invoking CallbackInvoker', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      const setViewSpy = jest.spyOn(canvasManager, 'setView');
      const viewport = { a: 1, tx: 2, ty: 3 };
      jest.spyOn(ActiveCanvas, 'setPosition').mockImplementation();
      jest.spyOn(CallbackInvoker, 'invoke').mockClear();

      jest.spyOn(sharedGraphicalTakeoffFacade, 'loadedDrawingId').mockImplementation(signal('test'));

      canvasManager.setDrawingView('test', viewport);

      expect(setViewSpy).toHaveBeenCalledWith(viewport);
      expect(CallbackInvoker.invoke).not.toHaveBeenCalled();
      expect(ActiveCanvas.relativePan).not.toHaveBeenCalled();
    });

    it('should invoke the changeDrawing callback if drawingId does not match loaded drawingId', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      const setViewSpy = jest.spyOn(canvasManager, 'setView');
      const viewport = { a: 1, tx: 2, ty: 3 };

      jest.spyOn(sharedGraphicalTakeoffFacade, 'loadedDrawingId').mockImplementation(signal('not-match'));

      canvasManager.setDrawingView('drawingId', viewport);

      expect(setViewSpy).not.toHaveBeenCalled();
      expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(
        CANVAS_CALLBACK_NAME.changeDrawingCallBack,
        'drawingId'
      );
    });
  });

  describe('setView', () => {
    it('should call setPosition with viewport values', () => {
      const viewport = {
        tx: 1000,
        ty: 500,
        a: 80,
      };
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.setView(viewport);
      expect(ActiveCanvas.setPosition).toHaveBeenCalledWith({ scale: 80, x: 1000, y: 500 });
    });
  });

  describe('setViewport', () => {
    beforeEach(() => {
      const canvasManager = TestBed.inject(CanvasManager);
      jest.spyOn(canvasManager, 'fitToViewport');
    });

    it('should set viewport for each canvas and fit to viewport', () => {
      const viewport = {
        width: 1000,
        height: 500,
      };
      (sharedGraphicalTakeoffFacade.whenCanvasManagerIsInitialized as jest.Mock).mockImplementation((callback) => {
        callback();
      });
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.setViewport(viewport);

      [ActiveCanvas.canvas, ActiveCanvas.foregroundCanvas, ActiveCanvas.backgroundCanvas].forEach((canvas) => {
        expect(canvas.setDimensions).toHaveBeenCalledWith({
          width: viewport.width,
          height: viewport.height,
        });
      });
      expect(sharedGraphicalTakeoffFacade.toggleIsCanvasViewportSet).toHaveBeenCalledWith(true);
    });

    it('should not set viewport if canvas manager is not initialized', () => {
      const viewport = {
        width: 1000,
        height: 500,
      };
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.setViewport(viewport);

      [ActiveCanvas.canvas, ActiveCanvas.foregroundCanvas, ActiveCanvas.backgroundCanvas].forEach((canvas) => {
        expect(canvas.setDimensions).not.toHaveBeenCalledWith({
          width: viewport.width,
          height: viewport.height,
        });
      });
    });
  });

  describe('fitToViewport()', () => {
    it('should call fitToViewport from ActiveCanvas', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.fitToViewport();

      expect(ActiveCanvas.fitToViewport).toHaveBeenCalled();
    });
  });

  describe('setActualSize', () => {
    it('if background image is set, it should position to top left', () => {
      ActiveCanvas.backgroundCanvas.backgroundImage = {
        width: 4032,
        height: 2880,
        top: 75,
        left: 150,
        scaleX: 1.25,
        scaleY: 1.25,
      } as fabric.Image;
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.setActualSize();

      const expectedPosition: PositionSettings = { scale: 1, x: 2370, y: 1725 };
      expect(ActiveCanvas.setPosition).toHaveBeenCalledWith(expectedPosition);
    });

    it('if background image is NOT set, it should position to origin (0,0)', () => {
      ActiveCanvas.backgroundCanvas.backgroundImage = null;
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.setActualSize();

      const expectedPosition: PositionSettings = { scale: 1, x: 0, y: 0 };
      expect(ActiveCanvas.setPosition).toHaveBeenCalledWith(expectedPosition);
    });
  });

  describe('setOverlayImage', () => {
    beforeEach(() => {
      jest.clearAllMocks();
      jest.spyOn(ActiveCanvas, 'removeImageColorFilters').mockImplementation();
      jest.spyOn(ActiveCanvas, 'applyColorToImage').mockImplementation();
    });

    it('should load the overlay image', async () => {
      const backgroundImage = {
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
      } as fabric.Image;

      const overlayImage = {
        left: 200,
        top: 150,
        width: 2048,
        height: 4096,
        originX: 'center',
        originY: 'center',
        dispose: jest.fn().mockName('overlayImage.dispose') as any,
      } as fabric.Image;

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.init(initOptions);
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;
      ActiveCanvas.backgroundCanvas.overlayImage = overlayImage;

      await canvasManager.setOverlayImage({
        invertOverlayMatrix: false,
        overlayDrawingPath: 'revised.image.url',
        overlayMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        activeColor: '#id8946',
        overlayColor: '#rd1234',
      });

      expect(ActiveCanvas.setOverlayImageAsync).toHaveBeenCalledWith('revised.image.url', {
        crossOrigin: 'anonymous',
        globalCompositeOperation: 'multiply',
      });
      expect(ActiveCanvas.setCanvasTextureSize).toHaveBeenCalledWith([backgroundImage, overlayImage]);
      expect(ActiveCanvas.applyOverlayImageOptions).toHaveBeenCalledWith(
        { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        0,
        '#rd1234',
        1
      );

      const afterImageLoadedCallback = await canvasBackgroundManager.afterDefaultImageLoadedCallback$
        .pipe(take(1))
        .toPromise();
      afterImageLoadedCallback(backgroundImage);
      expect(ActiveCanvas.removeImageColorFilters).toHaveBeenCalledWith(backgroundImage);
      expect(ActiveCanvas.applyColorToImage).toHaveBeenCalledWith(backgroundImage, '#id8946');
    });

    it('should load overlay with inverted matrix if requested', async () => {
      const backgroundImage = {
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
      } as fabric.Image;

      const overlayImage = {
        left: 200,
        top: 150,
        width: 2048,
        height: 4096,
        originX: 'center',
        originY: 'center',
        dispose: jest.fn().mockName('overlayImage.dispose') as any,
      } as fabric.Image;

      (ActiveCanvas.invertTransformMatrix as jest.Mock).mockImplementation((m: TransformMatrix) => ({
        a: m.d,
        b: m.c,
        c: m.b,
        d: m.a,
        tx: m.ty,
        ty: m.tx,
      }));

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.init(initOptions);
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;
      ActiveCanvas.backgroundCanvas.overlayImage = overlayImage;

      await canvasManager.setOverlayImage({
        invertOverlayMatrix: true,
        overlayDrawingPath: 'revised.image.url',
        overlayMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        activeColor: '#id8946',
        overlayColor: '#rd1234',
        activeOpacity: 0.88,
        overlayOpacity: 0.77,
      });

      expect(overlayImage.dispose).toHaveBeenCalledBefore(jest.spyOn(ActiveCanvas, 'setOverlayImageAsync'));
      expect(ActiveCanvas.setOverlayImageAsync).toHaveBeenCalledWith('revised.image.url', {
        crossOrigin: 'anonymous',
        globalCompositeOperation: 'multiply',
      });
      expect(ActiveCanvas.setCanvasTextureSize).toHaveBeenCalledWith([backgroundImage, overlayImage]);
      expect(ActiveCanvas.applyOverlayImageOptions).toHaveBeenCalledWith(
        { a: 4, b: 3, c: 2, d: 1, tx: 6, ty: 5 },
        0,
        '#rd1234',
        0.77
      );

      const afterImageLoadedCallback = await canvasBackgroundManager.afterDefaultImageLoadedCallback$
        .pipe(take(1))
        .toPromise();
      afterImageLoadedCallback(backgroundImage);
      expect(ActiveCanvas.removeImageColorFilters).toHaveBeenCalledWith(backgroundImage);
      expect(ActiveCanvas.applyColorToImage).toHaveBeenCalledWith(backgroundImage, '#id8946');
    });

    it('should load the overlay image but use the default colors if colors arent set', async () => {
      const backgroundImage = {
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
      } as fabric.Image;

      const overlayImage = {
        left: 200,
        top: 150,
        width: 2048,
        height: 4096,
        originX: 'center',
        originY: 'center',
        dispose: jest.fn().mockName('overlayImage.dispose') as any,
      } as fabric.Image;

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.init(initOptions);
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;
      ActiveCanvas.backgroundCanvas.overlayImage = overlayImage;

      await canvasManager.setOverlayImage({
        invertOverlayMatrix: false,
        overlayDrawingPath: 'overlay.image.url',
        overlayMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
      });

      expect(ActiveCanvas.applyOverlayImageOptions).toHaveBeenCalledWith(
        { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        0,
        '#012394',
        1
      );

      const afterImageLoadedCallback = await canvasBackgroundManager.afterDefaultImageLoadedCallback$
        .pipe(take(1))
        .toPromise();
      afterImageLoadedCallback(backgroundImage);
      expect(ActiveCanvas.applyColorToImage).toHaveBeenCalledWith(backgroundImage, '#A10000');
    });
  });

  describe('removeOverlayImage', () => {
    it('should remove the overlay image from the background canvas and reset background manager observables', async () => {
      jest.spyOn(ActiveCanvas, 'removeImageColorFilters').mockImplementation();
      jest.spyOn(ActiveCanvas, 'applyColorToImage').mockClear();
      const overlayImage = {
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
        dispose: jest.fn().mockName('overlayImage.dispose') as any,
      } as fabric.Image;

      const canvasManager = TestBed.inject(CanvasManager);
      jest.spyOn(canvasManager, 'loadDrawing').mockImplementation(() => {
        return new Promise((resolve) => {
          resolve();
        });
      });
      jest.spyOn(canvasManager, 'fitToViewport');

      ActiveCanvas.zoom$ = of(5); // zoom > 1, should prefer pdf if overlay is off
      canvasManager.init(initOptions);

      ActiveCanvas.backgroundCanvas.overlayImage = overlayImage;
      await canvasManager.removeOverlayImage();

      expect(overlayImage.dispose).toHaveBeenCalled();
      expect(ActiveCanvas.backgroundCanvas.overlayImage).toBeNull();

      const preferredRenderingMode = await canvasBackgroundManager.preferredRenderingMode$.pipe(take(1)).toPromise();
      expect(preferredRenderingMode).toBe('pdf');

      const afterImageLoadedCallback = await canvasBackgroundManager.afterDefaultImageLoadedCallback$
        .pipe(take(1))
        .toPromise();
      afterImageLoadedCallback({} as fabric.Image);
      expect(ActiveCanvas.removeImageColorFilters).toHaveBeenCalled();
      expect(ActiveCanvas.applyColorToImage).not.toHaveBeenCalled();
    });
  });

  describe('cancelRun()', () => {
    [true, false].forEach((value) =>
      it(`it should fire cancel run for each canvas with isExternal ${value}`, () => {
        const canvasManager = TestBed.inject(CanvasManager);
        canvasManager.cancelRun(value);

        expect(ActiveCanvas.canvas.fire).toHaveBeenCalledWith(Constants.EVENTS.cancelRun, { isExternal: value });
        expect(ActiveCanvas.foregroundCanvas.fire).toHaveBeenCalledWith(Constants.EVENTS.cancelRun, {
          isExternal: value,
        });
      })
    );

    it(`it should not error if the canvas is null`, () => {
      ActiveCanvas.canvas = null;
      ActiveCanvas.foregroundCanvas = null;
      const canvasManager = TestBed.inject(CanvasManager);

      expect(canvasManager.cancelRun).not.toThrow();
    });
  });

  describe('endRun()', () => {
    [true, false].forEach((continueRun) =>
      it(`it should fire end run for each canvas with continueRun ${continueRun}`, () => {
        const canvasManager = TestBed.inject(CanvasManager);
        jest.spyOn(canvasManager, 'resumeActiveTool');
        canvasManager.endRun(continueRun);

        const args = {
          continueRun,
        };
        expect(ActiveCanvas.canvas.fire).toHaveBeenCalledWith(Constants.EVENTS.endRun, args);
        expect(ActiveCanvas.foregroundCanvas.fire).toHaveBeenCalledWith(Constants.EVENTS.endRun, args);
        expect(canvasManager.resumeActiveTool).toHaveBeenCalled();
      })
    );
  });

  describe('undoInRun()', () => {
    it(`it should fire undo in run for each canvas`, () => {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.undoInRun();

      expect(ActiveCanvas.canvas.fire).toHaveBeenCalledWith(Constants.EVENTS.undoInRun);
      expect(ActiveCanvas.foregroundCanvas.fire).toHaveBeenCalledWith(Constants.EVENTS.undoInRun);
    });
  });

  describe('setElevation()', () => {
    it('should set elevation value', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.setElevation(10);

      expect(sharedGraphicalTakeoffFacade.setElevationValue).toHaveBeenCalledWith(10);
    });
  });

  describe('sendElevationChange()', () => {
    it(`it should fire sendElevationChange for each canvas`, () => {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.sendElevationChange(1);

      expect(ActiveCanvas.canvas.fire).toHaveBeenCalledWith(Constants.EVENTS.setElevation, { elevation: 1 });
      expect(ActiveCanvas.foregroundCanvas.fire).toHaveBeenCalledWith(Constants.EVENTS.setElevation, { elevation: 1 });
    });
  });

  describe('updateLockAndSaveGroups()', () => {
    beforeEach(() => {
      const canvasManager = TestBed.inject(CanvasManager);
      jest.spyOn(canvasManager, 'saveObjects');
    });

    it('should save locked objects for groups that support it', () => {
      const unsupportedGroup = [{ id: FABRIC_LEGEND_ID, groupType: MiscFabricGroupType.legend }] as FabricLegend[];
      const supportedGroup1 = [
        { id: 'test-id-1-1', locked: true, groupType: AnnotationGroupType.manualCountTakeoff },
        { id: 'test-id-1-2', locked: true, groupType: AnnotationGroupType.manualCountTakeoff },
      ] as FabricManualCountTakeoffAnnotation[];
      const supportedGroup2 = [
        { id: 'test-id-2-1', locked: false, groupType: AnnotationGroupType.freehandHighlighter },
        { id: 'test-id-2-2', locked: false, groupType: AnnotationGroupType.freehandHighlighter },
      ] as FabricFreehandHighlighterAnnotation[];
      (annotationObjectInfo.supportsLock as jest.Mock).mockImplementation(
        (x) => x.groupType !== MiscFabricGroupType.legend
      );
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateLockAndSaveGroups([unsupportedGroup, supportedGroup1, supportedGroup2], true);

      expect(supportedGroup1[0].locked).toEqual(true);
      expect(supportedGroup1[1].locked).toEqual(true);
      expect(supportedGroup2[0].locked).toEqual(true);
      expect(supportedGroup2[1].locked).toEqual(true);

      expect(dataSerializer.saveAnnotationGroups).toHaveBeenCalledWith(
        [
          { group: supportedGroup1, crudOperation: CrudOperation.save },
          { group: supportedGroup2, crudOperation: CrudOperation.save },
        ],
        {}
      );
    });

    it('should save unlocked objects for groups that support it', () => {
      const unsupportedGroup = [{ id: FABRIC_LEGEND_ID, groupType: MiscFabricGroupType.legend }] as FabricLegend[];
      const supportedGroup1 = [
        { id: 'test-id-1-1', locked: true, groupType: AnnotationGroupType.manualCountTakeoff },
        { id: 'test-id-1-2', locked: true, groupType: AnnotationGroupType.manualCountTakeoff },
      ] as FabricManualCountTakeoffAnnotation[];
      const supportedGroup2 = [
        { id: 'test-id-2-1', locked: false, groupType: AnnotationGroupType.freehandHighlighter },
        { id: 'test-id-2-2', locked: false, groupType: AnnotationGroupType.freehandHighlighter },
      ] as FabricFreehandHighlighterAnnotation[];
      (annotationObjectInfo.supportsLock as jest.Mock).mockImplementation(
        (x) => x.groupType !== MiscFabricGroupType.legend
      );
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateLockAndSaveGroups([unsupportedGroup, supportedGroup1, supportedGroup2], false);

      expect(supportedGroup1[0].locked).toEqual(false);
      expect(supportedGroup1[1].locked).toEqual(false);
      expect(supportedGroup2[0].locked).toEqual(false);
      expect(supportedGroup2[1].locked).toEqual(false);

      expect(dataSerializer.saveAnnotationGroups).toHaveBeenCalledWith(
        [
          { group: supportedGroup1, crudOperation: CrudOperation.save },
          { group: supportedGroup2, crudOperation: CrudOperation.save },
        ],
        {}
      );
    });
  });

  describe('calibrateScaleMode()', () => {
    it('should disable annotations on canvas', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.calibrateScaleMode({} as CalibrationKnownLength);

      expect(Utilities.disableAll).toHaveBeenCalled();
      expect(ActiveCanvas.knownLength).toEqual({} as CalibrationKnownLength);
      expect(sharedGraphicalTakeoffFacade.setCanvasTool).toHaveBeenCalledWith(
        { name: scaleCalibrationToolName },
        false
      );
    });
  });

  describe('tearDown()', () => {
    it('should dispose of fabric filter backend', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.teardown();

      expect(ActiveCanvas.disposeFilterBackend).toHaveBeenCalled();
    });

    it('should unbind from document events', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.teardown();

      expect(keyboardEventsHandler.unbindDocumentEvents).toHaveBeenCalled();
    });

    it('should cancel run', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      const spyCancelRun = jest.spyOn(canvasManager, 'cancelRun');
      canvasManager.teardown();

      expect(spyCancelRun).toHaveBeenCalledWith(false);
    });

    it('should dispose of canvases', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.teardown();

      expect(ActiveCanvas.backgroundCanvas.dispose).toHaveBeenCalled();
      expect(ActiveCanvas.canvas.dispose).toHaveBeenCalled();
      expect(ActiveCanvas.foregroundCanvas.dispose).toHaveBeenCalled();
    });

    it('should reset initialized canvas manager on ActiveCanvasService', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.teardown();

      expect(sharedGraphicalTakeoffFacade.toggleIsInitializedCanvasManager).toHaveBeenCalledWith(false);
    });

    it('should reset loadedDrawingId$', (done) => {
      // call loadDrawing to set the loaded url to something
      (canvasBackgroundManager.loadBackground as jest.Mock).mockReturnValue(true);
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.loadDrawing({ id: 'some-drawing-id' } as Drawing).then(() => {
        canvasManager.teardown();

        expect(sharedGraphicalTakeoffFacade.setLoadedDrawing).toHaveBeenCalledWith(null);
        done();
      });
    });

    it('should reset the set viewport', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.teardown();

      expect(sharedGraphicalTakeoffFacade.toggleIsCanvasViewportSet).toHaveBeenCalledWith(false);
    });
  });

  describe('cleanupCalibration()', () => {
    it('should enable annotations on canvas', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.cleanupCalibration();

      expect(ActiveCanvas.canvas.fire).toHaveBeenCalledWith(Constants.EVENTS.cleanupCalibration);
      expect(utilities.setAllObjectsSelectionBehavior).toHaveBeenCalled();
    });
  });

  describe('connectObject()', () => {
    it('should set connections on annotation', () => {
      const annotation = {
        id: 'annotationId',
      };

      const connections: ObjectConnection[] = [
        { attach: 'start', line: { id: 'lineId' } as ConnectableLine },
        { attach: 'end', line: { id: 'lineId' } as ConnectableLine },
      ];

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.connectObject(annotation, connections);
      expect(connection.connect).toHaveBeenCalledWith(annotation as Partial<ConnectedObject>, connections);
    });
  });

  describe('loadDrawing', () => {
    beforeEach(() => {
      const canvasManager = TestBed.inject(CanvasManager);
      jest.spyOn(canvasManager, 'fitToViewport').mockClear();
    });
    [null, undefined].forEach(function (value) {
      it(`should set scale for scale = ${value}`, async function () {
        const drawing = {
          id: 'Test',
          userId: 'Test',
          name: 'Test',
          originalFileName: 'Test',
          imagePath: 'image-path',
          thumbnailPath: 'Test',
          estimateId: 'Test',
          scaleId: 'Test',
          rotation: 5,
          drawingStatus: 'Test',
          pageNumber: 5,
          order: 5,
          isConverting: false,
          createdDate: 'Test',
          scale: value,
          isDigitalDrawing: false,
          isNoDrawing: false,
          hasAnnotations: false,
          transformMatrix: { a: 123.45 },
        } as Drawing;
        const canvasManager = TestBed.inject(CanvasManager);
        await canvasManager.loadDrawing(drawing);
        expect(sharedGraphicalTakeoffFacade.setLoadedDrawing).toHaveBeenCalledWith(drawing);
      });
    });

    it('should return if no drawing', async () => {
      const canvasManager = TestBed.inject(CanvasManager);
      await canvasManager.loadDrawing(null);

      expect(canvasBackgroundManager.loadBackground).not.toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.setLoadedDrawing).not.toHaveBeenCalled();
    });

    it('should call setView if nextView is not null', async function () {
      const drawing = {
        id: 'nextDrawing',
        userId: 'Test',
        name: 'Test',
        originalFileName: 'Test',
        imagePath: 'image-path',
        thumbnailPath: 'Test',
        estimateId: 'Test',
        scaleId: 'Test',
        rotation: 5,
        drawingStatus: 'Test',
        pageNumber: 5,
        order: 5,
        isConverting: false,
        createdDate: 'Test',
        scale: undefined,
        isDigitalDrawing: false,
        isNoDrawing: false,
        hasAnnotations: false,
        transformMatrix: { a: 123.45 },
      } as Drawing;

      const nextView = { a: 2.64, tx: 54, ty: 578 };

      const canvasManager = TestBed.inject(CanvasManager);
      (canvasBackgroundManager.loadBackground as jest.Mock).mockReturnValue(true);
      jest.spyOn(canvasManager, 'setView').mockClear();
      jest.spyOn(ActiveCanvas, 'setPosition').mockImplementation();

      canvasManager.setDrawingView('nextDrawing', nextView);

      await canvasManager.loadDrawing(drawing);

      expect(canvasManager.setView).toHaveBeenCalledWith(nextView);
      expect(canvasManager.fitToViewport).not.toHaveBeenCalled();

      jest.spyOn(canvasManager, 'setView').mockClear();
      jest.spyOn(canvasManager, 'fitToViewport').mockClear();

      await canvasManager.loadDrawing(drawing);

      expect(canvasManager.setView).not.toHaveBeenCalled();
      expect(canvasManager.fitToViewport).toHaveBeenCalled();
    });

    it('should not call fitToViewport id the background was already set', async function () {
      const drawing = {
        id: 'nextDrawing',
        userId: 'Test',
        name: 'Test',
        originalFileName: 'Test',
        imagePath: 'image-path',
        thumbnailPath: 'Test',
        estimateId: 'Test',
        scaleId: 'Test',
        rotation: 5,
        drawingStatus: 'Test',
        pageNumber: 5,
        order: 5,
        isConverting: false,
        createdDate: 'Test',
        scale: undefined,
        isDigitalDrawing: false,
        isNoDrawing: false,
        hasAnnotations: false,
        transformMatrix: { a: 123.45 },
      } as Drawing;

      const canvasManager = TestBed.inject(CanvasManager);
      jest.spyOn(canvasManager, 'setView');
      (canvasBackgroundManager.loadBackground as jest.Mock).mockReturnValue(true);

      await canvasManager.loadDrawing(drawing);

      expect(canvasManager.fitToViewport).toHaveBeenCalled();

      jest.spyOn(canvasManager, 'fitToViewport').mockClear();
      (canvasBackgroundManager.loadBackground as jest.Mock).mockReturnValue(false);

      await canvasManager.loadDrawing(drawing);

      expect(canvasManager.fitToViewport).not.toHaveBeenCalled();
    });

    it('should call sharedGraphicalTakeoffFacade.setLoadedDrawing before setCanvasTool - see HON-19891', async function () {
      const drawing = {
        id: 'nextDrawing',
        userId: 'Test',
        name: 'Test',
        originalFileName: 'Test',
        imagePath: 'image-path',
        thumbnailPath: 'Test',
        estimateId: 'Test',
        scaleId: 'Test',
        rotation: 5,
        drawingStatus: 'Test',
        pageNumber: 5,
        order: 5,
        isConverting: false,
        createdDate: 'Test',
        scale: undefined,
        isDigitalDrawing: false,
        isNoDrawing: false,
        hasAnnotations: false,
        transformMatrix: { a: 123.45 },
      } as Drawing;
      jest.spyOn(sharedGraphicalTakeoffFacade, 'multiPageRunInfo').mockReturnValue({
        groupType: AnnotationGroupType.manualCountTakeoff,
        revisionId: 'drawing-id',
      } as MultiPageRunInfo);

      const canvasManager = TestBed.inject(CanvasManager);
      jest.spyOn(canvasManager, 'setView');

      await canvasManager.loadDrawing(drawing);

      const setCanvasToolSpy = jest.spyOn(sharedGraphicalTakeoffFacade, 'setCanvasTool');
      expect(sharedGraphicalTakeoffFacade.setLoadedDrawing).toHaveBeenCalledBefore(setCanvasToolSpy);
    });

    [{ groupType: AnnotationGroupType.manualCountTakeoff }, { groupType: AnnotationGroupType.lengthTakeoff }].forEach(
      (tool) => {
        it(`should set ${tool.groupType} as canvas tool when multi-page run is in progress and drawing is different`, async () => {
          jest.spyOn(sharedGraphicalTakeoffFacade, 'multiPageRunInfo').mockReturnValue({
            groupType: tool.groupType,
            revisionId: 'drawing-id',
          } as MultiPageRunInfo);

          const canvasManager = TestBed.inject(CanvasManager);
          await canvasManager.loadDrawing({ id: 'different-drawing-id' } as Drawing);

          expect(sharedGraphicalTakeoffFacade.setCanvasTool).toHaveBeenCalledWith(
            { name: tool.groupType } as CanvasTool,
            false
          );
        });

        it('should not set the canvas tool if no multi-page run in progress', async () => {
          jest.spyOn(sharedGraphicalTakeoffFacade, 'multiPageRunInfo').mockReturnValue(undefined);

          const canvasManager = TestBed.inject(CanvasManager);
          await canvasManager.loadDrawing({ id: 'drawing-id' } as Drawing);

          expect(sharedGraphicalTakeoffFacade.setCanvasTool).not.toHaveBeenCalled();
        });

        it('should not set the canvas tool if drawing is the same', async () => {
          jest.spyOn(sharedGraphicalTakeoffFacade, 'multiPageRunInfo').mockReturnValue({
            revisionId: 'drawing-id',
          } as MultiPageRunInfo);

          const canvasManager = TestBed.inject(CanvasManager);
          await canvasManager.loadDrawing({ id: 'drawing-id' } as Drawing);

          expect(sharedGraphicalTakeoffFacade.setCanvasTool).not.toHaveBeenCalled();
        });
      }
    );
  });

  describe('setLoadedDrawing', () => {
    it('should only honor the first and last drawing load request when multiple requests are launched', async () => {
      jest.useFakeTimers();

      const defaultScale = getDefaultScale('default-scale');
      const scale1 = { ...defaultScale, drawingLength: 1 };
      const scale2 = { ...defaultScale, drawingLength: 2 };
      const scale3 = { ...defaultScale, drawingLength: 3 };

      const drawing1 = {
        id: 'testDrawing1',
        userId: 'testUser',
        name: 'Test Drawing 1',
        originalFileName: 'Test Drawing 1',
        pngPath: 'png-path1',
        imagePath: 'image-path',
        thumbnailPath: 'thumbnail-path',
        estimateId: 'testEstimateId',
        scaleId: 'testScaleId',
        scale: scale1,
      } as Drawing;

      const drawing2 = {
        id: 'testDrawing2',
        userId: 'testUser',
        name: 'Test Drawing 2',
        originalFileName: 'Test Drawing 2',
        pngPath: 'png-path2',
        imagePath: 'image-path',
        thumbnailPath: 'thumbnail-path',
        estimateId: 'testEstimateId',
        scaleId: 'testScaleId',
        scale: scale2,
      } as Drawing;

      const drawing3 = {
        id: 'testDrawing3',
        userId: 'testUser',
        name: 'Test Drawing 3',
        originalFileName: 'Test Drawing 3',
        pngPath: 'png-path3',
        imagePath: 'image-path',
        thumbnailPath: 'thumbnail-path',
        estimateId: 'testEstimateId',
        scaleId: 'testScaleId',
        scale: scale3,
      } as Drawing;

      const timeoutMs = {
        [drawing1.pngPath]: 300,
        [drawing2.pngPath]: 200,
        [drawing3.pngPath]: 100,
      };

      const requestUtils = TestBed.inject(RequestUtils);
      jest.spyOn(requestUtils, 'honorMostRecent').mockImplementation((tag, callback) => {
        return callback();
      });

      jest.spyOn(canvasBackgroundManager, 'loadBackground').mockImplementation((bgSource) => {
        return new Promise((resolve) => {
          // this is needed to verify that if the first requested drawing's background loads slower than the any
          // subsequent requested drawings backgrounds, it should not override the last requested drawing's id, name
          // and scale
          //
          // Expected sequence:
          // - Drawing 1 is requested
          // - Drawing 2 is requested
          // - Drawing 3 is requested
          // - Drawing 1 background loads after 300 ms
          // - Drawing 1 id and scale are set
          // - Drawing 2 background does not load, Drawing 3 is a more recent request
          // - Drawing 3 background loads after 100 ms
          // - Drawing 3 id and scale are set
          //
          // See bug HON-27751 - before the fix, Drawing 1 id and scale were set after Drawing 3 id and scale

          const timeoutMs = {
            [drawing1.pngPath]: 300,
            [drawing2.pngPath]: 200,
            [drawing3.pngPath]: 100,
          };
          setTimeout(() => {
            resolve(true);
          }, timeoutMs[bgSource.pngPath]);
        });
      });

      const canvasManager = TestBed.inject(CanvasManager);

      let loadDrawingPromise = canvasManager.loadDrawing(drawing1);

      jest.advanceTimersByTime(300);

      await loadDrawingPromise;

      loadDrawingPromise = canvasManager.loadDrawing(drawing2);

      jest.advanceTimersByTime(200);

      await loadDrawingPromise;

      loadDrawingPromise = canvasManager.loadDrawing(drawing3);

      jest.advanceTimersByTime(100);

      await loadDrawingPromise;

      expect(requestUtils.honorMostRecent).toHaveBeenCalledTimes(3);
      expect((sharedGraphicalTakeoffFacade.setLoadedDrawing as jest.Mock).mock.lastCall[0]).toBe(drawing3);

      jest.useRealTimers();
    });
  });

  describe('toggleAutoCountResults', () => {
    it('should invoke CallbackInvoker with toggleAutoCountResults', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.toggleAutoCountResults();
      expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.toggleAutoCountResultsCallback);
    });
  });

  describe('setPolarMode', () => {
    beforeEach(() => {
      PolarUtils.polarMode = false;
    });

    [true, false].forEach((value) => {
      it('should activate/inactivate polar mode', () => {
        const canvasManager = TestBed.inject(CanvasManager);
        canvasManager.setPolarMode(value);

        expect(sharedGraphicalTakeoffFacade.setPolarMode).toHaveBeenCalledWith(value);
        expect(PolarUtils.polarMode).toEqual(value);
      });
    });
  });

  describe('togglePointText', () => {
    it('should activate/inactivate pointText mode', () => {
      const objects = [{ id: 'someObjectId' }, { id: 'anotherObjectId' }];

      (ActiveCanvas.canvas.getObjects as jest.Mock).mockImplementation(() => [...objects]);
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.togglePointText(true);
      jest.spyOn(canvasManager, 'bindObjectDecorations');

      canvasManager.bindObjectDecorations();

      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();

      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.setPointText).toHaveBeenCalledWith(true);
    });

    it('should not call bindObjectDecorations ', () => {
      (ActiveCanvas.canvas.getObjects as jest.Mock).mockImplementation(() => undefined);
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.togglePointText(true);
      jest.spyOn(canvasManager, 'bindObjectDecorations');

      expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();

      expect(canvasManager.bindObjectDecorations).not.toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.setPointText).toHaveBeenCalledWith(true);
    });
  });

  describe('toggleDebugTools', () => {
    it('should invoke CallbackInvoker with toggleDebugTools', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.toggleDebugTools();
      expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.toggleDebugToolsCallback);
    });
  });

  describe('activateMergeMode', () => {
    it('should invoke CallbackInvoker with activateMergeModeCallback and call startMerge on the annotationMergeProcessor', () => {
      const contextInfo = { selectedObject: { id: 'test' } };
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.activateMergeMode(contextInfo);

      expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.activateMergeModeCallback);
      expect(annotationMergeProcessor.startMerge).toHaveBeenCalledWith({ id: 'test' } as FabricObject);
    });
  });

  describe('cancelMerge', () => {
    it('should call endMerge on the annotationMergeProcessor', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.cancelMerge();

      expect(annotationMergeProcessor.endMerge).toHaveBeenCalled();
    });
  });

  describe('cancelSplit', () => {
    it('should call deactivateSplitMode on the annotationSplitProcessor', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.cancelSplit();

      expect(annotationSplitProcessor.deactivateSplitMode).toHaveBeenCalled();
    });
  });

  describe('setAddersAndElevationModeOnCanvas', () => {
    it(`should set ActiveCanvas adderElevationMode`, () => {
      ActiveCanvas.isInAdderMode = false;
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.setAdderModeOnCanvas(true);
      expect(ActiveCanvas.isInAdderMode).toEqual(true);
    });
  });

  describe('toggleAddersAndElevationsMode', () => {
    it(`should invoke addersOrElevationsModeCallback`, () => {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.toggleAddersAndElevationsMode();
      expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.addersOrElevationsModeCallback);
    });
  });

  describe('setAdderValue()', () => {
    it('should set the canvas adder value to the passed in argument value', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.setAdderValue(89.41);

      expect(ActiveCanvas.adderValue).toEqual(89.41);
    });
  });

  describe('updateObjectsNoteText', () => {
    it('should save objects with updated label value', () => {
      let groupObj1: { groupId: string; id: string; text: string; set: any; dirty: boolean; type: string };
      groupObj1 = {
        groupId: 'gid1',
        id: 'go1',
        text: 'text',
        set: jest.fn().mockName('set'),
        dirty: true,
        type: 'stickyNote',
      };
      spyResults.Selector.getObjectGroup = [groupObj1];
      const properties = { groupId: 'gid1', text: 'text' };
      spyResults = {
        Selector: {
          getGroupByObject: [],
        },
      };
      (Selector.getObjectGroup as jest.Mock).mockReturnValue([
        {
          groupId: 'gid',
          text: 'text data',
          id: 'test',
          set: jest.fn().mockName('set'),
          dirty: false,
          type: 'stickyNote',
        },
      ] as any[]);

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateObjectsNoteText([properties]);
      utilities.setObjectSpecialStyle(properties);
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(Selector.getObjectGroup).toHaveBeenCalled();
    });
  });

  describe('updateObjectLabel', () => {
    const GROUP_ID = 'gid';
    let groupObj1: { groupId: string; id: string; label: string; set: any; dirty: boolean };
    const options = { isNew: false, unCount: false, notify: true, context: null };
    beforeEach(() => {
      const canvasManager = TestBed.inject(CanvasManager);
      jest.spyOn(canvasManager, 'saveObjects');
      jest.spyOn(canvasManager, 'bindObjectDecorations');
      groupObj1 = { groupId: GROUP_ID, id: 'go1', label: '', set: jest.fn().mockName('set'), dirty: false };
      spyResults.Selector.getObjectGroup = [groupObj1];
    });

    it('should save objects with updated label value', () => {
      const properties = { groupId: GROUP_ID, label: 'Workspace updated' };
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateObjectLabel(properties);

      groupObj1.label = properties.label;
      groupObj1.dirty = true;
      const expectedObjectsToSave = groupObj1;

      expect(groupObj1.set).toHaveBeenCalledWith({ label: 'Workspace updated' });
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(canvasManager.saveObjects).toHaveBeenCalledWith([expectedObjectsToSave], options);
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
    });

    it('should not allow to save objects if group id is undefined', () => {
      const properties = { groupId: undefined, label: 'Workspace updated' };
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateObjectLabel(properties);

      expect(groupObj1.set).not.toHaveBeenCalledWith({ label: 'Workspace updated' });
      expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();
      expect(canvasManager.saveObjects).not.toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).not.toHaveBeenCalled();
    });
  });

  describe('updateObjectDetailScale', () => {
    let groupObj1: { groupId: string; id: string; detailScale: {}; set: any; dirty: boolean };
    let groupObj2: { groupId: string; id: string; detailScale: {}; set: any; dirty: boolean };
    const options = { isNew: false, unCount: false, notify: true, context: null };

    beforeEach(() => {
      const canvasManager = TestBed.inject(CanvasManager);
      jest.spyOn(canvasManager, 'saveObjects');
      jest.spyOn(canvasManager, 'bindObjectDecorations');

      groupObj1 = { groupId: 'gid1', id: 'go1', detailScale: {}, set: jest.fn().mockName('set'), dirty: false };
      groupObj2 = {
        groupId: 'gid2',
        id: 'go2',
        detailScale: { id: '1', drawingUoM: { isMetric: true } },
        set: jest.fn().mockName('set'),
        dirty: false,
      };
      spyResults.Selector.getObjectGroup = [groupObj2];
    });

    [true, false].forEach((isMetric) =>
      it(`should save objects with updated detail scale when isMetric is set to ${isMetric}`, () => {
        const polygonWorkspace = AnnotationsHelper.generatePolygonWorkspace();
        const rectangleWorkspace = AnnotationsHelper.generateRectangleWorkspace();
        (workspaceUtil.getCollidingObjects as jest.Mock).mockReturnValue([polygonWorkspace]);
        (workspaceUtil.updateAnnotationsScale as jest.Mock).mockReturnValue([rectangleWorkspace]);
        const properties = { groupId: 'gid2', detailScale: { id: '1', drawingUoM: { isMetric } } };
        const canvasManager = TestBed.inject(CanvasManager);
        canvasManager.updateObjectDetailScale(properties);

        groupObj2.dirty = true;
        const expectedObjectsToSave = groupObj2;

        expect(groupObj2.set).toHaveBeenCalledWith({ detailScale: { id: '1', drawingUoM: { isMetric } } });
        expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
        expect(canvasManager.saveObjects).toHaveBeenCalledWith([expectedObjectsToSave], options);
        expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
      })
    );

    it('should not allow to save objects if group id is undefined', () => {
      const properties = { groupId: undefined };
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateObjectDetailScale(properties);

      expect(groupObj1.set).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();
      expect(canvasManager.saveObjects).not.toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).not.toHaveBeenCalled();
    });

    it('should not set detail scale object to save if object is undefined', () => {
      spyResults.Selector.getObjectGroup = [undefined];
      const properties = { groupId: 'gid1' };
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateObjectDetailScale(properties);

      expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();
      expect(canvasManager.saveObjects).not.toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).not.toHaveBeenCalled();
    });

    it('should not to have anything to save objects if colliding objects are empty', () => {
      (workspaceUtil.getCollidingObjects as jest.Mock).mockReturnValue([]);
      const properties = { groupId: 'gid2', detailScale: { id: '1', drawingUoM: { isMetric: true } } };
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateObjectDetailScale(properties);

      groupObj2.dirty = true;
      const expectedObjectsToSave = groupObj2;

      expect(groupObj2.set).toHaveBeenCalledWith({ detailScale: { id: '1', drawingUoM: { isMetric: true } } });
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(canvasManager.saveObjects).toHaveBeenCalledWith([expectedObjectsToSave], options);
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
    });

    it('should callback to calibrate scale with updated calibrated detail scale', () => {
      const invokeSpy = jest.spyOn(CallbackInvoker, 'invokeCalibrateWorkspaceCallback');
      groupObj2 = {
        groupId: 'gid2',
        id: 'go2',
        detailScale: { id: SCALE_TO_BE_CALIBRATED_ID, drawingUoM: { isMetric: true } },
        set: jest.fn().mockName('set'),
        dirty: false,
      };
      spyResults.Selector.getObjectGroup = [groupObj2];

      const properties = {
        groupId: 'gid2',
        detailScale: { id: SCALE_TO_BE_CALIBRATED_ID, drawingUoM: { isMetric: true } },
      };
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateObjectDetailScale(properties);
      expect(invokeSpy).toHaveBeenCalled();
    });
  });

  describe('updateObjectCountById', () => {
    it('should set counted for Count annotation when object group have groupId', () => {
      const properties = { groupId: 'gid1', id: 'test1', counted: true };
      spyResults = {
        Selector: {
          getGroupByObject: [],
        },
      };
      (Selector.getObjectGroup as jest.Mock).mockReturnValue([
        { groupId: 'gid', counted: false, id: 'test', type: 'circle' },
        { groupId: 'gid1', counted: false, id: 'test1', type: 'circle' },
        { groupId: 'gid2', counted: true, id: 'test2', type: 'circle' },
      ] as any[]);

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateObjectCountById(properties);

      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(Selector.getObjectGroup).toHaveBeenCalled();
    });

    it('should set counted for all counts that are part of that annotation group when annotation type is line or segment', () => {
      const properties = { groupId: 'gid1', id: 'test1', counted: true };
      spyResults = {
        Selector: {
          getGroupByObject: [],
        },
      };
      (Selector.getObjectGroup as jest.Mock).mockReturnValue([
        { groupId: 'gid', counted: false, id: 'test', type: 'line' },
        { groupId: 'gid1', counted: false, id: 'test1', type: 'line' },
        { groupId: 'gid2', counted: true, id: 'test2', type: 'line' },
      ] as any[]);

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateObjectCountById(properties);

      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(Selector.getObjectGroup).toHaveBeenCalled();
    });

    it('should not set counted when properties do not have groupId', () => {
      const properties = { groupId: null, id: 'test1', counted: true };
      spyResults = {
        Selector: {
          getGroupByObject: [],
        },
      };
      (Selector.getObjectGroup as jest.Mock)
        .mockReturnValue([
          { groupId: 'gid', counted: false, id: 'test', type: 'circle' },
          { groupId: 'gid2', counted: true, id: 'test2', type: 'circle' },
        ] as any[])
        .mockClear();

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateObjectCountById(properties);

      expect(Selector.getObjectGroup).not.toHaveBeenCalled();
    });
  });

  describe('bindObjectDecorations', () => {
    it('should call decoration to bind object decorations', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.bindObjectDecorations();

      expect(decoration.bindObjectDecorations).toHaveBeenCalledExactlyOnceWith(
        ActiveCanvas.canvas.getObjects(),
        sharedGraphicalTakeoffFacade.loadedDrawingScale()
      );
    });
  });

  describe('updateLinkedViewLayer', () => {
    it('should find the group of the link selected and update its layer id and ignore its partner link if it is on a different drawing', () => {
      const groupObj1 = {
        groupId: 'gid',
        layerId: 'layer-id1',
        drawingId: '456',
        set(newLayerId) {
          this.layerId = newLayerId;
        },
        dirty: false,
      };
      const canvasManager = TestBed.inject(CanvasManager);
      jest.spyOn(canvasManager, 'saveObjects');
      jest.spyOn(canvasManager, 'bindObjectDecorations');
      (Selector.getObjectGroup as jest.Mock).mockReturnValue([groupObj1]);

      const properties = {
        groupId: 'gid',
        layerId: 'layerid2',
        linkedView: { linkedViewPartnerDrawingId: '123' } as LinkedView,
      };

      canvasManager.updateLinkedViewLayer(properties);

      expect(dataSerializer.saveAnnotationGroups).toHaveBeenCalledWith(
        [
          {
            group: [
              expect.objectContaining({
                groupId: 'gid',
                layerId: expect.objectContaining({ layerId: 'layerid2' }),
                dirty: true,
              }),
            ],
            crudOperation: CrudOperation.save,
          },
        ],
        { isNew: false, unCount: false, notify: false, actionType: ActionType.linkedViewUpdate }
      );
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
    });

    it('should find the group of the link selected and update its layer id and also set its partner link layerid if it is on the same drawing', () => {
      const groupObj1 = {
        groupId: 'gid1',
        layerId: 'layer-id1',
        drawingId: '123',
        set(newLayerId) {
          this.layerId = newLayerId;
        },
        dirty: false,
      };
      const groupObj2 = {
        groupId: 'gid2',
        layerId: 'layer-id1',
        drawingId: '123',
        set(newLayerId) {
          this.layerId = newLayerId;
        },
        dirty: false,
      };
      const canvasManager = TestBed.inject(CanvasManager);
      jest.spyOn(canvasManager, 'saveObjects');
      jest.spyOn(canvasManager, 'bindObjectDecorations');
      (Selector.getObjectGroup as jest.Mock).mockReturnValueOnce([groupObj1]).mockReturnValueOnce([groupObj2]);

      const properties = {
        groupId: 'gid',
        layerId: 'layerid2',
        linkedView: { linkedViewPartnerDrawingId: '123' } as LinkedView,
      };

      canvasManager.updateLinkedViewLayer(properties);

      expect(dataSerializer.saveAnnotationGroups).toHaveBeenCalledWith(
        [
          {
            group: [
              expect.objectContaining({
                groupId: 'gid1',
                layerId: expect.objectContaining({ layerId: 'layerid2' }),
                dirty: true,
              }),
            ],
            crudOperation: CrudOperation.save,
          },
          {
            group: [
              expect.objectContaining({
                groupId: 'gid2',
                layerId: expect.objectContaining({ layerId: 'layerid2' }),
                dirty: true,
              }),
            ],
            crudOperation: CrudOperation.save,
          },
        ],
        { isNew: false, unCount: false, notify: false, actionType: ActionType.linkedViewUpdate }
      );
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
    });
  });

  describe('updateObjectLayer', () => {
    const GROUP_ID = 'gid';
    let groupObj1: { groupId: string; layerId: string; set: any; dirty: boolean };
    const options = { isNew: false, unCount: false, notify: true, context: null };
    beforeEach(() => {
      const canvasManager = TestBed.inject(CanvasManager);
      jest.spyOn(canvasManager, 'saveObjects');
      jest.spyOn(canvasManager, 'bindObjectDecorations');

      groupObj1 = { groupId: GROUP_ID, layerId: 'layer-id1', set: jest.fn().mockName('set'), dirty: false };
      spyResults.Selector.getObjectGroup = [groupObj1];
    });

    it('should save objects with selected layerId ', () => {
      const properties = { groupId: GROUP_ID, layerId: 'layer-id1', linkedView: null };
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateObjectLayer(properties);

      groupObj1.layerId = properties.layerId;
      groupObj1.dirty = true;
      const expectedObjectsToSave = groupObj1;

      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
    });

    it('should not allow to save objects if group id is undefined', () => {
      const properties = { groupId: undefined, layerId: 'layer-id1', linkedView: null };
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateObjectLayer(properties);

      expect(groupObj1.set).not.toHaveBeenCalledWith({ layerId: 'layer-id' });
      expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();
      expect(canvasManager.saveObjects).not.toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).not.toHaveBeenCalled();
    });

    it('should not set object to save if object is undefined', () => {
      spyResults.Selector.getObjectGroup = [undefined];
      const properties = { groupId: GROUP_ID, layerId: null, linkedView: null };
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateObjectLayer(properties);

      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
    });

    it('should call updateLinkedViewLayer if the linkedview.linkedViewPartnerGroupId property is not null', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      jest.spyOn(canvasManager, 'updateLinkedViewLayer');
      const properties = {
        groupId: GROUP_ID,
        layerId: 'layer-id1',
        linkedView: { linkedViewPartnerGroupId: '123' } as LinkedView,
      };

      canvasManager.updateObjectLayer(properties);

      expect(canvasManager.updateLinkedViewLayer).toHaveBeenCalledWith(properties);
    });
  });

  describe('updateAnnotationProperties()', () => {
    it('should update styles with given opacity', () => {
      const groupObj1 = {
        groupId: 'gid1',
        id: 'go1',
        text: 'text',
        set: jest.fn().mockName('set'),
        dirty: true,
        type: 'circle',
        opacity: 0,
      };
      spyResults.Selector.getObjectGroup = [groupObj1];

      const properties = { groupId: 'gid1', text: 'text', opacity: 0.5 };
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateAnnotationProperties(properties);

      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(Selector.getObjectGroup).toHaveBeenCalled();
      expect(utilities.setObjectSpecialStyle).toHaveBeenCalled();

      const objectsToSave = (dataSerializer.saveObjects as jest.Mock).mock.lastCall[0];
      expect(objectsToSave).toEqual([groupObj1]);
      expect(groupObj1.opacity).toBe(0.5);
    });

    it('should update properties for line between selected circles', () => {
      const firstCircle = {
        groupId: 'groupId1',
        id: 'test-Id1',
        type: 'circle',
        radius: 17,
        strokeWidth: 13,
      } as FabricLengthTakeoffCircleAnnotation;
      const line = {
        groupId: 'groupId1',
        id: 'test-Id2',
        type: 'line',
        strokeWidth: 2,
      } as FabricLengthTakeoffLineAnnotation;
      const secondCircle = {
        groupId: 'groupId1',
        id: 'test-Id3',
        type: 'circle',
        baseFill: 'unknown',
        radius: 17,
        strokeWidth: 13,
        connections: [
          {
            attach: 'end',
            line: line,
          },
        ],
      } as FabricLengthTakeoffCircleAnnotation;
      spyResults.Selector.getObjectGroup = [firstCircle, line, secondCircle];

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateAnnotationProperties({
        groupId: 'groupId',
        radius: 7,
        strokeWidth: 3,
        selectedAnnotationIds: ['test-Id1', 'test-Id3'],
      });

      expect(Selector.getObjectGroup).toHaveBeenCalledWith('groupId');

      expect(utilities.setObjectSpecialStyle).toHaveBeenCalledWith(firstCircle);
      expect(firstCircle.radius).toEqual(7);
      expect(firstCircle.strokeWidth).toEqual(3);

      expect(utilities.setObjectSpecialStyle).toHaveBeenCalledWith(line);
      expect(line.strokeWidth).toEqual(3);

      expect(utilities.setObjectSpecialStyle).toHaveBeenCalledWith(secondCircle);
      expect(secondCircle.radius).toEqual(7);
      expect(secondCircle.strokeWidth).toEqual(3);

      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(dataSerializer.saveObjects).toHaveBeenCalledWith([firstCircle, line, secondCircle], {
        isNew: false,
        unCount: false,
        notify: true,
        context: null,
      });
    });

    it('should not update circleStyle or radius of a circle group', () => {
      const circleObj = {
        groupId: 'test-group-id',
        groupType: AnnotationGroupType.circle,
        type: AnnotationType.circle,
        circleStyle: CircleStyle.circle,
        radius: 123,
        styleId: 'old-style-id',
        dirty: false,
      };
      spyResults.Selector.getObjectGroup = [circleObj];

      const properties = {
        groupId: 'test-group-id',
        circleStyle: CircleStyle.square,
        radius: 7,
        styleId: 'new-style-id',
      };
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateAnnotationProperties(properties);

      expect(circleObj).toEqual({
        groupId: 'test-group-id',
        groupType: AnnotationGroupType.circle,
        type: AnnotationType.circle,
        circleStyle: CircleStyle.circle,
        radius: 123,
        styleId: 'new-style-id',
        dirty: true,
      });
    });

    it('should not update baseStroke or strokeWidth of a sticky note', () => {
      const circleObj = {
        groupId: 'test-group-id',
        groupType: AnnotationGroupType.note,
        type: 'stickyNote',
        baseStroke: 'black',
        strokeWidth: 1,
        styleId: 'old-style-id',
        dirty: false,
      };
      spyResults.Selector.getObjectGroup = [circleObj];

      const properties = {
        groupId: 'test-group-id',
        baseStroke: 'pink',
        strokeWidth: 5,
        styleId: 'new-style-id',
      };
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateAnnotationProperties(properties);

      expect(circleObj).toEqual({
        groupId: 'test-group-id',
        groupType: AnnotationGroupType.note,
        type: 'stickyNote',
        baseStroke: 'black',
        strokeWidth: 1,
        styleId: 'new-style-id',
        dirty: true,
      });
    });

    it(`should update properties of lines and not circles for ${AnnotationGroupType.lineHighlighter}`, () => {
      const line = {
        id: 'id_2',
        type: AnnotationType.line,
        strokeWidth: 3,
        dirty: false,
      } as FabricLineHighlighterLineAnnotation;

      const connections1: ObjectConnection[] = [{ attach: 'start', line: line }];

      const connections2: ObjectConnection[] = [{ attach: 'end', line: line }];

      const circle1 = {
        id: 'id_1',
        groupType: AnnotationGroupType.lineHighlighter,
        type: AnnotationType.circle,
        strokeWidth: 3,
        connections: connections1,
        dirty: false,
      };
      const circle2 = {
        id: 'id_3',
        groupType: AnnotationGroupType.lineHighlighter,
        type: AnnotationType.circle,
        strokeWidth: 3,
        connections: connections2,
        dirty: false,
      };

      spyResults.Selector.getObjectGroup = [circle1, line, circle2];

      const properties = {
        groupId: 'test-group-id',
        radius: 7,
        strokeWidth: 5,
        selectedAnnotationIds: [circle1.id, circle2.id],
      };
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateAnnotationProperties(properties);

      expect(circle1).toEqual({
        id: 'id_1',
        groupType: AnnotationGroupType.lineHighlighter,
        type: AnnotationType.circle,
        strokeWidth: 3,
        connections: connections1,
        dirty: true,
      });
      expect(circle2).toEqual({
        id: 'id_3',
        groupType: AnnotationGroupType.lineHighlighter,
        type: AnnotationType.circle,
        strokeWidth: 3,
        connections: connections2,
        dirty: true,
      });

      expect(line.strokeWidth).toEqual(5);
      expect(line.dirty).toEqual(true);
    });

    it(`should not update pointText property if style is changed and circle is uncounted for
      ${AnnotationGroupType.lengthTakeoff}, ${AnnotationGroupType.manualCountTakeoff}, ${AnnotationGroupType.autoCountTakeoff}`, () => {
      const circleObj = {
        groupId: 'test-group-id',
        groupType: AnnotationGroupType.lengthTakeoff,
        type: AnnotationType.circle,
        pointText: 'text',
        styleId: 'old-style-id',
        dirty: false,
        counted: false,
      };
      spyResults.Selector.getObjectGroup = [circleObj];

      const properties = {
        groupId: 'test-group-id',
        styleId: 'new-style-id',
        pointText: 'new-point-text',
      };
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateAnnotationProperties(properties);

      expect(circleObj).toEqual({
        groupId: 'test-group-id',
        groupType: AnnotationGroupType.lengthTakeoff,
        type: AnnotationType.circle,
        pointText: 'text',
        styleId: 'new-style-id',
        dirty: true,
        counted: false,
      });
    });

    it('should update pointText property if style is changed and circle is counted', () => {
      const circleObj = {
        groupId: 'test-group-id',
        groupType: AnnotationGroupType.lengthTakeoff,
        type: AnnotationType.circle,
        pointText: 'text',
        styleId: 'old-style-id',
        dirty: false,
        counted: true,
      };
      spyResults.Selector.getObjectGroup = [circleObj];

      const properties = {
        groupId: 'test-group-id',
        styleId: 'new-style-id',
        pointText: 'new-point-text',
      };
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateAnnotationProperties(properties);

      expect(circleObj).toEqual({
        groupId: 'test-group-id',
        groupType: AnnotationGroupType.lengthTakeoff,
        type: AnnotationType.circle,
        pointText: 'new-point-text',
        styleId: 'new-style-id',
        dirty: true,
        counted: true,
      });
    });

    it('should update point text property if style is not changed and circle is counted', () => {
      const circleObj = {
        groupId: 'test-group-id',
        groupType: AnnotationGroupType.lengthTakeoff,
        type: AnnotationType.circle,
        pointText: 'text',
        styleId: 'old-style-id',
        dirty: false,
        counted: true,
      };
      spyResults.Selector.getObjectGroup = [circleObj];

      const properties = {
        groupId: 'test-group-id',
        pointText: 'new-point-text',
      };
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateAnnotationProperties(properties);

      expect(circleObj).toEqual({
        groupId: 'test-group-id',
        groupType: AnnotationGroupType.lengthTakeoff,
        type: AnnotationType.circle,
        pointText: 'new-point-text',
        styleId: 'old-style-id',
        dirty: true,
        counted: true,
      });
    });

    it('should update point text property if style is not changed and circle is uncounted', () => {
      const circleObj = {
        groupId: 'test-group-id',
        groupType: AnnotationGroupType.lengthTakeoff,
        type: AnnotationType.circle,
        pointText: 'text',
        styleId: 'old-style-id',
        dirty: false,
        counted: false,
      };
      spyResults.Selector.getObjectGroup = [circleObj];

      const properties = {
        groupId: 'test-group-id',
        pointText: 'new-point-text',
      };
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateAnnotationProperties(properties);

      expect(circleObj).toEqual({
        groupId: 'test-group-id',
        groupType: AnnotationGroupType.lengthTakeoff,
        type: AnnotationType.circle,
        pointText: 'new-point-text',
        styleId: 'old-style-id',
        dirty: true,
        counted: false,
      });
    });

    it('should update point text property if style is changed with circle style value', () => {
      const circleObj = {
        groupId: 'test-group-id',
        groupType: AnnotationGroupType.lengthTakeoff,
        type: AnnotationType.circle,
        pointText: 'text',
        styleId: 'old-style-id',
        dirty: false,
        counted: false,
      };
      spyResults.Selector.getObjectGroup = [circleObj];

      const properties = {
        groupId: 'test-group-id',
        styleId: 'old-style-id',
        pointText: 'new-point-text',
      };
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateAnnotationProperties(properties);

      expect(circleObj).toEqual({
        groupId: 'test-group-id',
        groupType: AnnotationGroupType.lengthTakeoff,
        type: AnnotationType.circle,
        pointText: 'new-point-text',
        styleId: 'old-style-id',
        dirty: true,
        counted: false,
      });
    });

    it('should remove point text if style is changed with no point text and circle is uncounted', () => {
      const circleObj = {
        groupId: 'test-group-id',
        groupType: AnnotationGroupType.lengthTakeoff,
        type: AnnotationType.circle,
        pointText: 'text',
        styleId: 'old-style-id',
        dirty: false,
        counted: false,
      };
      spyResults.Selector.getObjectGroup = [circleObj];

      const properties = {
        groupId: 'test-group-id',
        styleId: 'new-style-id',
        pointText: undefined,
      };
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateAnnotationProperties(properties);

      expect(circleObj).toEqual({
        groupId: 'test-group-id',
        groupType: AnnotationGroupType.lengthTakeoff,
        type: AnnotationType.circle,
        pointText: undefined,
        styleId: 'new-style-id',
        dirty: true,
        counted: false,
      });
    });
  });

  describe('ResultsToDraw', () => {
    let resultsToDraw: ResultsToDraw;
    let fabricCircle;
    let backgroundImage: fabric.Image;
    let coords;
    beforeEach(() => {
      jest.spyOn(ObjectUtils, 'generateGuid').mockReturnValue('searchId');
      coords = { x: 10, y: 20 };
      (calculate.getCanvasCoordsFromPatternCoords as jest.Mock).mockReturnValue(coords);
      backgroundImage = {
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;

      const matches = [
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: '',
          centerX: 10,
          centerY: 10,
          parentCenterX: 10,
          parentCenterY: 10,
          hasSubMatch: false,
          minX: 10,
          minY: 10,
          maxX: 10,
          maxY: 10,
          confidence: 0.8,
          orientation: 10,
          height: 10,
          width: 10,
          counted: true,
          selected: true,
          imgDataURL: '',
        },
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: '',
          centerX: 10,
          centerY: 10,
          parentCenterX: 20,
          parentCenterY: 20,
          hasSubMatch: false,
          minX: 10,
          minY: 10,
          maxX: 10,
          maxY: 10,
          confidence: 0.95,
          orientation: 10,
          height: 10,
          width: 10,
          counted: true,
          selected: true,
          imgDataURL: '',
        },
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: '',
          centerX: 10,
          centerY: 10,
          parentCenterX: 30,
          parentCenterY: 30,
          hasSubMatch: false,
          minX: 10,
          minY: 10,
          maxX: 10,
          maxY: 10,
          confidence: 1.0,
          orientation: 10,
          height: 10,
          width: 10,
          counted: true,
          selected: true,
          imgDataURL: '',
        },
        {
          innerX: 20,
          innerY: 20,
          levelName: '',
          className: '',
          centerX: 10,
          centerY: 10,
          parentCenterX: 10,
          parentCenterY: 10,
          hasSubMatch: false,
          minX: 10,
          minY: 10,
          maxX: 10,
          maxY: 10,
          confidence: 0.84,
          orientation: 10,
          height: 10,
          width: 10,
          counted: true,
          selected: true,
          imgDataURL: '',
        },
      ];

      resultsToDraw = {
        matches,
        searchId: 'searchId',
        addingMissedSymbols: false,
        style: {
          id: '1',
          name: 'style1',
          pointStyle: 'arrow',
          strokeWidth: 1,
          highlighterWidth: 2,
          linePattern: LinePatternType.DashDot,
          pointSize: 3,
          lineColor: 'blue',
          highlighterColor: 'yellow',
          pointText: 'text1',
          transparency: 0.5,
          pointColor: 'green',
          fillColor: 'red',
          opacity: 1,
          symbolPointId: 'id1',
        },
        layerId: 'layerId',
        sourceName: 'recepticle',
        annotationDescription: 'primary search',
      };
    });

    describe('drawSearchResults', () => {
      beforeEach(() => {
        fabricCircle = AnnotationsHelper.generateAnnotationObjects_circles(1)[0];
        (objectFactory.buildCircle as jest.Mock).mockReturnValue(fabricCircle);

        jest.spyOn(canvasStyleMapper, 'mapToCanvasProperties').mockReturnValue({
          baseFill: 'red',
          baseStroke: 'blue',
          strokeWidth: 1,
          baseVertexStroke: 'green',
          highlighterColor: 'yellow',
          highlighterWidth: 2,
          linePattern: { name: 'Dash Dot', strokeDashArray: [10, 3, 3, 3] },
          styleId: '1',
          circleStyle: 'arrow',
          radius: 3,
          transparency: 0.5,
          pointText: 'text1',
          opacity: 1,
          symbolPointId: 'id1',
        });
      });

      it('should draw search results for the given matches', () => {
        const canvasManager = TestBed.inject(CanvasManager);
        canvasManager.drawSearchResults(resultsToDraw);

        expect(canvasStyleMapper.mapToCanvasProperties).toHaveBeenCalledWith(resultsToDraw.style);

        resultsToDraw.matches.forEach((result) => {
          const options = {
            baseFill: 'red',
            baseStroke: 'blue',
            strokeWidth: 1,
            baseVertexStroke: 'green',
            highlighterColor: 'yellow',
            highlighterWidth: 2,
            linePattern: { name: 'Dash Dot', strokeDashArray: [10, 3, 3, 3] },
            styleId: '1',
            circleStyle: 'arrow',
            radius: 3,
            transparency: 0.5,
            pointText: 'text1',
            opacity: 1,
            symbolPointId: 'id1',
            searchId: resultsToDraw.searchId,
            groupId: resultsToDraw.searchId,
            groupType: AnnotationGroupType.autoCountTakeoff,
            ordinal: 4,
            version: 1,
            left: coords.x,
            top: coords.y,
            layerId: resultsToDraw.layerId,
            sourceName: 'recepticle',
            customDescription: resultsToDraw.annotationDescription,
          };

          expect(objectFactory.buildCircle).toHaveBeenCalledWith(options, coords.x, coords.y);
          expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(fabricCircle);
        });
        expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      });

      it('should set the sourceName on the shape from the results to draw', () => {
        const canvasManager = TestBed.inject(CanvasManager);
        canvasManager.drawSearchResults(resultsToDraw);

        expect(canvasStyleMapper.mapToCanvasProperties).toHaveBeenCalledWith(resultsToDraw.style);

        resultsToDraw.matches.forEach((result) => {
          const options = {
            baseFill: 'red',
            baseStroke: 'blue',
            strokeWidth: 1,
            baseVertexStroke: 'green',
            highlighterColor: 'yellow',
            highlighterWidth: 2,
            linePattern: { name: 'Dash Dot', strokeDashArray: [10, 3, 3, 3] },
            styleId: '1',
            circleStyle: 'arrow',
            radius: 3,
            transparency: 0.5,
            pointText: 'text1',
            opacity: 1,
            symbolPointId: 'id1',
            searchId: resultsToDraw.searchId,
            groupId: resultsToDraw.searchId,
            groupType: AnnotationGroupType.autoCountTakeoff,
            ordinal: 4,
            version: 1,
            left: coords.x,
            top: coords.y,
            layerId: resultsToDraw.layerId,
            sourceName: 'recepticle',
            customDescription: resultsToDraw.annotationDescription,
          };

          expect(objectFactory.buildCircle).toHaveBeenCalledWith(options, coords.x, coords.y);
          expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(fabricCircle);
        });
        expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      });

      it('should draw search results for the given matches when center x and y are 0', () => {
        resultsToDraw.matches.forEach((result) => {
          result.parentCenterX = 0;
          result.parentCenterY = 0;
        });

        const canvasManager = TestBed.inject(CanvasManager);
        canvasManager.drawSearchResults(resultsToDraw);

        expect(canvasStyleMapper.mapToCanvasProperties).toHaveBeenCalledWith(resultsToDraw.style);

        resultsToDraw.matches.forEach(() => {
          const options = {
            baseFill: 'red',
            baseStroke: 'blue',
            strokeWidth: 1,
            baseVertexStroke: 'green',
            highlighterColor: 'yellow',
            highlighterWidth: 2,
            linePattern: { name: 'Dash Dot', strokeDashArray: [10, 3, 3, 3] },
            styleId: '1',
            circleStyle: 'arrow',
            radius: 3,
            transparency: 0.5,
            pointText: 'text1',
            opacity: 1,
            symbolPointId: 'id1',
            searchId: resultsToDraw.searchId,
            groupId: resultsToDraw.searchId,
            groupType: AnnotationGroupType.autoCountTakeoff,
            ordinal: 4,
            version: 1,
            left: coords.x,
            top: coords.y,
            layerId: resultsToDraw.layerId,
            sourceName: 'recepticle',
            customDescription: resultsToDraw.annotationDescription,
          };

          expect(objectFactory.buildCircle).toHaveBeenCalledWith(options, coords.x, coords.y);
          expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(fabricCircle);
        });
        expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      });
    });

    describe('drawReviewResults', () => {
      beforeEach(() => {
        fabricCircle = AnnotationsHelper.generateAnnotationObjects_circles(1)[0];
        (objectFactory.buildCircleForReview as jest.Mock).mockReturnValue(fabricCircle);
      });

      [
        {
          counted: true,
          selected: true,
          expectedSelected: false,
          fillColor: REVIEW_COLOR.fillYellow,
          borderColor: REVIEW_COLOR.borderYellow,
          colorText: 'yellow',
        },
        {
          counted: false,
          selected: true,
          expectedSelected: true,
          fillColor: REVIEW_COLOR.fillGreen,
          borderColor: REVIEW_COLOR.borderGreen,
          colorText: 'green',
        },
        {
          counted: false,
          selected: false,
          expectedSelected: false,
          fillColor: REVIEW_COLOR.fillRed,
          borderColor: REVIEW_COLOR.borderRed,
          colorText: 'red',
        },
      ].forEach((testCase) => {
        it(`should color matches in ${testCase.colorText} when counted is ${testCase.counted} and selected is ${testCase.selected}`, () => {
          resultsToDraw.matches.forEach((result) => {
            result.counted = testCase.counted;
            result.selected = testCase.selected;
          });

          const canvasManager = TestBed.inject(CanvasManager);
          canvasManager.drawReviewResults(resultsToDraw);
          resultsToDraw.matches.forEach((result) => {
            const options = {
              searchId: resultsToDraw.searchId,
              groupId: resultsToDraw.searchId,
              groupType: MiscFabricGroupType.reviewCircle as const,
              baseStroke: null,
              baseVertexStroke: null,
              stroke: testCase.borderColor,
              vertexStroke: testCase.borderColor,
              ordinal: 4,
              version: 1,
              left: coords.x,
              top: coords.y,
              width: result.width,
              height: result.height,
              radius: result.width,
              selected: testCase.expectedSelected,
              baseFill: testCase.fillColor,
              counted: result.counted,
            };

            expect(objectFactory.buildCircleForReview).toHaveBeenCalledWith(
              options,
              coords.x,
              coords.y,
              options.radius
            );
          });
        });
      });

      it('should use height for radius when height is bigger than width', () => {
        resultsToDraw.matches.forEach((result) => {
          result.width = 10;
          result.height = result.width + 1;
        });

        const canvasManager = TestBed.inject(CanvasManager);
        canvasManager.drawReviewResults(resultsToDraw);
        resultsToDraw.matches.forEach((result) => {
          const options = {
            searchId: resultsToDraw.searchId,
            groupId: resultsToDraw.searchId,
            groupType: MiscFabricGroupType.reviewCircle as const,
            baseStroke: null,
            baseVertexStroke: null,
            stroke: REVIEW_COLOR.borderYellow,
            vertexStroke: REVIEW_COLOR.borderYellow,
            ordinal: 4,
            version: 1,
            left: coords.x,
            top: coords.y,
            width: result.width,
            height: result.height,
            radius: result.height,
            selected: false,
            baseFill: REVIEW_COLOR.fillYellow,
            counted: result.counted,
          };

          expect(objectFactory.buildCircleForReview).toHaveBeenCalledWith(options, coords.x, coords.y, options.radius);
        });
      });

      it('should call calculateTopLeftForMatch with parent center coords', () => {
        const canvasManager = TestBed.inject(CanvasManager);
        canvasManager.drawReviewResults(resultsToDraw);
        resultsToDraw.matches.forEach((result) => {
          expect(calculate.getCanvasCoordsFromPatternCoords as jest.Mock).toHaveBeenCalledWith(
            result.parentCenterX,
            result.parentCenterY
          );
        });
      });

      it('should call calculateTopLeftForMatch with match center coords', () => {
        resultsToDraw.matches.forEach((result) => {
          result.parentCenterX = 0;
          result.parentCenterY = 0;
        });

        const canvasManager = TestBed.inject(CanvasManager);
        canvasManager.drawReviewResults(resultsToDraw);
        resultsToDraw.matches.forEach((result) => {
          expect(calculate.getCanvasCoordsFromPatternCoords as jest.Mock).toHaveBeenCalledWith(
            result.centerX,
            result.centerY
          );
        });
      });

      it('should change review annotation Z order', () => {
        const reviewAnnotations = [];
        fabricCircle.reviewCircle = true;
        resultsToDraw.matches.forEach((result) => {
          fabricCircle.className = result.className;
          reviewAnnotations.push(fabricCircle);
        });

        const canvasManager = TestBed.inject(CanvasManager);
        const spy = jest.spyOn<any, any>(canvasManager, 'changeReviewAnnotationZOrder');
        canvasManager.drawReviewResults(resultsToDraw);

        expect(spy).toHaveBeenCalledWith(reviewAnnotations);
      });

      it('should call render all in active canvas', () => {
        const canvasManager = TestBed.inject(CanvasManager);
        canvasManager.drawReviewResults(resultsToDraw);
        expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      });
    });
  });

  describe('showAnnotations', () => {
    it('should show annotations on canvas', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.showAnnotations();

      expect(Utilities.showAnnotations).toHaveBeenCalled();
    });
  });

  describe('removeReviewAnnotations', () => {
    it('should set review on drawing on false', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.removeReviewAnnotations();
    });

    it('should destroy objects with drawReviewResult as groupType', () => {
      const objects = [
        { id: 'expectedToBeDeletedObjectId', groupType: MiscFabricGroupType.reviewCircle },
        { id: 'objectId', groupType: AnnotationGroupType.lengthTakeoff },
        { id: 'anotherObjectId' },
      ];
      const spy = (ActiveCanvas.canvas.getObjects as jest.Mock).mockReturnValue([...objects]);
      jest.spyOn(ObjectUtils, 'destroy');

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.removeReviewAnnotations();

      expect(spy).toHaveBeenCalled();
      expect(ObjectUtils.destroy).toHaveBeenCalledTimes(1);
      expect(ObjectUtils.destroy).toHaveBeenCalledWith({
        id: 'expectedToBeDeletedObjectId',
        groupType: MiscFabricGroupType.reviewCircle,
      });
      expect(ObjectUtils.destroy).not.toHaveBeenCalledWith({
        id: 'objectId',
        groupType: AnnotationGroupType.lengthTakeoff,
      });
      expect(ObjectUtils.destroy).not.toHaveBeenCalledWith({ id: 'anotherObjectId' });
    });
  });

  describe('updateAnnotationReviewStyle', () => {
    it('should setObjectSpecialStyle', () => {
      const annotation: any = {};
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateAnnotationReviewStyle(annotation);
      expect(utilities.setObjectSpecialStyle).toHaveBeenCalledWith(annotation);
    });

    it('should requestRenderAll', () => {
      const annotation: any = {};
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateAnnotationReviewStyle(annotation);
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
    });
  });

  describe('updateObjectAdderElevationValue', () => {
    let groupObj1: { groupId: string; id: string; adder: {}; elevation: {}; dirty: boolean };
    const options = { isNew: false, unCount: false, notify: true, context: null };

    beforeEach(() => {
      const canvasManager = TestBed.inject(CanvasManager);
      jest.spyOn(canvasManager, 'saveObjects');
      jest.spyOn(canvasManager, 'bindObjectDecorations');

      groupObj1 = { groupId: 'gid1', id: 'go1', adder: {}, elevation: {}, dirty: false };
      spyResults.Selector.getObjectGroup = [groupObj1];
    });

    it('should save objects with updated adder value', () => {
      const properties = {
        groupId: 'gid1',
        selectedAnnotationIds: ['go1'],
        adderElevationValue: 12,
        adderOrElevation: 'adder',
      };
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateObjectAdderElevationValue(properties);

      const expectedObjectsToSave = groupObj1;

      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(canvasManager.saveObjects).toHaveBeenCalledWith([expectedObjectsToSave], options);
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
    });

    it('should save objects with updated elevation value', () => {
      const properties = {
        groupId: 'gid1',
        selectedAnnotationIds: ['go1'],
        adderElevationValue: 13,
        adderOrElevation: 'elevation',
      };
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateObjectAdderElevationValue(properties);

      const expectedObjectsToSave = groupObj1;

      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(canvasManager.saveObjects).toHaveBeenCalledWith([expectedObjectsToSave], options);
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
    });

    it('should not allow to save objects if group id and selected annotation id are undefined', () => {
      const properties = { groupId: undefined, selectedAnnotationIds: [] };
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateObjectAdderElevationValue(properties);

      expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();
      expect(canvasManager.saveObjects).not.toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).not.toHaveBeenCalled();
    });

    it('should not update adder/elevation object to save if object is undefined', () => {
      spyResults.Selector.getObjectGroup = [undefined];
      const properties = { groupId: 'gid1', selectedAnnotationIds: ['go1'] };
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateObjectAdderElevationValue(properties);

      expect(groupObj1.dirty).toBeFalsy();
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(canvasManager.saveObjects).toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
    });
  });

  describe('getExistingCounts', () => {
    it('should return list with counts ', () => {
      const annotations = <any>[
        { id: '11', groupType: AnnotationGroupType.manualCountTakeoff, width: 100, height: 100 },
        { id: '12', groupType: AnnotationGroupType.autoCountTakeoff, width: 150, height: 150 },
      ];

      const coords = {
        left: 20,
        top: 40,
      };
      (annotationObjectInfo.getAbsoluteCoords as jest.Mock).mockReturnValue(coords);

      const calculatedCoords = {
        x: 500,
        y: 600,
      };

      (calculate.getPatternCoordsFromCanvasCoords as jest.Mock).mockReturnValue(calculatedCoords);

      const canvasManager = TestBed.inject(CanvasManager);
      const counts = canvasManager.getExistingCounts(annotations);

      expect(counts).toBeTruthy();
      expect(counts.length).toEqual(2);

      counts.forEach((value, index) => {
        const count: Count = {
          centerX: calculatedCoords.x + annotations[index].width / 2,
          centerY: calculatedCoords.y + annotations[index].height / 2,
          height: annotations[index].height,
          width: annotations[index].width,
        };
        expect(value).toEqual(count);
      });
    });

    it('should convert to integer the width and height of the annotation', () => {
      const annotations = <any>[
        { id: '11', groupType: AnnotationGroupType.manualCountTakeoff, width: 100.5, height: 100.5 },
        { id: '12', groupType: AnnotationGroupType.autoCountTakeoff, width: 150.5, height: 150.5 },
      ];

      const coords = {
        left: 20,
        top: 40,
      };
      (annotationObjectInfo.getAbsoluteCoords as jest.Mock).mockReturnValue(coords);

      const calculatedCoords = {
        x: 500,
        y: 600,
      };

      (calculate.getPatternCoordsFromCanvasCoords as jest.Mock).mockReturnValue(calculatedCoords);

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.getExistingCounts(annotations);

      const counts = canvasManager.getExistingCounts(annotations);

      expect(counts).toBeTruthy();
      expect(counts.length).toEqual(2);

      counts.forEach((value, index) => {
        const count: Count = {
          centerX: calculatedCoords.x + annotations[index].width / 2,
          centerY: calculatedCoords.y + annotations[index].height / 2,
          height: Math.floor(annotations[index].height),
          width: Math.floor(annotations[index].width),
        };
        expect(value).toEqual(count);
      });
    });
  });

  describe('loadDrawingsForCompare()', () => {
    beforeEach(() => {
      jest.spyOn(ActiveCanvas, 'applyTransform').mockImplementation();
    });

    it('should use provided drawings and transform values to fetch, configure, and add images to canvas, then notify when done', async () => {
      const transformMatrix = { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };
      const originalMatrix = { a: 2, b: 3, c: 4, d: 5, tx: 6, ty: 7 };
      const drawingsConfig = <any>{
        originalDrawing: { imagePath: 'blah://location/of/image1.svg' },
        revisedDrawing: { imagePath: 'blah://location/of/image2.svg' },
      };

      const originalImageConfig = new OriginalImageConfig(
        75,
        150,
        drawingsConfig.originalDrawing.imagePath,
        originalMatrix,
        drawingsConfig.originalDrawing.rotation
      );
      const revisedImageConfig = new RevisedImageConfig(
        75,
        150,
        drawingsConfig.revisedDrawing.imagePath,
        transformMatrix
      );

      const originalImg = {
        top: 75,
        left: 150,
        originX: 'center',
        originY: 'center',
        width: 2300,
        height: 1800,
        opacity: 1,
        name: 'original',
      } as fabric.Image;
      const revisedImg = {
        ...originalImg,
        opacity: 1,
        name: 'revised',
      };

      fabric.textureSize = 1000;

      const canvasManager = TestBed.inject(CanvasManager);
      const textureSpy = jest.spyOn(canvasManager, 'setTextureSize').mockImplementation();
      const resetSpy = jest.spyOn(canvasManager, 'resetDrawingCompare');

      const applyColorSpy = drawingCompareProcessor.applyColorToImage as jest.Mock;
      const addImgSpy = drawingCompareProcessor.addImageToCanvas as jest.Mock;
      const applyTransformSpy = (ActiveCanvas.applyTransform as jest.Mock).mockImplementation();

      const configureSpy = drawingCompareProcessor.configureImages as jest.Mock;
      configureSpy.mockReturnValue([originalImageConfig, revisedImageConfig]);

      const loadImageSpy = (drawingCompareProcessor.loadImage as jest.Mock).mockImplementation();
      loadImageSpy
        .mockReturnValueOnce(Promise.resolve(<any>originalImg))
        .mockReturnValueOnce(Promise.resolve(<any>revisedImg));

      await canvasManager.loadDrawingsForCompare(drawingsConfig, transformMatrix);

      expect(ActiveCanvas.fitImageToViewport).toHaveBeenCalledWith(originalImg);
      expect(textureSpy).toHaveBeenCalledWith(4600);
      expect(configureSpy).toHaveBeenCalledWith(drawingsConfig, transformMatrix);
      expect(resetSpy).toHaveBeenCalled();
      expect(applyTransformSpy.mock.calls[0]).toEqual([<any>originalImg, originalMatrix]);
      expect(applyTransformSpy.mock.calls[1]).toEqual([<any>revisedImg, transformMatrix, false]);

      expect(loadImageSpy.mock.calls[0][0].url).toEqual('blah://location/of/image1.svg');
      expect(loadImageSpy.mock.calls[0][0].options.name).toEqual('original');
      expect(loadImageSpy.mock.calls[0][0].options.opacity).toEqual(1);
      expect(loadImageSpy.mock.calls[1][0].url).toEqual('blah://location/of/image2.svg');
      expect(loadImageSpy.mock.calls[1][0].transformMatrix).toEqual(transformMatrix);
      expect(loadImageSpy.mock.calls[1][0].options.name).toEqual('revised');
      expect(loadImageSpy.mock.calls[1][0].options.opacity).toEqual(1);

      expect(applyColorSpy.mock.calls[0]).toEqual([<any>originalImg, '#A10000']);
      expect(applyColorSpy.mock.calls[0]).toEqual([<any>originalImg, '#A10000']);
      expect(applyColorSpy.mock.calls[1]).toEqual([<any>revisedImg, '#012394']);

      expect(addImgSpy.mock.calls[0]).toEqual([<any>originalImg]);
      expect(addImgSpy.mock.calls[1]).toEqual([<any>revisedImg]);

      expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.resetViewportCallback);
      expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.drawingsLoadedForCompareCallBack);
    });

    it(`should adjust the images position if revised image transformation is only an x and y change,
      set the canvas size to the sum of the width of original image width and revised image width if the width is greater than the height
      set the viewport to the image with the largest width
      `, async () => {
      const transformMatrix = { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };
      const drawingsConfig = <any>{
        originalDrawing: { imagePath: 'blah://location/of/image1.svg' },
        revisedDrawing: { imagePath: 'blah://location/of/image2.svg' },
      };

      const originalImageConfig = new OriginalImageConfig(
        75,
        150,
        drawingsConfig.originalDrawing.imagePath,
        null,
        drawingsConfig.originalDrawing.rotation
      );
      const revisedImageConfig = new RevisedImageConfig(
        50,
        100,
        drawingsConfig.revisedDrawing.imagePath,
        transformMatrix
      );

      const originalImg = {
        top: 75,
        left: 150,
        originX: 'center',
        originY: 'center',
        width: 2300,
        height: 1800,
        opacity: 1,
        name: 'original',
      } as fabric.Image;
      const revisedImg = {
        ...originalImg,
        top: 50,
        left: 100,
        originX: 'center',
        originY: 'center',
        width: 2900,
        height: 1800,
        opacity: 1,
        name: 'revised',
      } as fabric.Image;

      fabric.textureSize = 1000;

      const canvasManager = TestBed.inject(CanvasManager);
      const textureSpy = jest.spyOn(canvasManager, 'setTextureSize').mockImplementation();
      const resetSpy = jest.spyOn(canvasManager, 'resetDrawingCompare');

      const applyColorSpy = drawingCompareProcessor.applyColorToImage as jest.Mock;
      const addImgSpy = drawingCompareProcessor.addImageToCanvas as jest.Mock;

      const configureSpy = drawingCompareProcessor.configureImages as jest.Mock;
      configureSpy.mockReturnValue([originalImageConfig, revisedImageConfig]);

      const loadImageSpy = drawingCompareProcessor.loadImage as jest.Mock;
      loadImageSpy
        .mockReturnValueOnce(Promise.resolve(<any>originalImg))
        .mockReturnValueOnce(Promise.resolve(<any>revisedImg));

      await canvasManager.loadDrawingsForCompare(drawingsConfig, transformMatrix);

      expect(ActiveCanvas.fitImageToViewport).toHaveBeenCalledWith(revisedImg);
      expect(textureSpy).toHaveBeenCalledWith(5200);
      expect(configureSpy).toHaveBeenCalledWith(drawingsConfig, transformMatrix);
      expect(resetSpy).toHaveBeenCalled();

      expect(loadImageSpy.mock.calls[0][0].url).toEqual('blah://location/of/image1.svg');
      expect(loadImageSpy.mock.calls[0][0].options.name).toEqual('original');
      expect(loadImageSpy.mock.calls[0][0].options.opacity).toEqual(1);
      expect(loadImageSpy.mock.calls[1][0].url).toEqual('blah://location/of/image2.svg');
      expect(loadImageSpy.mock.calls[1][0].transformMatrix).toEqual(transformMatrix);
      expect(loadImageSpy.mock.calls[1][0].options.name).toEqual('revised');
      expect(loadImageSpy.mock.calls[1][0].options.opacity).toEqual(1);

      expect(applyColorSpy.mock.calls[0]).toEqual([<any>originalImg, '#A10000']);
      expect(applyColorSpy.mock.calls[1]).toEqual([<any>revisedImg, '#012394']);

      expect(addImgSpy.mock.calls[0]).toEqual([<any>originalImg]);
      expect(addImgSpy.mock.calls[1]).toEqual([<any>revisedImg]);

      expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.resetViewportCallback);
      expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.drawingsLoadedForCompareCallBack);
    });

    it(`should set the canvas size to the sum of the height of original image and revised image height if the height is greater than the width
      set the viewport to the image with the largest width`, async () => {
      const transformMatrix = { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };
      const drawingsConfig = <any>{
        originalDrawing: { imagePath: 'blah://location/of/image1.svg' },
        revisedDrawing: { imagePath: 'blah://location/of/image2.svg' },
      };

      const originalImageConfig = new OriginalImageConfig(
        75,
        150,
        drawingsConfig.originalDrawing.imagePath,
        null,
        drawingsConfig.originalDrawing.rotation
      );
      const revisedImageConfig = new RevisedImageConfig(
        50,
        100,
        drawingsConfig.revisedDrawing.imagePath,
        transformMatrix
      );

      const originalImg = {
        top: 75,
        left: 150,
        originX: 'center',
        originY: 'center',
        width: 2300,
        height: 3000,
        opacity: 1,
        name: 'original',
      };
      const revisedImg = {
        ...originalImg,
        top: 50,
        left: 100,
        originX: 'center',
        originY: 'center',
        width: 2900,
        height: 2500,
        opacity: 1,
        name: 'revised',
      };

      fabric.textureSize = 1000;

      const canvasManager = TestBed.inject(CanvasManager);
      const textureSpy = jest.spyOn(canvasManager, 'setTextureSize').mockImplementation();

      const configureSpy = drawingCompareProcessor.configureImages as jest.Mock;
      configureSpy.mockReturnValue([originalImageConfig, revisedImageConfig]);

      const loadImageSpy = drawingCompareProcessor.loadImage as jest.Mock;
      loadImageSpy
        .mockReturnValueOnce(Promise.resolve(<any>originalImg))
        .mockReturnValueOnce(Promise.resolve(<any>revisedImg));

      await canvasManager.loadDrawingsForCompare(drawingsConfig, transformMatrix);

      expect(textureSpy).toHaveBeenCalledWith(5500);
    });

    it('should adjust the revised image matrix, to allow for the realignment of the original drawing, if the original drawing has a matrix with translations', async () => {
      const originalMatrix = { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };
      const transformMatrix = { a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 };
      const drawingsConfig = <any>{
        originalDrawing: { imagePath: 'blah://location/of/image1.svg' },
        revisedDrawing: { imagePath: 'blah://location/of/image2.svg' },
      };

      const originalImageConfig = new OriginalImageConfig(
        75,
        150,
        drawingsConfig.originalDrawing.imagePath,
        originalMatrix,
        drawingsConfig.originalDrawing.rotation
      );
      const revisedImageConfig = new RevisedImageConfig(
        50,
        100,
        drawingsConfig.revisedDrawing.imagePath,
        transformMatrix
      );

      const originalImg = {
        top: 75,
        left: 150,
        originX: 'center',
        originY: 'center',
        width: 2300,
        height: 1800,
        opacity: 1,
        name: 'original',
      };
      const revisedImg = {
        ...originalImg,
        top: 50,
        left: 100,
        originX: 'center',
        originY: 'center',
        width: 2300,
        height: 1800,
        opacity: 1,
        name: 'revised',
      };

      fabric.textureSize = 1000;

      const applyTransformSpy = (ActiveCanvas.applyTransform as jest.Mock).mockReset();

      const configureSpy = drawingCompareProcessor.configureImages as jest.Mock;
      configureSpy.mockReturnValue([originalImageConfig, revisedImageConfig]);

      const loadImageSpy = drawingCompareProcessor.loadImage as jest.Mock;
      loadImageSpy
        .mockReturnValueOnce(Promise.resolve(<any>originalImg))
        .mockReturnValueOnce(Promise.resolve(<any>revisedImg));

      const canvasManager = TestBed.inject(CanvasManager);
      await canvasManager.loadDrawingsForCompare(drawingsConfig, transformMatrix);

      expect(applyTransformSpy.mock.calls[1][1]).toEqual({ a: 7, b: 8, c: 9, d: 10, tx: 16, ty: 18 });
    });

    it('should adjust the image position for original image if revised image transformation is only an x and y change and original image has a matrix', async () => {
      const originalMatrix = { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };
      const transformMatrix = { a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 };
      const drawingsConfig = <any>{
        originalDrawing: { imagePath: 'blah://location/of/image1.svg' },
        revisedDrawing: { imagePath: 'blah://location/of/image2.svg' },
      };

      const originalImageConfig = new OriginalImageConfig(
        75,
        150,
        drawingsConfig.originalDrawing.imagePath,
        originalMatrix,
        drawingsConfig.originalDrawing.rotation
      );
      const revisedImageConfig = new RevisedImageConfig(
        50,
        100,
        drawingsConfig.revisedDrawing.imagePath,
        transformMatrix
      );

      const originalImg = {
        top: 75,
        left: 150,
        originX: 'center',
        originY: 'center',
        width: 2300,
        height: 1800,
        opacity: 1,
        name: 'original',
      } as fabric.Image;
      const revisedImg = {
        ...originalImg,
        top: 50,
        left: 100,
        originX: 'center',
        originY: 'center',
        width: 2300,
        height: 1800,
        opacity: 1,
        name: 'revised',
      } as fabric.Image;

      fabric.textureSize = 1000;

      const canvasManager = TestBed.inject(CanvasManager);
      const textureSpy = jest.spyOn(canvasManager, 'setTextureSize').mockImplementation();
      const resetSpy = jest.spyOn(canvasManager, 'resetDrawingCompare');

      const applyColorSpy = drawingCompareProcessor.applyColorToImage as jest.Mock;
      const addImgSpy = drawingCompareProcessor.addImageToCanvas as jest.Mock;

      const configureSpy = drawingCompareProcessor.configureImages as jest.Mock;
      configureSpy.mockReturnValue([originalImageConfig, revisedImageConfig]);

      const loadImageSpy = drawingCompareProcessor.loadImage as jest.Mock;
      loadImageSpy
        .mockReturnValueOnce(Promise.resolve(<any>originalImg))
        .mockReturnValueOnce(Promise.resolve(<any>revisedImg));

      await canvasManager.loadDrawingsForCompare(drawingsConfig, transformMatrix);

      expect(textureSpy).toHaveBeenCalledWith(4600);
      expect(ActiveCanvas.fitImageToViewport).toHaveBeenCalledWith(originalImg);
      expect(textureSpy).toHaveBeenCalledWith(4600);
      expect(configureSpy).toHaveBeenCalledWith(drawingsConfig, transformMatrix);
      expect(resetSpy).toHaveBeenCalled();

      expect(loadImageSpy.mock.calls[0][0].url).toEqual('blah://location/of/image1.svg');
      expect(loadImageSpy.mock.calls[0][0].options.name).toEqual('original');
      expect(loadImageSpy.mock.calls[0][0].options.opacity).toEqual(1);
      expect(loadImageSpy.mock.calls[1][0].url).toEqual('blah://location/of/image2.svg');
      expect(loadImageSpy.mock.calls[1][0].transformMatrix).toEqual(transformMatrix);
      expect(loadImageSpy.mock.calls[1][0].options.name).toEqual('revised');
      expect(loadImageSpy.mock.calls[1][0].options.opacity).toEqual(1);

      expect(applyColorSpy.mock.calls[0]).toEqual([<any>originalImg, '#A10000']);
      expect(applyColorSpy.mock.calls[1]).toEqual([<any>revisedImg, '#012394']);

      expect(addImgSpy.mock.calls[0]).toEqual([<any>originalImg]);
      expect(addImgSpy.mock.calls[1]).toEqual([<any>revisedImg]);

      expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.resetViewportCallback);
      expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.drawingsLoadedForCompareCallBack);
    });

    it('should call the dialog service if the originalImage is undefined and invoke cancelDrawingCompareCallBack upon confirmation of notification', async () => {
      const transformMatrix = { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };
      const originalMatrix = { a: 2, b: 3, c: 4, d: 5, tx: 6, ty: 7 };
      const drawingsConfig = <any>{
        originalDrawing: { imagePath: 'blah://location/of/image1.svg' },
        revisedDrawing: { imagePath: 'blah://location/of/image2.svg' },
      };

      const originalImageConfig = new OriginalImageConfig(
        75,
        150,
        drawingsConfig.originalDrawing.imagePath,
        originalMatrix,
        drawingsConfig.originalDrawing.rotation
      );
      const revisedImageConfig = new RevisedImageConfig(
        75,
        150,
        drawingsConfig.revisedDrawing.imagePath,
        transformMatrix
      );

      const originalImg = {
        top: 75,
        left: 150,
        originX: 'center',
        originY: 'center',
        width: 0,
        height: 1800,
        opacity: 1,
        name: 'original',
      } as fabric.Image;
      const revisedImg = {
        ...originalImg,
        width: 100,
        opacity: 1,
        name: 'revised',
      } as fabric.Image;

      const canvasManager = TestBed.inject(CanvasManager);
      jest.spyOn(canvasManager, 'resetDrawingCompare');
      const dialogService = TestBed.inject(MepDialogService);
      const confirmSpy = jest.spyOn(dialogService, 'customDialog').mockReturnValue({ afterClosed$: of(true) });

      const configureSpy = drawingCompareProcessor.configureImages as jest.Mock;
      configureSpy.mockReturnValue([originalImageConfig, revisedImageConfig]);
      const loadImageSpy = drawingCompareProcessor.loadImage as jest.Mock;
      loadImageSpy.mockReturnValueOnce(Promise.resolve(<any>revisedImg)).mockReturnValueOnce(Promise.reject());
      jest.spyOn(ActiveCanvas, 'fitImageToViewport').mockClear();

      await canvasManager.loadDrawingsForCompare(drawingsConfig, transformMatrix);

      expect(confirmSpy).toHaveBeenCalledTimes(1);
      expect(ActiveCanvas.fitImageToViewport).not.toHaveBeenCalled();
      expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.cancelDrawingCompareCallBack);
    });

    it('should call the dialog service if the revisedImage is undefined and invoke cancelDrawingCompareCallBack upon confirmation of notification', async () => {
      const transformMatrix = { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };
      const originalMatrix = { a: 2, b: 3, c: 4, d: 5, tx: 6, ty: 7 };
      const drawingsConfig = <any>{
        originalDrawing: { imagePath: 'blah://location/of/image1.svg' },
        revisedDrawing: { imagePath: 'blah://location/of/image2.svg' },
      };

      const originalImageConfig = new OriginalImageConfig(
        75,
        150,
        drawingsConfig.originalDrawing.imagePath,
        originalMatrix,
        drawingsConfig.originalDrawing.rotation
      );
      const revisedImageConfig = new RevisedImageConfig(
        75,
        150,
        drawingsConfig.revisedDrawing.imagePath,
        transformMatrix
      );

      const originalImg = {
        top: 75,
        left: 150,
        originX: 'center',
        originY: 'center',
        width: 100,
        height: 1800,
        opacity: 1,
        name: 'original',
      };
      const revisedImg = {
        ...originalImg,
        width: 0,
        opacity: 1,
        name: 'revised',
      };
      const canvasManager = TestBed.inject(CanvasManager);
      jest.spyOn(canvasManager, 'resetDrawingCompare');
      const dialogService = TestBed.inject(MepDialogService);
      const confirmSpy = jest.spyOn(dialogService, 'customDialog').mockReturnValue({ afterClosed$: of(true) });

      const configureSpy = drawingCompareProcessor.configureImages as jest.Mock;
      configureSpy.mockReturnValue([originalImageConfig, revisedImageConfig]);
      const loadImageSpy = (drawingCompareProcessor.loadImage as jest.Mock).mockImplementation();
      loadImageSpy.mockReturnValueOnce(Promise.reject()).mockReturnValueOnce(Promise.resolve(<any>revisedImg));

      await canvasManager.loadDrawingsForCompare(drawingsConfig, transformMatrix);

      expect(confirmSpy).toHaveBeenCalledTimes(1);
      expect(ActiveCanvas.fitImageToViewport).not.toHaveBeenCalled();
      expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.cancelDrawingCompareCallBack);
    });

    it('should do nothing upon negative confirmation of notification with image undefined (this should never happen)', async () => {
      const transformMatrix = { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };
      const originalMatrix = { a: 2, b: 3, c: 4, d: 5, tx: 6, ty: 7 };
      const drawingsConfig = <any>{
        originalDrawing: { imagePath: 'blah://location/of/image1.svg' },
        revisedDrawing: { imagePath: 'blah://location/of/image2.svg' },
      };

      const originalImageConfig = new OriginalImageConfig(
        75,
        150,
        drawingsConfig.originalDrawing.imagePath,
        originalMatrix,
        drawingsConfig.originalDrawing.rotation
      );
      const revisedImageConfig = new RevisedImageConfig(
        75,
        150,
        drawingsConfig.revisedDrawing.imagePath,
        transformMatrix
      );

      const canvasManager = TestBed.inject(CanvasManager);
      jest.spyOn(canvasManager, 'resetDrawingCompare');
      const dialogService = TestBed.inject(MepDialogService);
      const confirmSpy = jest.spyOn(dialogService, 'customDialog').mockReturnValue({ afterClosed$: of(false) });

      const configureSpy = drawingCompareProcessor.configureImages as jest.Mock;
      configureSpy.mockReturnValue([originalImageConfig, revisedImageConfig]);
      const loadImageSpy = drawingCompareProcessor.loadImage as jest.Mock;
      loadImageSpy.mockReturnValueOnce(Promise.reject()).mockReturnValueOnce(Promise.reject());
      jest.spyOn(CallbackInvoker, 'invokeNotify').mockClear();

      await canvasManager.loadDrawingsForCompare(drawingsConfig, transformMatrix);

      expect(confirmSpy).toHaveBeenCalledTimes(1);
      expect(ActiveCanvas.fitImageToViewport).not.toHaveBeenCalled();
      expect(CallbackInvoker.invokeNotify).not.toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.cancelDrawingCompareCallBack);
    });

    it('should fit the viewport to the revised image if its width is larger than the original image', async () => {
      const originalMatrix = { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };
      const transformMatrix = { a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 };
      const drawingsConfig = <any>{
        originalDrawing: { imagePath: 'blah://location/of/image1.svg' },
        revisedDrawing: { imagePath: 'blah://location/of/image2.svg' },
      };

      const originalImageConfig = new OriginalImageConfig(
        75,
        150,
        drawingsConfig.originalDrawing.imagePath,
        originalMatrix,
        drawingsConfig.originalDrawing.rotation
      );
      const revisedImageConfig = new RevisedImageConfig(
        50,
        100,
        drawingsConfig.revisedDrawing.imagePath,
        transformMatrix
      );

      const originalImg = {
        top: 75,
        left: 150,
        originX: 'center',
        originY: 'center',
        width: 2300,
        height: 1800,
        opacity: 1,
        name: 'original',
      } as fabric.Image;
      const revisedImg = {
        ...originalImg,
        top: 50,
        left: 100,
        originX: 'center',
        originY: 'center',
        width: 4000,
        height: 1800,
        opacity: 1,
        name: 'revised',
      } as fabric.Image;

      const configureSpy = drawingCompareProcessor.configureImages as jest.Mock;
      configureSpy.mockReturnValue([originalImageConfig, revisedImageConfig]);

      const loadImageSpy = drawingCompareProcessor.loadImage as jest.Mock;
      loadImageSpy
        .mockReturnValueOnce(Promise.resolve(<any>originalImg))
        .mockReturnValueOnce(Promise.resolve(<any>revisedImg));

      const canvasManager = TestBed.inject(CanvasManager);
      await canvasManager.loadDrawingsForCompare(drawingsConfig, transformMatrix);

      expect(ActiveCanvas.fitImageToViewport).toHaveBeenCalledWith(revisedImg);
    });

    it('should work with a missing revisedImageConfig.transformMatrix', async () => {
      const originalMatrix = { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };
      const transformMatrix = { a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 };
      const drawingsConfig = <any>{
        originalDrawing: { imagePath: 'blah://location/of/image1.svg' },
        revisedDrawing: { imagePath: 'blah://location/of/image2.svg' },
      };

      const originalImageConfig = new OriginalImageConfig(
        75,
        150,
        drawingsConfig.originalDrawing.imagePath,
        originalMatrix,
        drawingsConfig.originalDrawing.rotation
      );
      const revisedImageConfig = new RevisedImageConfig(50, 100, drawingsConfig.revisedDrawing.imagePath, null);

      const originalImg = {
        top: 75,
        left: 150,
        originX: 'center',
        originY: 'center',
        width: 2300,
        height: 1800,
        opacity: 1,
        name: 'original',
      };
      const revisedImg = {
        ...originalImg,
        top: 50,
        left: 100,
        originX: 'center',
        originY: 'center',
        width: 2300,
        height: 1800,
        opacity: 1,
        name: 'revised',
      };

      fabric.textureSize = 1000;

      const applyTransformSpy = (ActiveCanvas.applyTransform as jest.Mock).mockClear();

      const configureSpy = drawingCompareProcessor.configureImages as jest.Mock;
      configureSpy.mockReturnValue([originalImageConfig, revisedImageConfig]);

      const loadImageSpy = drawingCompareProcessor.loadImage as jest.Mock;
      loadImageSpy
        .mockReturnValueOnce(Promise.resolve(<any>originalImg))
        .mockReturnValueOnce(Promise.resolve(<any>revisedImg));

      const canvasManager = TestBed.inject(CanvasManager);
      await canvasManager.loadDrawingsForCompare(drawingsConfig, transformMatrix);

      expect(applyTransformSpy).toHaveBeenCalledTimes(0);
    });
  });

  describe('setTextureSize()', () => {
    it('should set the provided fabric texture size', () => {
      fabric.textureSize = 0;

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.setTextureSize(42);

      expect(fabric.textureSize).toBe(42);
    });

    it('should throw error if textureSize is to large', () => {
      const consoleErrorSpy = jest.spyOn(console, 'error');
      jest.spyOn(fabric, 'isWebglSupported').mockReturnValue(false);

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.setTextureSize(60000);

      expect(consoleErrorSpy).toHaveBeenCalledWith('Unsupported textureSize, failed with size 60000');
    });

    it('should NOT throw error if textureSize is NOT to large', () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockClear();
      jest.spyOn(fabric, 'isWebglSupported').mockReturnValue(true);

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.setTextureSize(2048);

      expect(consoleErrorSpy).not.toHaveBeenCalled();
    });
  });

  describe('activateManualAlignmentMode()', () => {
    it('should hide the revised image, set the image to use top left coordinates system and adjust the viewport using the original image', () => {
      const mockImage = <any>{
        opacity: 1,
        name: ImageName.original,
        top: 200,
        left: 500,
        originX: 'center',
        originY: 'center',
      };
      const hideImageSpy = drawingCompareProcessor.hideImage as jest.Mock;
      const getImageSpy = drawingCompareProcessor.getImageObject as jest.Mock;
      getImageSpy.mockReturnValue(mockImage);
      const canvasManager = TestBed.inject(CanvasManager);
      const stepSpy = jest.spyOn(canvasManager, 'setManualAlignStep');

      canvasManager.activateManualAlignmentMode();

      expect(stepSpy).toHaveBeenCalledWith(ManualAlignStep.step1);
      expect(hideImageSpy).toHaveBeenCalledWith(ImageName.revised);
      expect(getImageSpy).toHaveBeenCalledWith(ImageName.original);
      expect(mockImage.top).toEqual(0);
      expect(mockImage.left).toEqual(0);
      expect(mockImage.originX).toEqual('center');
      expect(mockImage.originY).toEqual('center');
      expect(ActiveCanvas.fitImageToViewport).toHaveBeenCalledWith(mockImage);
    });
  });

  describe('activateStep2ManualAlignmentMode()', () => {
    it('should set the image to use top left coordinates system, hide the original image and the annotations from step 1, and show the revised image with no transformations', () => {
      const mockImage = <any>{ opacity: 1, name: ImageName.revisedNoTransformations };
      const hideImageSpy = drawingCompareProcessor.hideImage as jest.Mock;
      const hideAnnotationsSpy = drawingCompareProcessor.hideAnnotations as jest.Mock;
      const resetRevisedSpy = drawingCompareProcessor.resetRevisedImage as jest.Mock;
      resetRevisedSpy.mockReturnValue(mockImage);
      const canvasManager = TestBed.inject(CanvasManager);
      const stepSpy = jest.spyOn(canvasManager, 'setManualAlignStep');
      const addImageSpy = drawingCompareProcessor.addImageToCanvas as jest.Mock;

      canvasManager.activateStep2ManualAlignmentMode();

      expect(stepSpy).toHaveBeenCalledWith(ManualAlignStep.step2);
      expect(hideImageSpy).toHaveBeenCalledWith(ImageName.original);
      expect(hideAnnotationsSpy).toHaveBeenCalledWith(ManualAlignStep.step1);
      expect(resetRevisedSpy).toHaveBeenCalled();
      expect(ActiveCanvas.fitImageToViewport).toHaveBeenCalledWith(mockImage);
      expect(addImageSpy).toHaveBeenCalledWith(mockImage);
      expect(mockImage.top).toEqual(0);
      expect(mockImage.left).toEqual(0);
      expect(mockImage.originX).toEqual('center');
      expect(mockImage.originY).toEqual('center');
    });
  });

  describe('setManualAlignStep()', () => {
    it('should set the manual alignment step on the Active Canvas', () => {
      ActiveCanvas.manualAlignStep = null;

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.setManualAlignStep(ManualAlignStep.step1);

      expect(ActiveCanvas.manualAlignStep).toBe(ManualAlignStep.step1);
    });
  });

  describe('resetDrawingCompare()', () => {
    it('should remove canvas annotations and images and reset the manual alignment step on the Active Canvas', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      const stepSpy = jest.spyOn(canvasManager, 'setManualAlignStep');

      canvasManager.resetDrawingCompare();

      expect(drawingCompareProcessor.removeAllAnnotations).toHaveBeenCalled();
      expect(drawingCompareProcessor.removeAllImages).toHaveBeenCalled();
      expect(stepSpy).toHaveBeenCalledWith(null);
    });
  });

  describe('toggleCrosshair', () => {
    [true, false].forEach((status) =>
      it(`should set crosshair mode as ${status}`, () => {
        const canvasManager = TestBed.inject(CanvasManager);
        canvasManager.toggleCrosshair(status);
        expect(sharedGraphicalTakeoffFacade.toggleIsCrossHairEnabled).toHaveBeenCalledWith(status);
      })
    );
  });

  describe('updateObjectLengthById', () => {
    it('should save objects with updated counted value', () => {
      let groupObj1: { groupId: string; id: string; counted: boolean; set: any; dirty: boolean };
      groupObj1 = {
        groupId: 'gid1',
        id: 'go1',
        counted: true,
        set: jest.fn().mockName('set'),
        dirty: true,
      };
      spyResults.Selector.getObjectGroup = [groupObj1];
      const properties = { groupId: 'gid1', id: 'go1', counted: true };
      spyResults = {
        Selector: {
          getGroupByObject: [],
        },
      };
      (Selector.getObjectGroup as jest.Mock).mockReturnValue([
        {
          groupId: 'gid',
          counted: true,
          id: 'go1',
          set: jest.fn().mockName('set'),
          dirty: false,
        },
      ] as any[]);

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateObjectLengthById(properties);
      utilities.setObjectSpecialStyle(properties);
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(Selector.getObjectGroup).toHaveBeenCalled();
    });
    it('should not update counted value when properties do not have groupId', () => {
      const properties = { id: 'test1', counted: false, groupId: undefined };
      const canvasManager = TestBed.inject(CanvasManager);
      jest.spyOn(Selector, 'getObjectGroup').mockClear();
      canvasManager.updateObjectLengthById(properties);
      expect(Selector.getObjectGroup).not.toHaveBeenCalled();
    });
  });

  describe('nextOnDrawingCompare()', () => {
    it('should invoke notify of "nextOnDrawingCompareCallBack"', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.nextOnDrawingCompare();

      expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.nextOnDrawingCompareCallBack);
    });
  });

  describe('filterAnnotationsByTakeoffIds()', () => {
    it('should invoke CallbackInvoker with name = "filterAnnotationByTakeoffIds" and type="notify"', () => {
      const filterTakeoffIds = ['takeoffId1', 'takeoffId2'];

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.filterAnnotationsByTakeoffIds(filterTakeoffIds);

      expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.filterAnnotationByTakeoffIds, {
        filterTakeoffIds,
      });
    });
  });

  describe('getBackgroundCanvasTopLeft()', () => {
    it('should return (0, 0) left and top if background canvas has not background image', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      const leftTop = canvasManager.getBackgroundCanvasTopLeft();
      expect(leftTop).toEqual({ left: 0, top: 0 });
    });

    it('should return calculated left and top of background image', () => {
      const fabricImage: fabric.Image = {
        left: 10,
        top: 5,
        height: 50,
        width: 30,
        scaleX: 1.25,
        scaleY: 1.25,
      } as fabric.Image;

      ActiveCanvas.backgroundCanvas.backgroundImage = fabricImage;

      const canvasManager = TestBed.inject(CanvasManager);
      const leftTop = canvasManager.getBackgroundCanvasTopLeft();
      expect(leftTop).toEqual({ left: 8.75, top: 26.25 });
    });
  });

  it(`should invoke CallbackInvoker with name = "${CANVAS_CALLBACK_NAME.copyAnnotationsCallback}" when copy is called`, () => {
    jest.spyOn(CallbackInvoker, 'invokeKeyboard').mockClear();
    jest.spyOn(window, 'setTimeout').mockClear();
    const canvasManager = TestBed.inject(CanvasManager);

    canvasManager.copy();

    expect(CallbackInvoker.invokeKeyboard).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.copyAnnotationsCallback);
    expect(window.setTimeout).toHaveBeenCalledTimes(1);
  });

  it(`should invoke CallbackInvoker with name = "${CANVAS_CALLBACK_NAME.pasteAnnotationsCallback}" when paste is called`, () => {
    jest.spyOn(CallbackInvoker, 'invokeKeyboard').mockClear();
    jest.spyOn(window, 'setTimeout').mockClear();
    const canvasManager = TestBed.inject(CanvasManager);

    canvasManager.paste();

    expect(CallbackInvoker.invokeKeyboard).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.pasteAnnotationsCallback);
    expect(window.setTimeout).toHaveBeenCalledTimes(1);
  });

  it('getViewportTransform should return ActiveCanvas.canvas.viewportTransform', () => {
    ActiveCanvas.canvas.viewportTransform = [1, 2, 4, 5];
    const canvasManager = TestBed.inject(CanvasManager);
    expect(canvasManager.getViewportTransform()).toEqual([1, 2, 4, 5]);
  });

  describe('loadAnnotations', () => {
    beforeEach(() => {
      jest.spyOn(fabric.ActiveSelection.prototype, 'initialize').mockImplementation(function (objects, options) {
        Object.assign(this, options);
        this._objects = objects.length > 1 ? [...objects] : Object.entries(objects);
      } as any);
    });

    it('should load new annotations on the canvas and remove old ones', async function () {
      const oldObjects = AnnotationsHelper.generateAnnotationObjects.connectedLine(2, 'og', {
        takeoffId: 'tid1',
      });
      const objects = AnnotationsHelper.generateAnnotationObjects.connectedLine(2, 'ng', {
        takeoffId: 'tid1',
      });
      const oldCanvasObjects = [oldObjects[0], oldObjects[1], oldObjects[2]];

      const canvasManager = TestBed.inject(CanvasManager);
      const canvasObjectsToAdd = canvasManager.enlivenObjects(objects);

      (ActiveCanvas.canvas.getObjects as jest.Mock).mockReturnValue(oldCanvasObjects);
      (ActiveCanvas.canvas.getActiveObjects as jest.Mock).mockReturnValue([oldObjects[0]]);
      jest.spyOn(canvasManager, 'bindObjectDecorations');
      jest.spyOn(canvasManager, 'bindConnectedObjects');

      await canvasManager.loadAnnotations(objects);

      expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(...oldCanvasObjects);
      expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(...canvasObjectsToAdd);
      expect(ActiveCanvas.canvas.discardActiveObject).not.toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
      expect(canvasManager.bindConnectedObjects).toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.annotationsLoaded).toHaveBeenCalled();
    });

    it('should load annotations on the canvas and select previously selected objects by id', async function () {
      const oldObjects = AnnotationsHelper.generateAnnotationObjects.connectedLine(2, 'og', {
        takeoffId: 'tid1',
      });
      const objects = AnnotationsHelper.generateAnnotationObjects.connectedLine(2, 'ng', {
        takeoffId: 'tid1',
      });
      const canvasObjects = [objects[0], objects[1], objects[2]];

      const canvasManager = TestBed.inject(CanvasManager);
      const canvasObjectsToAdd = canvasManager.enlivenObjects(objects);

      (ActiveCanvas.canvas.getObjects as jest.Mock).mockReturnValue(canvasObjects);
      (ActiveCanvas.canvas.getActiveObjects as jest.Mock).mockReturnValue([oldObjects[0], oldObjects[1]]);
      jest.spyOn(canvasManager, 'bindObjectDecorations');
      jest.spyOn(canvasManager, 'bindConnectedObjects');

      const expectedActiveSelection = new fabric.ActiveSelection([objects[0], objects[1]], {
        canvas: ActiveCanvas.canvas,
      });

      await canvasManager.loadAnnotations(objects);

      expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(...canvasObjectsToAdd);
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
      expect(canvasManager.bindConnectedObjects).toHaveBeenCalled();

      expect(ActiveCanvas.canvas.discardActiveObject).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.setActiveObject).toHaveBeenCalledWith(expectedActiveSelection);
      expect(sharedGraphicalTakeoffFacade.annotationsLoaded).toHaveBeenCalled();
    });

    it('should load annotations on the canvas and select only one previously selected object by id', async function () {
      const oldObjects = AnnotationsHelper.generateAnnotationObjects.connectedLine(2, 'og', {
        takeoffId: 'tid1',
      });
      const objects = AnnotationsHelper.generateAnnotationObjects.connectedLine(2, 'ng', {
        takeoffId: 'tid1',
      });
      const canvasObjects = [objects[0], objects[1], objects[2]];

      const canvasManager = TestBed.inject(CanvasManager);
      const canvasObjectsToAdd = canvasManager.enlivenObjects(objects);

      (ActiveCanvas.canvas.getObjects as jest.Mock).mockReturnValue(canvasObjects);
      (ActiveCanvas.canvas.getActiveObjects as jest.Mock).mockReturnValue([oldObjects[0]]);
      jest.spyOn(canvasManager, 'bindObjectDecorations');
      jest.spyOn(canvasManager, 'bindConnectedObjects');

      await canvasManager.loadAnnotations(objects);

      expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(...canvasObjectsToAdd);
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
      expect(canvasManager.bindConnectedObjects).toHaveBeenCalled();

      expect(ActiveCanvas.canvas.discardActiveObject).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.setActiveObject).toHaveBeenCalledWith(objects[0]);
      expect(sharedGraphicalTakeoffFacade.annotationsLoaded).toHaveBeenCalled();
    });

    it('should load polygon annotation on the canvas and select the previously selected polygon', async function () {
      const oldObjects: any[] = [AnnotationsHelper.generateAnnotationObjects.connectedPolygon()];
      const objects: any[] = [AnnotationsHelper.generateAnnotationObjects.connectedPolygon()];
      const canvasObjects = [objects[0]];

      const canvasManager = TestBed.inject(CanvasManager);
      const canvasObjectsToAdd = canvasManager.enlivenObjects(objects);

      (ActiveCanvas.canvas.getObjects as jest.Mock).mockReturnValue(canvasObjects);
      (ActiveCanvas.canvas.getActiveObjects as jest.Mock).mockReturnValue([{ polygon: oldObjects[0] }]);
      jest.spyOn(canvasManager, 'bindObjectDecorations');
      jest.spyOn(canvasManager, 'bindConnectedObjects');

      await canvasManager.loadAnnotations(objects);

      expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(...canvasObjectsToAdd);
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
      expect(canvasManager.bindConnectedObjects).toHaveBeenCalled();

      expect(ActiveCanvas.canvas.discardActiveObject).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.setActiveObject).toHaveBeenCalledWith(objects[0]);
      expect(sharedGraphicalTakeoffFacade.annotationsLoaded).toHaveBeenCalled();
    });

    it('should disable takeoffs when loading annotations if takeoffEditing is disabled', async function () {
      const oldObjects = AnnotationsHelper.generateAnnotationObjects.connectedLine(2, 'og', {
        takeoffId: 'tid1',
      });
      const objects = AnnotationsHelper.generateAnnotationObjects.connectedLine(2, 'ng', {
        takeoffId: 'tid1',
      });
      const oldCanvasObjects = [oldObjects[0], oldObjects[1], oldObjects[2]];

      const canvasManager = TestBed.inject(CanvasManager);
      const canvasObjectsToAdd = canvasManager.enlivenObjects(objects);

      ActiveCanvas.detached = true;
      jest.spyOn(sharedGraphicalTakeoffFacade, 'takeoffEditingDisabled').mockReturnValue(true);

      (ActiveCanvas.canvas.getObjects as jest.Mock).mockReturnValue(oldCanvasObjects);
      (ActiveCanvas.canvas.getActiveObjects as jest.Mock).mockReturnValue([oldObjects[0]]);
      jest.spyOn(canvasManager, 'bindObjectDecorations');
      jest.spyOn(canvasManager, 'bindConnectedObjects');
      jest.spyOn(canvasManager, 'disableAllTakeoffSelection');

      await canvasManager.loadAnnotations(objects);

      expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(...oldCanvasObjects);
      expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(...canvasObjectsToAdd);
      expect(ActiveCanvas.canvas.discardActiveObject).not.toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
      expect(canvasManager.bindConnectedObjects).toHaveBeenCalled();

      expect(canvasManager.disableAllTakeoffSelection).toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.annotationsLoaded).toHaveBeenCalled();
    });

    it('should not call disableAllTakeoffSelection and disableSelectionByGroupType if takeoff editing is enabled and detached mode is not active', async function () {
      ActiveCanvas.detached = false;

      const oldObjects = AnnotationsHelper.generateAnnotationObjects.connectedLine(2, 'og', {
        takeoffId: 'tid1',
      });
      const objects = AnnotationsHelper.generateAnnotationObjects.connectedLine(2, 'ng', {
        takeoffId: 'tid1',
      });
      const oldCanvasObjects = [oldObjects[0], oldObjects[1], oldObjects[2]];

      const canvasManager = TestBed.inject(CanvasManager);
      const canvasObjectsToAdd = canvasManager.enlivenObjects(objects);

      ActiveCanvas.detached = false;
      jest.spyOn(sharedGraphicalTakeoffFacade, 'takeoffEditingDisabled').mockReturnValue(false);

      (ActiveCanvas.canvas.getObjects as jest.Mock).mockReturnValue(oldCanvasObjects);
      (ActiveCanvas.canvas.getActiveObjects as jest.Mock).mockReturnValue([oldObjects[0]]);
      jest.spyOn(canvasManager, 'bindObjectDecorations');
      jest.spyOn(canvasManager, 'bindConnectedObjects');
      jest.spyOn(canvasManager, 'disableAllTakeoffSelection');
      jest.spyOn(canvasManager, 'disableSelectionByGroupType');

      await canvasManager.loadAnnotations(objects);

      expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(...oldCanvasObjects);
      expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(...canvasObjectsToAdd);
      expect(ActiveCanvas.canvas.discardActiveObject).not.toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
      expect(canvasManager.bindConnectedObjects).toHaveBeenCalled();

      expect(canvasManager.disableAllTakeoffSelection).not.toHaveBeenCalled();
      expect(canvasManager.disableSelectionByGroupType).not.toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.annotationsLoaded).toHaveBeenCalled();
    });

    it(`should set the workspaces position to 'Send To Back'`, async function () {
      const oldObjects = AnnotationsHelper.generateAnnotationObjects.connectedLine(2, 'og', {
        takeoffId: 'tid1',
      });
      const objects = [
        {
          id: 'workspaceObjectId1',
          groupType: AnnotationGroupType.rectangularWorkspace,
          type: AnnotationType.rectangularWorkspace,
          sendToBack: jest.fn() as any,
        },
        {
          id: 'someObjectId',
          groupType: AnnotationGroupType.arrow,
          type: AnnotationType.line,
          sendToBack: jest.fn() as any,
        },
        {
          id: 'workspaceObjectId2',
          groupType: AnnotationGroupType.polygonWorkspace,
          type: AnnotationType.polygonWorkspace,
          sendToBack: jest.fn() as any,
        },
      ] as (Annotation & fabric.Object & { order: number })[];

      (ActiveCanvas.canvas.getActiveObjects as jest.Mock).mockReturnValue([oldObjects[0]]);
      const canvasManager = TestBed.inject(CanvasManager);
      jest.spyOn(canvasManager, 'updateAnnotationVersion');
      jest.spyOn(canvasManager, 'bindConnectedObjects');
      jest.spyOn(canvasManager, 'bindObjectDecorations');
      jest.spyOn(canvasManager, 'toggleShadows');
      jest.spyOn(canvasManager, 'disableAllTakeoffSelection');
      jest.spyOn(canvasManager, 'disableSelectionByGroupType');

      await canvasManager.loadAnnotations(objects);

      expect(objects[0].sendToBack).toHaveBeenCalled();
      expect(objects[1].sendToBack).not.toHaveBeenCalled();
      expect(objects[2].sendToBack).toHaveBeenCalled();
    });

    it('should activate the editing mode for sticky note on creation', async function () {
      const annotations = <Annotation[]>[
        <Annotation>{
          id: 'stickyId',
          drawingId: 'drawingId',
          groupId: 'groupId-1',
          groupType: 'stickyNote',
          type: 'stickyNote',
        },
      ];
      const annotationsObj = <any>{ objects: annotations };
      const oldObjects = <any[]>[
        {
          type: 'stickyNote',
          visible: true,
          groupId: 'groupId-1',
          groupType: 'stickyNote',
          id: 'stickyId',
          isEditing: true,
        },
      ];
      const enlivenedObjects = <any[]>[
        {
          type: 'stickyNote',
          visible: true,
          groupId: 'groupId-1',
          groupType: 'stickyNote',
          id: 'stickyId',
          enterEditing() {},
          selectAll() {},
        },
      ];

      ActiveCanvas.detached = false;
      jest.spyOn(sharedGraphicalTakeoffFacade, 'takeoffEditingDisabled').mockReturnValue(false);

      const canvasManager = TestBed.inject(CanvasManager);
      jest.spyOn(canvasManager, 'enlivenObjects').mockReturnValue(enlivenedObjects);
      (ActiveCanvas.canvas.getObjects as jest.Mock).mockReturnValue(oldObjects);
      (ActiveCanvas.canvas.getActiveObjects as jest.Mock).mockReturnValue(['stickyId']);
      jest.spyOn(canvasManager, 'bindObjectDecorations');
      jest.spyOn(canvasManager, 'bindConnectedObjects');
      jest.spyOn(canvasManager, 'disableAllTakeoffSelection');
      jest.spyOn(canvasManager, 'disableSelectionByGroupType');
      const enterEditingSpy = jest.spyOn(enlivenedObjects[0], 'enterEditing');
      const selectAllSpy = jest.spyOn(enlivenedObjects[0], 'selectAll');

      await canvasManager.loadAnnotations(annotationsObj);

      expect(enterEditingSpy).toHaveBeenCalledTimes(1);
      expect(selectAllSpy).toHaveBeenCalledTimes(1);
    });

    it('should not activate the editing mode for sticky note when it is not in editing', async function () {
      const annotations = <Annotation[]>[
        <Annotation>{
          id: 'stickyId',
          drawingId: 'drawingId',
          groupId: 'groupId-1',
          groupType: 'stickyNote',
          type: 'stickyNote',
        },
      ];
      const annotationsObj = <any>{ objects: annotations };
      const oldObjects = <any[]>[
        {
          type: 'stickyNote',
          visible: true,
          groupId: 'groupId-1',
          groupType: 'stickyNote',
          id: 'stickyId',
          isEditing: false,
        },
      ];
      const enlivenedObjects = <any[]>[
        {
          type: 'stickyNote',
          visible: true,
          groupId: 'groupId-1',
          groupType: 'stickyNote',
          id: 'stickyId',
          enterEditing() {},
          selectAll() {},
        },
      ];

      ActiveCanvas.detached = false;
      jest.spyOn(sharedGraphicalTakeoffFacade, 'takeoffEditingDisabled').mockReturnValue(false);

      const canvasManager = TestBed.inject(CanvasManager);
      jest.spyOn(canvasManager, 'enlivenObjects').mockReturnValue(enlivenedObjects);
      (ActiveCanvas.canvas.getObjects as jest.Mock).mockReturnValue(oldObjects);
      (ActiveCanvas.canvas.getActiveObjects as jest.Mock).mockReturnValue(['stickyId']);
      jest.spyOn(canvasManager, 'bindObjectDecorations');
      jest.spyOn(canvasManager, 'bindConnectedObjects');
      jest.spyOn(canvasManager, 'disableAllTakeoffSelection');
      jest.spyOn(canvasManager, 'disableSelectionByGroupType');
      const enterEditingSpy = jest.spyOn(enlivenedObjects[0], 'enterEditing');
      const selectAllSpy = jest.spyOn(enlivenedObjects[0], 'selectAll');

      await canvasManager.loadAnnotations(annotationsObj);

      expect(enterEditingSpy).not.toHaveBeenCalled();
      expect(selectAllSpy).not.toHaveBeenCalled();
    });

    it('should not activate the editing mode for sticky note when the note annotations are not displayed in canvas', async function () {
      const annotations = <Annotation[]>[
        <Annotation>{
          id: 'stickyId',
          drawingId: 'drawingId',
          groupId: 'groupId-1',
          groupType: 'stickyNote',
          type: 'stickyNote',
        },
      ];
      const annotationsObj = <any>{ objects: annotations };
      const oldObjects = <any[]>[
        {
          type: 'stickyNote',
          visible: true,
          groupId: 'groupId-1',
          groupType: 'stickyNote',
          id: 'stickyId',
          isEditing: true,
        },
      ];
      const enlivenedObjects = [];

      ActiveCanvas.detached = false;
      jest.spyOn(sharedGraphicalTakeoffFacade, 'takeoffEditingDisabled').mockReturnValue(false);

      const canvasManager = TestBed.inject(CanvasManager);
      jest.spyOn(canvasManager, 'enlivenObjects').mockReturnValue(enlivenedObjects);
      (ActiveCanvas.canvas.getObjects as jest.Mock).mockReturnValue(oldObjects);
      (ActiveCanvas.canvas.getActiveObjects as jest.Mock).mockReturnValue(['stickyId']);
      jest.spyOn(canvasManager, 'bindObjectDecorations');
      jest.spyOn(canvasManager, 'bindConnectedObjects');
      jest.spyOn(canvasManager, 'disableAllTakeoffSelection');
      jest.spyOn(canvasManager, 'disableSelectionByGroupType');

      await canvasManager.loadAnnotations(annotationsObj);

      expect(sharedGraphicalTakeoffFacade.annotationsLoaded).toHaveBeenCalled();
    });

    it('should NOT load annotations if drawing was NOT loaded (see scenario of HON-22361)', async function () {
      const oldObjects = AnnotationsHelper.generateAnnotationObjects.connectedLine(2, 'og', {
        takeoffId: 'tid1',
      });
      const objects = AnnotationsHelper.generateAnnotationObjects.connectedLine(2, 'ng', {
        takeoffId: 'tid1',
      });
      const oldCanvasObjects = [oldObjects[0], oldObjects[1], oldObjects[2]];

      (sharedGraphicalTakeoffFacade.waitDrawingLoadedForAnnotations as jest.Mock).mockImplementation(() => {
        return new Promise<boolean>((resolve) => {
          resolve(false);
        });
      });

      (ActiveCanvas.canvas.getObjects as jest.Mock).mockReturnValue(oldCanvasObjects);
      (ActiveCanvas.canvas.getActiveObjects as jest.Mock).mockReturnValue([oldObjects[0]]);
      const canvasManager = TestBed.inject(CanvasManager);
      jest.spyOn(canvasManager, 'bindObjectDecorations');
      jest.spyOn(canvasManager, 'bindConnectedObjects');

      await canvasManager.loadAnnotations(objects);

      expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(...oldCanvasObjects);
      expect(ActiveCanvas.requestRenderAll).toHaveBeenCalled();
      expect(ActiveCanvas.canvas.add).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.discardActiveObject).not.toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).not.toHaveBeenCalled();
      expect(canvasManager.bindConnectedObjects).not.toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.annotationsLoaded).not.toHaveBeenCalled();
    });

    it('should not remove any review circles', async () => {
      const oldAnnotationObjects = AnnotationsHelper.generateAnnotationObjects.connectedLine(2, 'og', {
        takeoffId: 'tid1',
      });
      const oldReviewCircle = { id: 3, groupType: MiscFabricGroupType.reviewCircle } as FabricReviewCircle;
      const oldMissedSymbol = { id: 5, groupType: MiscFabricGroupType.autocountMissedSymbol } as FabricReviewCircle;

      const objects = AnnotationsHelper.generateAnnotationObjects.connectedLine(2, 'ng', {
        takeoffId: 'tid1',
      });
      const oldCanvasObjects = [
        oldMissedSymbol,
        oldAnnotationObjects[0],
        oldAnnotationObjects[1],
        oldAnnotationObjects[2],
        oldReviewCircle,
      ];

      (ActiveCanvas.canvas.getObjects as jest.Mock).mockReturnValue(oldCanvasObjects);
      (ActiveCanvas.canvas.getActiveObjects as jest.Mock).mockReturnValue([oldAnnotationObjects[0]]);
      const canvasManager = TestBed.inject(CanvasManager);
      await canvasManager.loadAnnotations(objects);

      expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(
        oldAnnotationObjects[0],
        oldAnnotationObjects[1],
        oldAnnotationObjects[2]
      );
    });
  });

  describe('resetTakeoffSelectionBehavior', () => {
    it(`should enable all takeoff annotations`, () => {
      const objects = [
        {
          id: 'someObjectId',
          locked: true,
          set: jest
            .fn()
            .mockName('obj.set')
            .mockImplementation(function (props) {
              return Object.assign(this, props);
            }),
        },
      ];
      (ActiveCanvas.canvas.getObjects as jest.Mock).mockReturnValue([...objects]);
      (annotationObjectInfo.isLinked as jest.Mock).mockReturnValue(true);

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.resetTakeoffSelectionBehavior();

      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(utilities.setObjectSelectionBehavior).toHaveBeenCalled();
      expect(objects[0].locked).toEqual(true); // should not change locked state
    });

    it('should do nothing if takeoff annotations are not linked', () => {
      const objects = [
        {
          id: 'someObjectId',
          locked: true,
          set: jest
            .fn()
            .mockName('obj.set')
            .mockImplementation(function (props) {
              return Object.assign(this, props);
            }),
        },
      ];
      (ActiveCanvas.canvas.getObjects as jest.Mock).mockReturnValue([...objects]);
      (annotationObjectInfo.isLinked as jest.Mock).mockReturnValue(false);

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.resetTakeoffSelectionBehavior();

      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(utilities.setObjectSelectionBehavior).not.toHaveBeenCalled();
      expect(objects[0].locked).toEqual(true);
    });
  });

  describe('disableAllTakeoffSelection', () => {
    beforeEach(() => {
      const canvasManager = TestBed.inject(CanvasManager);
      jest.spyOn(canvasManager, 'clearSelection');
    });

    it(`should disable all takeoff annotations`, () => {
      const objects = [
        {
          id: 'someObjectId',
          selectable: true,
          hasControls: true,
          hasBorders: true,
          locked: false,
          set: jest
            .fn()
            .mockName('obj.set')
            .mockImplementation(function (props) {
              return Object.assign(this, props);
            }),
        },
      ];
      (ActiveCanvas.canvas.getObjects as jest.Mock).mockReturnValue([...objects]);
      (annotationObjectInfo.isLinked as jest.Mock).mockReturnValue(true);

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.disableAllTakeoffSelection();

      expect(canvasManager.clearSelection).toHaveBeenCalled();
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(objects[0].selectable).toEqual(false);
      expect(objects[0].hasControls).toEqual(false);
      expect(objects[0].hasBorders).toEqual(false);
      expect(objects[0].locked).toEqual(false); // should not change locked state
    });

    it('should do nothing if takeoff annotations are not linked', () => {
      const objects = [
        {
          id: 'someObjectId',
          selectable: true,
          hasControls: true,
          hasBorders: true,
          locked: false,
          set: jest
            .fn()
            .mockName('obj.set')
            .mockImplementation(function (props) {
              return Object.assign(this, props);
            }),
        },
      ];
      (ActiveCanvas.canvas.getObjects as jest.Mock).mockReturnValue([...objects]);
      (annotationObjectInfo.isLinked as jest.Mock).mockReturnValue(false);

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.disableAllTakeoffSelection();

      expect(canvasManager.clearSelection).toHaveBeenCalled();
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(objects[0].selectable).toEqual(true);
      expect(objects[0].hasControls).toEqual(true);
      expect(objects[0].hasBorders).toEqual(true);
      expect(objects[0].locked).toEqual(false);
    });
  });

  describe('disableAnnotationGroupSelection', () => {
    beforeEach(() => {
      const canvasManager = TestBed.inject(CanvasManager);
      jest.spyOn(canvasManager, 'clearSelection');
    });

    it(`should disable all annotations from an annotation group`, () => {
      const annotationGroupId = 'groupId1';
      const objects = [
        {
          id: 'someObjectId1',
          groupId: annotationGroupId,
          selectable: true,
          hasControls: true,
          hasBorders: true,
          set: jest
            .fn()
            .mockName('obj.set')
            .mockImplementation(function (props) {
              return Object.assign(this, props);
            }),
        },
      ];
      (ActiveCanvas.canvas.getObjects as jest.Mock).mockReturnValue([...objects]);

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.disableAnnotationGroupSelection(annotationGroupId);

      expect(canvasManager.clearSelection).toHaveBeenCalledTimes(1);
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalledTimes(1);
      expect(objects[0].selectable).toEqual(false);
      expect(objects[0].hasControls).toEqual(false);
      expect(objects[0].hasBorders).toEqual(false);
    });

    it('should do nothing if the annotationGroupId is not found', () => {
      const annotationGroupId = 'groupId1';
      const objects = [
        {
          id: 'someObjectId',
          groupId: 'groupId2',
          selectable: true,
          hasControls: true,
          hasBorders: true,
          locked: false,
          set: jest
            .fn()
            .mockName('obj.set')
            .mockImplementation(function (props) {
              return Object.assign(this, props);
            }),
        },
      ];
      (ActiveCanvas.canvas.getObjects as jest.Mock).mockReturnValue([...objects]);

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.disableAnnotationGroupSelection(annotationGroupId);

      expect(canvasManager.clearSelection).toHaveBeenCalledTimes(1);
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalledTimes(1);
      expect(objects[0].selectable).toEqual(true);
      expect(objects[0].hasControls).toEqual(true);
      expect(objects[0].hasBorders).toEqual(true);
    });
  });

  describe('setAllObjectsSelectionBehavior', () => {
    it(`should call enableAll from Utilities`, () => {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.setAllObjectsSelectionBehavior();

      expect(utilities.setAllObjectsSelectionBehavior).toHaveBeenCalledTimes(1);
    });
  });

  describe('hideImage()', () => {
    it('should set the Opacity on the overlay image to 0 when the overlay image is the one to be hidden', () => {
      const backgroundImage = {
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
        opacity: 0.5,
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;

      const overlayImage = {
        left: 200,
        top: 150,
        width: 2048,
        height: 4096,
        originX: 'center',
        originY: 'center',
        opacity: 1,
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.overlayImage = overlayImage;

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.hideImage(true);

      expect(backgroundImage.opacity).toEqual(0.5);
      expect(overlayImage.opacity).toEqual(0);
      expect(ActiveCanvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should set the Opacity on the background image to 0 when the active image is the one to be hidden', () => {
      const backgroundImage = {
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
        opacity: 0,
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;

      const overlayImage = {
        left: 200,
        top: 150,
        width: 2048,
        height: 4096,
        originX: 'center',
        originY: 'center',
        opacity: 1,
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.overlayImage = overlayImage;

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.hideImage(true);

      expect(backgroundImage.opacity).toEqual(0);
      expect(overlayImage.opacity).toEqual(0);
      expect(ActiveCanvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should set the Opacity on the overlay image to 1 and the background image to 0 when the active image is the one to be hidden and the overlay image is currently visible', () => {
      const backgroundImage = {
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
        opacity: 1,
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;

      const overlayImage = {
        left: 200,
        top: 150,
        width: 2048,
        height: 4096,
        originX: 'center',
        originY: 'center',
        opacity: 1,
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.overlayImage = overlayImage;

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.hideImage(false);

      expect(backgroundImage.opacity).toEqual(0);
      expect(overlayImage.opacity).toEqual(1);
      expect(ActiveCanvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should set the Opacity on the overlay image to 0 and the background image to 0 when the active image is the one to be hidden and the overlay image is currently hidden', () => {
      const backgroundImage = {
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
        opacity: 1,
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;

      const overlayImage = {
        left: 200,
        top: 150,
        width: 2048,
        height: 4096,
        originX: 'center',
        originY: 'center',
        opacity: 0,
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.overlayImage = overlayImage;

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.hideImage(false);

      expect(backgroundImage.opacity).toEqual(0);
      expect(overlayImage.opacity).toEqual(0);
      expect(ActiveCanvas.requestRenderAll).toHaveBeenCalled();
    });
  });

  describe('showImage()', () => {
    it('should set the Opacity on the overlay image to the given opacity', () => {
      const backgroundImage = {
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
        opacity: 1,
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;

      const overlayImage = {
        left: 200,
        top: 150,
        width: 2048,
        height: 4096,
        originX: 'center',
        originY: 'center',
        opacity: 0,
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.overlayImage = overlayImage;

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.showImage(true, 0.88);

      expect(backgroundImage.opacity).toEqual(1);
      expect(overlayImage.opacity).toEqual(0.88);
      expect(ActiveCanvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should set the Opacity on the active image to the given opacity', () => {
      const backgroundImage = {
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
        opacity: 0,
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;

      const overlayImage = {
        left: 200,
        top: 150,
        width: 2048,
        height: 4096,
        originX: 'center',
        originY: 'center',
        opacity: 0,
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.overlayImage = overlayImage;

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.showImage(false, 0.88);

      expect(backgroundImage.opacity).toEqual(0.88);
      expect(overlayImage.opacity).toEqual(0);
      expect(ActiveCanvas.requestRenderAll).toHaveBeenCalled();
    });
  });

  describe('change color/opacity', () => {
    it('should change the image opacity', () => {
      const backgroundImage = {
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
        opacity: 0,
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;

      const overlayImage = {
        left: 200,
        top: 150,
        width: 2048,
        height: 4096,
        originX: 'center',
        originY: 'center',
        opacity: 1,
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.overlayImage = overlayImage;

      const newOpacity = 0.4567;

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.changeImageOpacity(false, newOpacity);
      expect(backgroundImage.opacity).toEqual(newOpacity);

      canvasManager.changeImageOpacity(true, newOpacity);
      expect(overlayImage.opacity).toEqual(newOpacity);
    });

    it('should change the image color', () => {
      const backgroundImage = {
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
        opacity: 0,
        filters: [] as unknown,
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;

      const overlayImage = {
        left: 200,
        top: 150,
        width: 2048,
        height: 4096,
        originX: 'center',
        originY: 'center',
        opacity: 1,
        filters: [] as unknown,
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.overlayImage = overlayImage;

      const newColor = '#12345678';

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.changeImageColor(false, newColor);
      let filter = backgroundImage.filters[backgroundImage.filters.length - 1];
      if (filter) expect(filter.color).toBe(newColor);

      canvasManager.changeImageColor(true, newColor);
      filter = overlayImage.filters[overlayImage.filters.length - 1];
      if (filter) expect(filter.color).toBe(newColor);
    });
  });

  describe('restoreAnnotationGroup', () => {
    beforeEach(() => {
      jest.spyOn(fabric.ActiveSelection.prototype, 'initialize').mockImplementation(function (objects, options) {
        Object.assign(this, options);
        this._objects = objects.length > 1 ? [...objects] : Object.entries(objects);
      } as any);

      const objects = [
        {
          id: 'someObjectId',
          set: jest
            .fn()
            .mockName('obj.set')
            .mockImplementation(function (props) {
              return Object.assign(this, props);
            }),
        },
        {
          id: 'anotherObjectId',
          set: jest
            .fn()
            .mockName('obj.set')
            .mockImplementation(function (props) {
              return Object.assign(this, props);
            }),
        },
      ];
      (ActiveCanvas.canvas.getObjects as jest.Mock).mockReturnValue([...objects]);

      const canvasManager = TestBed.inject(CanvasManager);
      jest.spyOn(canvasManager, 'bindObjectDecorations');
      jest.spyOn(canvasManager, 'bindConnectedObjects');
    });
    it('should re-select the annotation group if the annotation exists on canvas', () => {
      (utilities.selectObjectsByGroup as jest.Mock).mockReturnValue([
        { id: 'someObjectId' },
        { id: 'anotherObjectId' },
      ]);

      const annotationGroup: AnnotationGroup = <any>{
        id: 'annotationGroupId',
      };
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.restoreAnnotationGroup(annotationGroup);

      expect(utilities.selectObjectsByGroup).toHaveBeenCalledExactlyOnceWith(annotationGroup.id);
      expect(annotationObjectLoader.load).not.toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).not.toHaveBeenCalled();
      expect(canvasManager.bindConnectedObjects).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalledTimes(1);
      expect(ActiveCanvas.canvas.setActiveObject).toHaveBeenCalledTimes(1);
      expect(keyboardEventsHandler.toggleListeningToKeyboardEvents).toHaveBeenCalledWith(true);
    });

    it('should get and select the annotation group if the annotation does NOT exists on canvas', () => {
      (utilities.selectObjectsByGroup as jest.Mock)
        .mockReturnValueOnce([])
        .mockReturnValueOnce([{ id: 'someObjectId' }, { id: 'anotherObjectId' }]);

      const annotationGroup = {
        id: null,
      } as AnnotationGroup;
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.restoreAnnotationGroup(annotationGroup);

      expect(utilities.selectObjectsByGroup).toHaveBeenCalledTimes(2);
      expect(utilities.selectObjectsByGroup).toHaveBeenCalledWith(annotationGroup.id);

      expect(annotationObjectLoader.load).toHaveBeenCalledExactlyOnceWith([annotationGroup], {
        canvas: ActiveCanvas.canvas,
        clearCanvas: false,
      });
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalledTimes(1);
      expect(canvasManager.bindConnectedObjects).toHaveBeenCalledTimes(1);
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalledTimes(1);
      expect(ActiveCanvas.canvas.setActiveObject).toHaveBeenCalledTimes(1);
      expect(keyboardEventsHandler.toggleListeningToKeyboardEvents).toHaveBeenCalledWith(true);
    });
  });
});
