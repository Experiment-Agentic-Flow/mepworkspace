import { signal } from '@angular/core';
import { fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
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
  DrawingCompareMode,
  ImageName,
  LinkedView,
  OriginalImageConfig,
  RevisedImageConfig,
  SCALE_TO_BE_CALIBRATED_ID,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { Count, ResultsToDraw } from '@hcworkspace/shared/estimating/autocount/model';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Drawing, TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import { NextTakeoff } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  CANVAS_CALLBACK_NAME,
  CanvasCommand,
  CanvasTool,
  COMMAND,
  ConnectableLine,
  ConnectedObject,
  DecorationSpecialTypes,
  FABRIC_LEGEND_ID,
  FabricDecoration,
  FabricFreehandHighlighterAnnotation,
  FabricLegend,
  FabricLengthTakeoffCircleAnnotation,
  FabricLengthTakeoffLineAnnotation,
  FabricLineHighlighterLineAnnotation,
  FabricManualCountTakeoffAnnotation,
  FabricObject,
  FabricReviewCircle,
  ISO_METRIC_SCALE_ID,
  ManualAlignStep,
  MiscFabricGroupType,
  MODES,
  MultiPageRunInfo,
  ObjectConnection,
  ToolStyle,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoService } from '@ngneat/transloco';
import { fabric } from 'fabric';
import { IEvent } from 'fabric/fabric-impl';
import { MockService } from 'ng-mocks';
import { firstValueFrom, of } from 'rxjs';
import { take } from 'rxjs/operators';
import { SharedGraphicalTakeoffFacade } from '../+state/shared-graphical-takeoff.facade';
import AnnotationsHelper from '../../../test/annotations/annotations-helper.spec';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import ActiveCanvas from './+state/active-canvas';
import ActiveRun from './+state/active-run';
import ActiveTool from './+state/active-tool';
import { ActiveCanvasService } from './+state/active.canvas.service';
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
import { LocalizationUtilities } from './core/localization-utilities';
import { ObjectFactory } from './core/object-factory';
import Selector from './core/selector';
import Utilities from './core/utilities';
import { DisconnectUtils } from './core/utilities.disconnect';
import { ObjectUtils } from './core/utilities.object';
import { PatternUtils } from './core/utilities.pattern';
import { PolarUtils } from './core/utilities.polar';
import { UncountUtils } from './core/utilities.uncount';
import WorkspaceUtil from './core/utilities.workspace';
import CursorEventsHandler from './events/cursor-events.handler';
import { KeyboardEventsHandler } from './events/keyboard-events.handler';
import ObjectEventsHandler from './events/object-events.handler';
import PanZoomEventsHandler from './events/pan-zoom-events.handler';
import { PositionSettings } from './extensions/fabric.extensions.mep-canvas';
import { FabricExtensionsService } from './extensions/fabric.extensions.service';
import { CanvasToolsProvider } from './tools/canvas-tools.provider';
import { AnnotationTool } from './tools/tool.annotation';
import { AnnotationToolsHandler } from './tools/tools.handler';
import { CanvasStyleMapper } from './utils/canvas-style-mapper';
import { RequestUtils } from './utils/request-utils';

describe('CanvasManager', () => {
  let activeCanvasService: ActiveCanvasService;
  let annotationDeleteProcessor: AnnotationDeleteProcessor;
  let annotationMergeProcessor: AnnotationMergeProcessor;
  let annotationObjectInfo: AnnotationObjectInfo;
  let annotationObjectLoader: AnnotationObjectLoader;
  let annotationSplitProcessor: AnnotationSplitProcessor;
  let annotationToolsHandler: AnnotationToolsHandler;
  let canvasBackgroundManager: CanvasBackgroundManager;
  let canvasManager: CanvasManager;
  let canvasStyleMapper: CanvasStyleMapper;
  let canvasToolsProvider: CanvasToolsProvider;
  let connection: Connection;
  let cursorEventsHandler: CursorEventsHandler;
  let dataSerializer: DataSerializer;
  let decoration: Decoration;
  let dialogService: MepDialogService;
  let drawingCompareProcessor: DrawingCompareProcessor;
  let fabricExtensionsService: FabricExtensionsService;
  let keyboardEventsHandler: KeyboardEventsHandler;
  let localizationUtilities: LocalizationUtilities;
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
  let activeToolSpy: jasmine.Spy;

  beforeEach(() => {
    activeCanvasService = MockService(ActiveCanvasService);
    spyOnAllFunctions(activeCanvasService);

    annotationDeleteProcessor = MockService(AnnotationDeleteProcessor);
    spyOnAllFunctions(annotationDeleteProcessor);

    annotationMergeProcessor = MockService(AnnotationMergeProcessor);
    spyOnAllFunctions(annotationMergeProcessor);

    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOnAllFunctions(annotationObjectInfo);

    annotationSplitProcessor = MockService(AnnotationSplitProcessor);
    spyOnAllFunctions(annotationSplitProcessor);

    annotationToolsHandler = MockService(AnnotationToolsHandler);
    spyOnAllFunctions(annotationToolsHandler);

    canvasBackgroundManager = MockService(CanvasBackgroundManager);
    spyOnAllFunctions(canvasBackgroundManager);
    spyOn(CanvasBackgroundManager, 'getDpi').and.returnValue(150);

    canvasStyleMapper = MockService(CanvasStyleMapper);

    canvasToolsProvider = MockService(CanvasToolsProvider);
    spyOnAllFunctions(canvasToolsProvider);

    connection = MockService(Connection);
    spyOnAllFunctions(connection);

    cursorEventsHandler = MockService(CursorEventsHandler);
    spyOnAllFunctions(cursorEventsHandler);

    dataSerializer = MockService(DataSerializer);
    spyOnAllFunctions(dataSerializer);

    decoration = MockService(Decoration);
    spyOnAllFunctions(decoration);
    (decoration.drawLengthText as jasmine.Spy).and.callFake((text: string, options: any) =>
      Object.assign(
        { specialType: DecorationSpecialTypes.lengthDecoration, text: text, set: jasmine.createSpy('decoration.set') },
        options
      )
    );

    drawingCompareProcessor = MockService(DrawingCompareProcessor);
    spyOnAllFunctions(drawingCompareProcessor);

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

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasMode() {
        return signal(MODES.select);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    workspaceUtil = MockService(WorkspaceUtil);
    spyOnAllFunctions(workspaceUtil);

    annotationObjectLoader = MockService(AnnotationObjectLoader);
    spyOnAllFunctions(annotationObjectLoader);

    translocoService = MockService(TranslocoService);
    spyOnAllFunctions(translocoService);

    dialogService = MockService(MepDialogService);
    // spyOnAllFunctions(dialogService);

    annotationObjectLoader = MockService(AnnotationObjectLoader);
    spyOnAllFunctions(annotationObjectLoader);

    localizationUtilities = MockService(LocalizationUtilities);
    spyOnAllFunctions(localizationUtilities);

    fabric.MepCanvas ||= function () {} as any;
    spyOn(fabric, 'MepCanvas').and.callFake(function () {
      return Object.assign(this, FabricCanvasMock.getCanvas());
    });

    ActiveCanvas.backgroundCanvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.foregroundCanvas = FabricCanvasMock.getCanvas();

    spyOn(ActiveCanvas, 'setPosition');
    spyOn(ActiveCanvas, 'absolutePan');
    spyOn(ActiveCanvas, 'relativePan');
    spyOn(ActiveCanvas, 'setZoom');
    spyOn(ActiveCanvas, 'zoomToPoint');
    spyOn(ActiveCanvas, 'requestRenderAll');
    spyOn(ActiveCanvas, 'fitToViewport');
    spyOn(ActiveCanvas, 'fitImageToViewport');
    spyOn(ActiveCanvas, 'applyBackgroundImageOptions');
    spyOn(ActiveCanvas, 'setBackgroundImageAsync');
    spyOn(ActiveCanvas, 'applyTransform');
    spyOn(ActiveCanvas, 'setOverlayImageAsync').and.returnValue(Promise.resolve());
    spyOn(ActiveCanvas, 'setCanvasTextureSize');
    spyOn(ActiveCanvas, 'removeImageColorFilters');
    spyOn(ActiveCanvas, 'applyColorToImage');
    spyOn(ActiveCanvas, 'applyOverlayImageOptions').and.returnValue(undefined);
    spyOn(ActiveCanvas, 'resetTransform');
    spyOn(ActiveCanvas, 'invertTransformMatrix');
    spyOn(ActiveCanvas, 'disposeFilterBackend');

    spyOn(ActiveTool, 'changeProperties');
    spyOn(ActiveTool, 'setDefaultTool');
    activeToolSpy = spyOnProperty(ActiveTool, 'tool').and.returnValue({} as any);
    spyOn(ActiveTool, 'setTool').and.callFake((tool) => {
      activeToolSpy.and.returnValue(tool);
    });

    CallbackInvoker.invoke = () => {};
    spyOn(CallbackInvoker, 'invoke');
    spyOn(CallbackInvoker, 'invokeKeyboard');
    spyOn(CallbackInvoker, 'invokeNotify');
    spyOn(CallbackInvoker, 'invokeToggleForegroundCanvasCallback');
    spyOn(CallbackInvoker, 'setCallbackHandler');

    spyOn(Utilities, 'disableAll');
    spyOn(Utilities, 'setCursors');
    spyOn(Utilities, 'showAnnotations');

    spyResults = {
      Selector: {
        getGroupByObject: [],
        getObjectGroup: [],
        getObjectsByTakeoffId: [],
      },
    };

    spyOn(Selector, 'getGroupByObject').and.callFake(() => spyResults.Selector.getGroupByObject);
    spyOn(Selector, 'getObjectGroup').and.callFake(() => spyResults.Selector.getObjectGroup);
    spyOn(Selector, 'getObjectsByTakeoffId').and.callFake(() => spyResults.Selector.getObjectsByTakeoffId);

    spies = {
      fabric: {
        util: {
          getKlass: {},
        },
      },
    };

    spyOn(fabric.util, 'getKlass').and.callFake((type) => {
      if (!spies.fabric.util.getKlass[type]) {
        spies.fabric.util.getKlass[type] = {};
      }
      if (!spies.fabric.util.getKlass[type].fromObject) {
        spies.fabric.util.getKlass[type].fromObject = jasmine
          .createSpy(`[${type}]fromObject`)
          .and.callFake((o, cb) => cb(Object.assign({ type, enlivened: true }, o)));
      }

      return { fromObject: spies.fabric.util.getKlass[type].fromObject };
    });

    spyOn(window, 'setTimeout');

    canvasManager = TestBed.configureTestingModule({
      providers: [
        { provide: ActiveCanvasService, useValue: activeCanvasService },
        { provide: AnnotationDeleteProcessor, useValue: annotationDeleteProcessor },
        { provide: AnnotationMergeProcessor, useValue: annotationMergeProcessor },
        { provide: AnnotationObjectInfo, useValue: annotationObjectInfo },
        { provide: AnnotationObjectLoader, useValue: annotationObjectLoader },
        { provide: AnnotationSplitProcessor, useValue: annotationSplitProcessor },
        { provide: AnnotationToolsHandler, useValue: annotationToolsHandler },
        { provide: CanvasBackgroundManager, useValue: canvasBackgroundManager },
        { provide: CanvasStyleMapper, useValue: canvasStyleMapper },
        { provide: CanvasToolsProvider, useValue: canvasToolsProvider },
        { provide: Connection, useValue: connection },
        { provide: CursorEventsHandler, useValue: cursorEventsHandler },
        { provide: DataSerializer, useValue: dataSerializer },
        { provide: Decoration, useValue: decoration },
        { provide: DrawingCompareProcessor, useValue: drawingCompareProcessor },
        { provide: FabricExtensionsService, useValue: fabricExtensionsService },
        { provide: KeyboardEventsHandler, useValue: keyboardEventsHandler },
        { provide: LocalizationUtilities, useValue: localizationUtilities },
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
    }).inject(CanvasManager);
  });

  let initOptions;
  beforeEach(() => {
    Config.DRAWINGSCALE = Config.getDefaultScale();

    initOptions = {
      snapAngles: Config.snapAngles,
      callback: CallbackInvoker.invoke,
    };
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
      expect(fabricExtensionsService.initialize).toHaveBeenCalled();
    });

    it('should initialize ActiveTool.setToolCallback', () => {
      const requestUtils = TestBed.inject(RequestUtils);

      ActiveTool.setToolCallback = undefined;
      canvasManager = new CanvasManager(
        fabricExtensionsService,
        activeCanvasService,
        annotationDeleteProcessor,
        annotationMergeProcessor,
        annotationObjectInfo,
        annotationObjectLoader,
        annotationSplitProcessor,
        annotationToolsHandler,
        canvasBackgroundManager,
        canvasStyleMapper,
        canvasToolsProvider,
        connection,
        cursorEventsHandler,
        dataSerializer,
        decoration,
        dialogService,
        drawingCompareProcessor,
        keyboardEventsHandler,
        localizationUtilities,
        objectEventsHandler,
        objectFactory,
        panZoomEventsHandler,
        patternUtils,
        sharedGraphicalTakeoffFacade,
        translocoService,
        utilities,
        workspaceUtil,
        requestUtils
      );

      expect(ActiveTool.setToolCallback).toBeDefined();
    });
  });

  describe('init', () => {
    it('should bind event handlers', () => {
      canvasManager.init(initOptions);

      expect(objectEventsHandler.bindObjectEvents).toHaveBeenCalled();
      expect(keyboardEventsHandler.bindDocumentEvents).toHaveBeenCalled();
      expect(cursorEventsHandler.bindCursorEvents).toHaveBeenCalled();
      expect(panZoomEventsHandler.bindPanZoomEvents).toHaveBeenCalled();
    });

    it('should bind tools', () => {
      const foregroundAnnotationTool: AnnotationTool = { onMouseUp: (ev: IEvent<MouseEvent>) => {} } as AnnotationTool;
      const mainAnnotationTool: AnnotationTool = { onKeyDown(ev: IEvent) {} } as AnnotationTool;

      (canvasToolsProvider.getForegroundCanvasTools as jasmine.Spy).and.returnValue([foregroundAnnotationTool]);
      (canvasToolsProvider.getMainCanvasTools as jasmine.Spy).and.returnValue([mainAnnotationTool]);

      canvasManager.init(initOptions);

      expect(annotationToolsHandler.bindTools).toHaveBeenCalledWith(ActiveCanvas.foregroundCanvas, [
        foregroundAnnotationTool,
      ]);
      expect(annotationToolsHandler.bindTools).toHaveBeenCalledWith(ActiveCanvas.canvas, [mainAnnotationTool]);
    });

    it('should set canvasBackgroundManager viewport', async () => {
      spyOnProperty(ActiveCanvas, 'position$', 'get').and.returnValue(
        of({
          scale: 2,
          x: 10,
          y: 20,
          width: 600,
          height: 400,
        })
      );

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
        canvasManager.init({
          polarCountEnabled: testCase,
          snapAngles: Config.snapAngles,
          callback: CallbackInvoker.invoke,
        } as Parameters<CanvasManager['init']>[0]);

        expect(PolarUtils.polarCountEnabled).toEqual(Boolean(testCase));
      });
    });

    it('should reset cursor', () => {
      canvasManager.init(initOptions);

      expect(utilities.resetCursorForActiveMode).toHaveBeenCalled();
    });

    it('should not reset polar mode', () => {
      spyOn(canvasManager, 'setPolarMode');

      canvasManager.init({
        snapAngles: Config.snapAngles,
        callback: CallbackInvoker.invoke,
        canvasId: 'annotationCanvas',
      } as Parameters<CanvasManager['init']>[0]);

      expect(canvasManager.setPolarMode).not.toHaveBeenCalledWith(false);
    });

    it('should set showPointText', () => {
      canvasManager.init({ ...initOptions, showPointText: true });

      expect(Config.showPointText).toBeTruthy();
    });

    it('should call setTextureSize to (re)set the default fabric texture size', () => {
      spyOn(canvasManager, 'setTextureSize');

      canvasManager.init(initOptions);

      expect(canvasManager.setTextureSize).toHaveBeenCalledWith(2048);
    });

    it('should set initialized canvas manager on ActiveCanvasService', () => {
      canvasManager.init(initOptions);

      expect(activeCanvasService.setInitializedCanvasManager).toHaveBeenCalled();
    });
  });

  describe('bindConnectedObjects', () => {
    it('should bind all canvas connected objects when no other objects are specified ', () => {
      const objects = [{ id: 'someObjectId' }, { id: 'anotherObjectId' }];
      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue([...objects] as any);

      canvasManager.bindConnectedObjects();

      expect(connection.bindConnectedObjects).toHaveBeenCalledWith(objects);
    });

    it('should bind connected objects', () => {
      const objects = [{ id: 'someObjectId' }, { id: 'anotherObjectId' }];

      canvasManager.bindConnectedObjects(objects);

      expect(connection.bindConnectedObjects).toHaveBeenCalledWith(objects);
    });
  });

  describe('pauseActiveTool()', () => {
    it('should set the ActiveTool.tool.paused property to true', () => {
      ActiveTool.tool.name = 'linkedView';
      ActiveTool.tool.paused = false;

      canvasManager.pauseActiveTool();

      expect(ActiveTool.tool.paused).toEqual(true);
    });
  });

  describe('resumeActiveTool()', () => {
    it('should set the ActiveTool.tool.paused property to false', () => {
      ActiveTool.tool.name = 'linkedView';
      ActiveTool.tool.paused = true;

      canvasManager.resumeActiveTool();

      expect(ActiveTool.tool.paused).toEqual(false);
    });
  });

  describe('changeMode', () => {
    beforeEach(() => {
      ActiveCanvas.detached = false;
    });

    it('should change active mode with new value', () => {
      spyOnProperty(sharedGraphicalTakeoffFacade, 'canvasMode', 'get').and.returnValue(signal<MODES>(MODES.pan));
      ActiveRun.inProgress = false;
      activeToolSpy.and.returnValue({ name: 'is_not_AutoCount' });

      canvasManager.changeMode(MODES.pan);
      expect(Utilities.showAnnotations).toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.changeCanvasMode).toHaveBeenCalledWith(MODES.select);
    });

    it('should change active mode to select when the same mode is called', () => {
      spyOnProperty(sharedGraphicalTakeoffFacade, 'canvasMode', 'get').and.returnValue(signal<MODES>(MODES.pan));
      ActiveRun.inProgress = false;
      activeToolSpy.and.returnValue({ name: 'is_not_AutoCount' });

      canvasManager.changeMode(MODES.select);
      expect(Utilities.showAnnotations).toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.changeCanvasMode).toHaveBeenCalledWith(MODES.select);
    });

    it('should set cursor to active tool when active run is in progress', () => {
      spyOnProperty(sharedGraphicalTakeoffFacade, 'canvasMode', 'get').and.returnValue(signal<MODES>(MODES.pan));
      ActiveRun.inProgress = true;
      activeToolSpy.and.returnValue({ name: 'is_not_AutoCount' });

      canvasManager.changeMode(MODES.select);
      expect(Utilities.showAnnotations).toHaveBeenCalled();
      expect(utilities.resetCursorForActiveMode).toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.changeCanvasMode).toHaveBeenCalledWith(MODES.select);
    });

    [true, false].forEach((hideAnnotations) => {
      it(`should ${
        hideAnnotations ? 'not' : ''
      } show annotations on canvas if tool is not autoCount and activeCanvasService.hideAnnotations = "${hideAnnotations}"`, () => {
        activeToolSpy.and.returnValue({ name: 'is_not_AutoCount' });
        spyOnProperty(activeCanvasService, 'hideAnnotations').and.returnValue(hideAnnotations);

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
        canvasManager.changeMode(mode);
        expect(ActiveCanvas.canvas.selection).toBe(true);
      })
    );

    [MODES.pan].forEach((mode) =>
      it(`should disable selection if mode is "${mode}"`, () => {
        spyOnProperty(sharedGraphicalTakeoffFacade, 'canvasMode', 'get').and.returnValue(signal<MODES>(mode));
        ActiveCanvas.detached = true;
        canvasManager.changeMode(mode);
        expect(ActiveCanvas.canvas.selection).toBe(false);
      })
    );
  });

  describe('cancelLinkToEstimatingStep', () => {
    it('should do nothing, if next takeoff is not set', () => {
      spyOnProperty(activeCanvasService, 'nextTakeoff').and.returnValue(null);
      spyOn(canvasManager, 'setTakeoffTool');

      canvasManager.cancelLinkToEstimatingStep();

      expect(canvasManager.setTakeoffTool).not.toHaveBeenCalled();
    });

    it('should do nothing, if next takeoff step is NOT link to estimating', () => {
      const command = {
        tool: {
          name: AnnotationGroupType.lengthTakeoff,
        },
      } as CanvasCommand;
      spyOnProperty(activeCanvasService, 'nextTakeoff').and.returnValue({
        isLinkToEstimatingStep: false,
        takeoffId: 'test-takeoff-id',
        command,
        canDraw: true,
      });
      spyOn(canvasManager, 'setTakeoffTool');

      canvasManager.cancelLinkToEstimatingStep();

      expect(canvasManager.setTakeoffTool).not.toHaveBeenCalled();
    });

    it('should set takeoff tool from next takeoff command, if next takeoff step is link to estimating', () => {
      const command = {
        tool: {
          name: AnnotationGroupType.lengthTakeoff,
        },
      } as CanvasCommand;
      spyOnProperty(activeCanvasService, 'nextTakeoff').and.returnValue({
        isLinkToEstimatingStep: true,
        takeoffId: 'test-takeoff-id',
        command,
        canDraw: true,
      });
      spyOn(canvasManager, 'setTakeoffTool');

      canvasManager.cancelLinkToEstimatingStep();

      expect(canvasManager.setTakeoffTool).toHaveBeenCalledWith(command, 'test-takeoff-id');
    });
  });

  describe('setTakeoffTool', () => {
    beforeEach(() => {
      spyOn(canvasManager, 'cancelRun');
      spyOn(canvasManager, 'changeTool');
    });

    it('should cancel run before setting next takeoff', () => {
      canvasManager.setTakeoffTool({ tool: {} } as CanvasCommand, 'test-takeoff-id');

      expect(canvasManager.cancelRun).toHaveBeenCalledBefore(activeCanvasService.setNextTakeoff as jasmine.Spy);
    });

    it('should set next takeoff before changing tool', () => {
      const command = { tool: { name: AnnotationGroupType.lengthTakeoff } } as CanvasCommand;
      canvasManager.setTakeoffTool(command, 'test-takeoff-id');

      expect(activeCanvasService.setNextTakeoff).toHaveBeenCalledBefore(canvasManager.changeTool as jasmine.Spy);
      expect(activeCanvasService.setNextTakeoff).toHaveBeenCalledWith({
        takeoffId: 'test-takeoff-id',
        command: {
          tool: {
            name: AnnotationGroupType.lengthTakeoff,
          },
        },
        isLinkToEstimatingStep: false,
        canDraw: true,
      } as NextTakeoff);
      expect(canvasManager.changeTool).toHaveBeenCalledWith(command);
    });
  });

  describe('setMultiPageRunInfoOnTool', () => {
    it('should set multipage run info on tool before changing tool', () => {
      ActiveCanvas.drawingId = 'drawing-id-1';

      spyOnProperty(activeCanvasService, 'currentMultiPageRunInfo', 'get').and.returnValue({
        revisionId: 'drawing-id-2',
      } as MultiPageRunInfo);
      spyOnProperty(activeCanvasService, 'isMultiPageRunInProgress', 'get').and.returnValue(true);

      const command = { tool: { name: AnnotationGroupType.lengthTakeoff } } as CanvasCommand;
      canvasManager.changeTool(command);

      const setTool = (ActiveTool.setTool as jasmine.Spy).calls.mostRecent().args[0];

      expect(setTool.continuedRun).toEqual(true);
      expect(setTool.runInfo).toEqual({ revisionId: 'drawing-id-2' });
    });

    it('should not set multipage run info on tool if there is no multipage run in progress', () => {
      ActiveCanvas.drawingId = 'drawing-id-1';

      spyOnProperty(activeCanvasService, 'currentMultiPageRunInfo', 'get').and.returnValue({
        revisionId: 'drawing-id-2',
      } as MultiPageRunInfo);
      spyOnProperty(activeCanvasService, 'isMultiPageRunInProgress', 'get').and.returnValue(false);

      const command = { tool: { name: AnnotationGroupType.lengthTakeoff } } as CanvasCommand;
      canvasManager.changeTool(command);

      const setTool = (ActiveTool.setTool as jasmine.Spy).calls.mostRecent().args[0];

      expect(setTool.continuedRun).toBeFalsy();
      expect(setTool.runInfo).toBeUndefined();
    });

    it('should not set multipage run info on tool if there is no multipage run info', () => {
      ActiveCanvas.drawingId = 'drawing-id-1';

      spyOnProperty(activeCanvasService, 'currentMultiPageRunInfo', 'get').and.returnValue(null);
      spyOnProperty(activeCanvasService, 'isMultiPageRunInProgress', 'get').and.returnValue(true);

      const command = { tool: { name: AnnotationGroupType.lengthTakeoff } } as CanvasCommand;
      canvasManager.changeTool(command);

      const setTool = (ActiveTool.setTool as jasmine.Spy).calls.mostRecent().args[0];

      expect(setTool.continuedRun).toBeFalsy();
      expect(setTool.runInfo).toBeUndefined();
    });

    it('should call cancel run if multi page run is continued on the same drawing', () => {
      ActiveCanvas.drawingId = 'drawing-id-2';

      spyOnProperty(activeCanvasService, 'currentMultiPageRunInfo', 'get').and.returnValue(<any>{
        revisionId: 'drawing-id-2',
      });
      spyOnProperty(activeCanvasService, 'isMultiPageRunInProgress', 'get').and.returnValue(true);

      const command = { tool: { name: AnnotationGroupType.lengthTakeoff } } as CanvasCommand;
      canvasManager.changeTool(command);

      const setTool = (ActiveTool.setTool as jasmine.Spy).calls.mostRecent().args[0];

      expect(setTool.continuedRun).toBeFalsy();
      expect(setTool.runInfo).toBeUndefined();
      expect(activeCanvasService.cancelRun).toHaveBeenCalled();
    });
  });

  describe('changeTool', () => {
    beforeEach(() => {
      spyOn(canvasManager, 'changeToolProperties');
      spyOn(canvasManager, 'cancelRun');
    });

    it('if the tool is next takeoff tool, should set tool takeoffId to nextTakeoffId', () => {
      spyOnProperty(activeCanvasService, 'nextTakeoff').and.returnValue({
        takeoffId: 'test-takeoff-id',
        command: {
          tool: {
            name: AnnotationGroupType.lengthTakeoff,
          },
        },
      } as NextTakeoff);

      const command = {
        tool: { name: AnnotationGroupType.lengthTakeoff, takeoffId: null },
      } as CanvasCommand;
      canvasManager.changeTool(command);

      const setTool = (ActiveTool.setTool as jasmine.Spy).calls.mostRecent().args[0];
      expect(setTool.takeoffId).toBe('test-takeoff-id');
      expect(command.tool.takeoffId).toBe(null); // should not modify the object parameter given!
    });

    it('should set active tool on ActiveTool when tool is changed', () => {
      const command = { tool: { name: 'connectedLine' }, command: COMMAND.drawAnnotation };
      canvasManager.changeTool(command as CanvasCommand);
      expect(ActiveTool.setTool).toHaveBeenCalledWith(command.tool as CanvasTool);
    });

    it('should change tool properties if given a style', () => {
      const style: CanvasTool = { name: 'value' };
      canvasManager.changeTool({ tool: { style } } as CanvasCommand);
      expect(canvasManager.changeToolProperties).toHaveBeenCalledWith(style as Partial<ToolStyle>);
    });

    it('should set item description', () => {
      ActiveTool.tool.itemDescription = undefined;

      canvasManager.changeTool({ tool: { itemDescription: 'Test Description' } } as CanvasCommand);
      expect(ActiveTool.tool.itemDescription).toBe('Test Description');

      canvasManager.changeTool({ tool: {} } as CanvasCommand);
      expect(ActiveTool.tool.itemDescription).toBeUndefined();
    });

    it('should NOT change tool properties if NOT given a style', () => {
      canvasManager.changeTool({ tool: {} } as CanvasCommand);
      expect(canvasManager.changeToolProperties).not.toHaveBeenCalled();
    });

    it('should enable foreground canvas if tool is draw tool', () => {
      canvasManager.changeTool({ tool: {}, command: COMMAND.drawAnnotation } as CanvasCommand);
      expect(CallbackInvoker.invokeToggleForegroundCanvasCallback).toHaveBeenCalledWith(true);
    });

    it('should call invokeToggleForegroundCanvasCallback after cancelRun', () => {
      ActiveRun.inProgress = true;
      activeToolSpy.and.returnValue({ name: 'pointGroup' });
      canvasManager.changeTool({ tool: { name: 'connectedLine' }, command: COMMAND.drawAnnotation } as CanvasCommand);

      expect(canvasManager.cancelRun).toHaveBeenCalledBefore(
        CallbackInvoker.invokeToggleForegroundCanvasCallback as jasmine.Spy
      );
    });

    it('should not enable/disable foreground canvas if tool is not draw tool ', () => {
      canvasManager.changeTool({ tool: {}, command: COMMAND.toggleCrosshair } as CanvasCommand);
      expect(CallbackInvoker.invokeToggleForegroundCanvasCallback).toHaveBeenCalledWith(false);
    });

    it('should cancel run on de-active tool from toolbar', () => {
      ActiveTool.setTool({ name: 'something' } as CanvasTool);
      canvasManager.changeTool({ tool: {}, state: true } as CanvasCommand);

      expect(canvasManager.cancelRun).toHaveBeenCalledWith(false);
    });

    it('should reset cursor', () => {
      canvasManager.changeTool({ tool: {}, state: true } as CanvasCommand);
      expect(utilities.resetCursorForActiveMode).toHaveBeenCalled();
    });

    it('should set zoom and position when secondary match rectangle is drawn', () => {
      const command = {
        tool: {
          name: 'autocount',
          secondarySearchArea: {
            searchId: 'searchId',
            centerX: 1,
            centerY: 2,
            height: 3,
            width: 4,
          },
        },
        command: COMMAND.drawAnnotation,
      };
      const options = {
        groupId: 'searchId',
        groupType: MiscFabricGroupType.secondarySearchAreaRectangle,
        stroke: '#ffa500',
        vertexStroke: '#ffa500',
      };
      let rectangle = AnnotationsHelper.generateAnnotationObject(options) as any;
      rectangle.height = 95;
      rectangle.width = 120;
      rectangle.strokeWidth = 5;
      rectangle.aCoords = {
        tl: { x: 1, y: 1 },
        tr: { x: 2, y: 1 },
        bl: { x: 1, y: 2 },
        br: { x: 2, y: 2 },
      };

      const backgroundImage = {
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;
      (ActiveCanvas.backgroundCanvas.getWidth as jasmine.Spy).and.returnValue(1771);
      (ActiveCanvas.backgroundCanvas.getHeight as jasmine.Spy).and.returnValue(897);
      const coords = { x: 10, y: 20 };
      spyOn(Calculate, 'getCanvasCoordsFromPatternCoords').and.returnValue(coords);

      const crateSecondarySearchAreaSpy = spyOn(patternUtils, 'createSecondarySearchAreaRectangle').and.returnValue(
        rectangle
      );
      canvasManager.changeTool(command as CanvasCommand);

      const expectedSettings = { x: 878, y: 441, scale: 5 };
      expect(ActiveCanvas.setPosition).toHaveBeenCalledWith(expectedSettings);
      expect(crateSecondarySearchAreaSpy).toHaveBeenCalled();
    });

    it('should draw on canvas a rectangle for secondary search match', () => {
      const command = {
        tool: {
          name: 'autocount',
          secondarySearchArea: {
            searchId: 'searchId',
            centerX: 1,
            centerY: 2,
            height: 3,
            width: 4,
          },
        },
        command: COMMAND.drawAnnotation,
      };
      const options = {
        groupId: 'searchId',
        groupType: MiscFabricGroupType.secondarySearchAreaRectangle,
        stroke: '#ffa500',
        vertexStroke: '#ffa500',
      };
      let rectangle = AnnotationsHelper.generateAnnotationObject(options) as any;
      rectangle.height = 95;
      rectangle.width = 120;
      rectangle.strokeWidth = 5;
      rectangle.aCoords = {
        tl: { x: 1, y: 1 },
        tr: { x: 2, y: 1 },
        bl: { x: 1, y: 2 },
        br: { x: 2, y: 2 },
      };
      const backgroundImage = {
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;
      (ActiveCanvas.backgroundCanvas.getWidth as jasmine.Spy).and.returnValue(1771);
      (ActiveCanvas.backgroundCanvas.getHeight as jasmine.Spy).and.returnValue(897);

      const crateSecondarySearchAreaSpy = spyOn(patternUtils, 'createSecondarySearchAreaRectangle').and.returnValue(
        rectangle
      );

      canvasManager.changeTool(command as CanvasCommand);

      expect(crateSecondarySearchAreaSpy).toHaveBeenCalled();
    });

    it('should not hide annotations on canvas if the current tool is not PatternSearch', () => {
      canvasManager.changeTool({ tool: { name: 'connectedLine' } } as CanvasCommand);

      expect(utilities.hideAnnotations).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.isDrawingMode).toBeFalsy();
      expect(ActiveRun.inProgress).toBeTruthy();
      expect(Utilities.disableAll).toHaveBeenCalled();
    });

    it('should clear annotation outline on ActiveTool when tool is changed (of drawAnnotation command type)', () => {
      spyOn(canvasManager, 'clearSelection');
      const command = { tool: { name: 'connectedLine' }, command: COMMAND.drawAnnotation };
      canvasManager.changeTool(command as CanvasCommand);
      expect(canvasManager.clearSelection).toHaveBeenCalled();
    });
  });

  describe('changeToolProperties', () => {
    it('it should change active tool properties', () => {
      const properties: Partial<ToolStyle> = { baseFill: 'value' };
      canvasManager.changeToolProperties(properties);
      expect(ActiveTool.changeProperties).toHaveBeenCalledWith(properties);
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
      canvasManager.changeAnnotationZOrder(objToChange, 'forward');

      expect((ActiveCanvas.canvas.bringForward as jasmine.Spy).calls.count()).toBe(2);
      expect(ActiveCanvas.canvas.bringForward).toHaveBeenCalledWith(groupObj1);
      expect(ActiveCanvas.canvas.bringForward).toHaveBeenCalledWith(groupObj2);

      expect(ActiveCanvas.canvas.sendBackwards).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.bringToFront).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.sendToBack).not.toHaveBeenCalled();
    });

    it('"backward" should send group backwards', function () {
      canvasManager.changeAnnotationZOrder(objToChange, 'backward');

      expect((ActiveCanvas.canvas.sendBackwards as jasmine.Spy).calls.count()).toBe(2);
      expect(ActiveCanvas.canvas.sendBackwards).toHaveBeenCalledWith(groupObj1);
      expect(ActiveCanvas.canvas.sendBackwards).toHaveBeenCalledWith(groupObj2);

      expect(ActiveCanvas.canvas.bringForward).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.bringToFront).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.sendToBack).not.toHaveBeenCalled();
    });

    it('"front" should bring group to front', function () {
      canvasManager.changeAnnotationZOrder(objToChange, 'front');

      expect((ActiveCanvas.canvas.bringToFront as jasmine.Spy).calls.count()).toBe(2);
      expect(ActiveCanvas.canvas.bringToFront).toHaveBeenCalledWith(groupObj1);
      expect(ActiveCanvas.canvas.bringToFront).toHaveBeenCalledWith(groupObj2);

      expect(ActiveCanvas.canvas.bringForward).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.sendBackwards).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.sendToBack).not.toHaveBeenCalled();
    });

    it('"back" should send group to back', function () {
      canvasManager.changeAnnotationZOrder(objToChange, 'back');

      expect((ActiveCanvas.canvas.sendToBack as jasmine.Spy).calls.count()).toBe(2);
      expect(ActiveCanvas.canvas.sendToBack).toHaveBeenCalledWith(groupObj1);
      expect(ActiveCanvas.canvas.sendToBack).toHaveBeenCalledWith(groupObj2);

      expect(ActiveCanvas.canvas.bringForward).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.sendBackwards).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.bringToFront).not.toHaveBeenCalled();
    });

    it('invalid value should change nothing', function () {
      canvasManager.changeAnnotationZOrder(objToChange, 'invalid' as any);

      expect(Selector.getObjectGroup).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.bringForward).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.sendBackwards).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.bringToFront).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.sendToBack).not.toHaveBeenCalled();
    });
  });

  describe('hideAnnotationsByTakeoffIdsOnCanvas', () => {
    it('should hide all objects including decorations', () => {
      // This is intended to cover the scenario of MEPLE-4035.
      const objects = AnnotationsHelper.generateAnnotationObjects.connectedLine(2, 'og', {
        takeoffId: 'takeoffToHide',
      });
      spyOn(objects[0], 'set');
      spyOn(objects[1], 'set');
      spyOn(objects[2], 'set');

      const decoration = AnnotationsHelper.generateAnnotationObjects_circles(1);
      objects[1].decorations = [decoration];

      const canvasObjects = [objects[0], decoration, objects[1], objects[2]];
      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue(canvasObjects);
      (objects[1].showDecorations as jasmine.Spy).and.callFake(() => {
        canvasObjects.splice(canvasObjects.indexOf(decoration), 1);
      });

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
      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.callFake(() => [...objects]);

      canvasManager.hideAnnotationsByTakeoffIdsOnCanvas(['takeoffToHide']);

      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should NOT call requestRenderAll if nothing changed', () => {
      const objects = AnnotationsHelper.generateAnnotationObjects.connectedLine(2, 'og', {
        takeoffId: 'takeoffToHide',
        hidden: true,
        visible: false,
      });
      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue(objects);

      canvasManager.hideAnnotationsByTakeoffIdsOnCanvas(['takeoffToHide']);

      expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();
    });
  });

  describe('enlivenObjects', () => {
    it('it should enliven annotation objects', () => {
      const annotationObject = { objects: buildDocs(2) as (Annotation & { order: number })[] };
      const result = canvasManager.enlivenObjects(annotationObject.objects);

      const fromObject0 = spies.fabric.util.getKlass[buildDocs(2)[0].type].fromObject.calls.all();
      expect(
        fromObject0.some((call) => {
          return call.args[0].id === buildDocs(2)[0].id;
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
      canvasManager.resetZoom();

      expect(ActiveCanvas.setZoom).toHaveBeenCalledWith(1);
    });
  });

  describe('changeZoom', () => {
    it('should zoom in to center point if given a positive step', () => {
      (ActiveCanvas.backgroundCanvas.getZoom as jasmine.Spy).and.returnValue(1.25);
      ActiveCanvas.backgroundCanvas.width = 800;
      ActiveCanvas.backgroundCanvas.height = 600;

      canvasManager.changeZoom(1.25);

      expect(ActiveCanvas.zoomToPoint).toHaveBeenCalledWith(new fabric.Point(400, 300), 1.5625);
    });

    it('should zoom out from center point if given a negative step', () => {
      (ActiveCanvas.backgroundCanvas.getZoom as jasmine.Spy).and.returnValue(1.5625);
      ActiveCanvas.backgroundCanvas.width = 800;
      ActiveCanvas.backgroundCanvas.height = 600;

      canvasManager.changeZoom(-1.25);

      expect(ActiveCanvas.zoomToPoint).toHaveBeenCalledWith(new fabric.Point(400, 300), 1.25);
    });

    it('should not change zoom if given step is 0', () => {
      canvasManager.changeZoom(0);

      expect(ActiveCanvas.zoomToPoint).not.toHaveBeenCalled();
    });
  });

  describe('setDrawingView', () => {
    it('should call setView if drawingId matches ActiveCanvas.drawingId without invoking CallbackInvoker', () => {
      const setViewSpy = spyOn(canvasManager, 'setView');
      const viewport = { a: 1, tx: 2, ty: 3 };
      ActiveCanvas.drawingId = 'test';

      canvasManager.setDrawingView('test', viewport);

      expect(setViewSpy).toHaveBeenCalledWith(viewport);
      expect(CallbackInvoker.invoke).not.toHaveBeenCalled();
      expect(ActiveCanvas.relativePan).not.toHaveBeenCalled();
    });

    it('should invoke the changeDrawing callback if drawingId does not match ActiveCanvas.drawingId', () => {
      const setViewSpy = spyOn(canvasManager, 'setView');
      const viewport = { a: 1, tx: 2, ty: 3 };
      ActiveCanvas.drawingId = 'no match';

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

      canvasManager.setView(viewport);
      expect(ActiveCanvas.setPosition).toHaveBeenCalledWith({ scale: 80, x: 1000, y: 500 });
    });
  });

  describe('setViewport', () => {
    beforeEach(() => {
      spyOn(canvasManager, 'fitToViewport');
    });

    it('should set viewport for each canvas and fit to viewport', () => {
      const viewport = {
        width: 1000,
        height: 500,
      };
      (activeCanvasService.whenCanvasManagerIsInitialized as jasmine.Spy).and.callFake((callback) => {
        callback();
      });

      canvasManager.setViewport(viewport);

      [ActiveCanvas.canvas, ActiveCanvas.foregroundCanvas, ActiveCanvas.backgroundCanvas].forEach((canvas) => {
        expect(canvas.setDimensions).toHaveBeenCalledWith({
          width: viewport.width,
          height: viewport.height,
        });
      });
    });

    it('should not set viewport if canvas manager is not initialized', () => {
      const viewport = {
        width: 1000,
        height: 500,
      };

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

      canvasManager.setActualSize();

      const expectedPosition: PositionSettings = { scale: 1, x: 2370, y: 1725 };
      expect(ActiveCanvas.setPosition).toHaveBeenCalledWith(expectedPosition);
    });

    it('if background image is NOT set, it should position to origin (0,0)', () => {
      ActiveCanvas.backgroundCanvas.backgroundImage = null;

      canvasManager.setActualSize();

      const expectedPosition: PositionSettings = { scale: 1, x: 0, y: 0 };
      expect(ActiveCanvas.setPosition).toHaveBeenCalledWith(expectedPosition);
    });
  });

  describe('setOverlayImage', () => {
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
        dispose: jasmine.createSpy('overlayImage.dispose') as any,
      } as fabric.Image;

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
        dispose: jasmine.createSpy('overlayImage.dispose') as any,
      } as fabric.Image;

      (ActiveCanvas.invertTransformMatrix as jasmine.Spy).and.callFake((m: TransformMatrix) => ({
        a: m.d,
        b: m.c,
        c: m.b,
        d: m.a,
        tx: m.ty,
        ty: m.tx,
      }));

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

      expect(overlayImage.dispose).toHaveBeenCalledBefore(ActiveCanvas.setOverlayImageAsync);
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
        dispose: jasmine.createSpy('overlayImage.dispose') as any,
      } as fabric.Image;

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
      const overlayImage = {
        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
        dispose: jasmine.createSpy('overlayImage.dispose') as any,
      } as fabric.Image;

      spyOn(canvasManager, 'loadDrawing').and.callFake(() => {
        return new Promise((resolve) => {
          resolve();
        });
      });
      spyOn(canvasManager, 'fitToViewport');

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

      expect(canvasManager.cancelRun).not.toThrow();
    });
  });

  describe('endRun()', () => {
    [true, false].forEach((continueRun) =>
      it(`it should fire end run for each canvas with continueRun ${continueRun}`, () => {
        spyOn(canvasManager, 'resumeActiveTool');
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
      canvasManager.undoInRun();

      expect(ActiveCanvas.canvas.fire).toHaveBeenCalledWith(Constants.EVENTS.undoInRun);
      expect(ActiveCanvas.foregroundCanvas.fire).toHaveBeenCalledWith(Constants.EVENTS.undoInRun);
    });
  });

  describe('sendElevationChange()', () => {
    it(`it should fire sendElevationChange for each canvas`, () => {
      canvasManager.sendElevationChange(1);

      expect(ActiveCanvas.canvas.fire).toHaveBeenCalledWith(Constants.EVENTS.setElevation, { elevation: 1 });
      expect(ActiveCanvas.foregroundCanvas.fire).toHaveBeenCalledWith(Constants.EVENTS.setElevation, { elevation: 1 });
    });
  });

  describe('updateLockAndSaveGroups()', () => {
    beforeEach(() => {
      spyOn(canvasManager, 'saveObjects');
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
      (annotationObjectInfo.supportsLock as jasmine.Spy).and.callFake(
        (x) => x.groupType !== MiscFabricGroupType.legend
      );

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
      (annotationObjectInfo.supportsLock as jasmine.Spy).and.callFake(
        (x) => x.groupType !== MiscFabricGroupType.legend
      );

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
      canvasManager.calibrateScaleMode({} as CalibrationKnownLength);

      expect(Utilities.disableAll).toHaveBeenCalled();
      expect(ActiveCanvas.knownLength).toEqual({} as CalibrationKnownLength);
      expect(ActiveCanvas.calibratingScale).toEqual(true);
    });
  });

  describe('tearDown()', () => {
    it('should dispose of fabric filter backend', () => {
      canvasManager.teardown();

      expect(ActiveCanvas.disposeFilterBackend).toHaveBeenCalled();
    });

    it('should unbind from document events', () => {
      canvasManager.teardown();

      expect(keyboardEventsHandler.unbindDocumentEvents).toHaveBeenCalled();
    });

    it('should cancel run', () => {
      const spyCancelRun = spyOn(canvasManager, 'cancelRun');
      canvasManager.teardown();

      expect(spyCancelRun).toHaveBeenCalledWith(false);
    });

    it('should dispose of canvases', () => {
      canvasManager.teardown();

      expect(ActiveCanvas.backgroundCanvas.dispose).toHaveBeenCalled();
      expect(ActiveCanvas.canvas.dispose).toHaveBeenCalled();
      expect(ActiveCanvas.foregroundCanvas.dispose).toHaveBeenCalled();
    });

    it('should reset initialized canvas manager on ActiveCanvasService', () => {
      canvasManager.teardown();

      expect(activeCanvasService.resetInitializedCanvasManager).toHaveBeenCalled();
    });

    it('should reset loadedDrawingId$', (done) => {
      // call loadDrawing to set the loaded url to something
      (canvasBackgroundManager.loadBackground as jasmine.Spy).and.returnValue(true);
      canvasManager.loadDrawing({ id: 'some-drawing-id' } as Drawing).then(() => {
        canvasManager.teardown();

        expect(activeCanvasService.setLoadedDrawingId).toHaveBeenCalledWith(null);
        done();
      });
    });

    it('should reset any annotations loaded state', () => {
      canvasManager.teardown();

      expect(activeCanvasService.setAnyAnnotationsLoaded).toHaveBeenCalledWith(false);
    });

    it('should reset the set viewport', () => {
      canvasManager.teardown();

      expect(activeCanvasService.toggleIsCanvasViewportSet).toHaveBeenCalledWith(false);
    });
  });

  describe('cleanupCalibration()', () => {
    it('should enable annotations on canvas', () => {
      canvasManager.cleanupCalibration();

      expect(ActiveCanvas.canvas.fire).toHaveBeenCalledWith(Constants.EVENTS.cleanupCalibration);
      expect(utilities.enableAll).toHaveBeenCalled();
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

      canvasManager.connectObject(annotation, connections);
      expect(connection.connect).toHaveBeenCalledWith(annotation as Partial<ConnectedObject>, connections);
    });
  });

  describe('loadDrawing', () => {
    beforeEach(() => {
      spyOn(canvasManager, 'fitToViewport');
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

        spyOn(canvasManager, 'setDrawingId');
        spyOn(canvasManager, 'setDrawingName');
        spyOn(canvasManager, 'setDrawingScale');

        await canvasManager.loadDrawing(drawing);

        expect(canvasManager.setDrawingScale).toHaveBeenCalledWith(value);
      });
    });

    it('should return if no drawing', async () => {
      spyOn(canvasManager, 'setDrawingId');
      spyOn(canvasManager, 'setDrawingName');
      spyOn(canvasManager, 'setDrawingScale');

      await canvasManager.loadDrawing(null);

      expect(canvasBackgroundManager.loadBackground).not.toHaveBeenCalled();
      expect(canvasManager.setDrawingId).not.toHaveBeenCalled();
      expect(canvasManager.setDrawingName).not.toHaveBeenCalled();
      expect(canvasManager.setDrawingScale).not.toHaveBeenCalled();
    });

    it('should call setView if nextView is not null', async function () {
      ActiveCanvas.drawingId = 'firstDrawing';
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

      spyOn(canvasManager, 'setDrawingId');
      spyOn(canvasManager, 'setDrawingName');
      spyOn(canvasManager, 'setDrawingScale');
      spyOn(canvasManager, 'setView');
      (canvasBackgroundManager.loadBackground as jasmine.Spy).and.returnValue(true);

      canvasManager.setDrawingView('nextDrawing', nextView);

      await canvasManager.loadDrawing(drawing);

      expect(canvasManager.setView).toHaveBeenCalledWith(nextView);
      expect(canvasManager.fitToViewport).not.toHaveBeenCalled();

      (canvasManager.setView as jasmine.Spy).calls.reset();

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

      spyOn(canvasManager, 'setDrawingId');
      spyOn(canvasManager, 'setDrawingName');
      spyOn(canvasManager, 'setDrawingScale');
      spyOn(canvasManager, 'setView');
      (canvasBackgroundManager.loadBackground as jasmine.Spy).and.returnValue(true);

      await canvasManager.loadDrawing(drawing);

      expect(canvasManager.fitToViewport).toHaveBeenCalled();

      (canvasManager.fitToViewport as jasmine.Spy).calls.reset();
      (canvasBackgroundManager.loadBackground as jasmine.Spy).and.returnValue(false);

      await canvasManager.loadDrawing(drawing);

      expect(canvasManager.fitToViewport).not.toHaveBeenCalled();
    });

    it('should call setDrawingId before drawingLoadedCallback - see HON-19891', async function () {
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

      spyOn(canvasManager, 'setDrawingId');
      spyOn(canvasManager, 'setDrawingName');
      spyOn(canvasManager, 'setDrawingScale');
      spyOn(canvasManager, 'setView');

      await canvasManager.loadDrawing(drawing);

      expect(canvasManager.setDrawingId).toHaveBeenCalledBefore(CallbackInvoker.invokeNotify);
      expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.drawingLoadedCallback);
    });
  });

  describe('setDrawingScale', () => {
    afterEach(() => {
      Config.SCALEMULTIPLIER = 1;
    });

    [null, undefined].forEach(function (value) {
      it(`should set scale for scale = ${value}`, function () {
        canvasManager.setDrawingScale(value);

        expect(Config.DRAWINGSCALE).toEqual(Config.getDefaultScale());
      });

      it(`should calculate ScaleMultiplier for scale = ${value}`, function () {
        spyOn(Calculate, 'getScaleMultiplier');

        canvasManager.setDrawingScale(value);

        expect(Calculate.getScaleMultiplier).toHaveBeenCalledWith(Config.getDefaultScale());
      });
    });

    it('should call setIsoMode with false in setDrawingScale', () => {
      const newScale = Config.getDefaultScale();
      newScale.scaleType = ScaleType.NoScale;
      spyOn(canvasManager, 'setIsoMode');
      canvasManager.setDrawingScale(newScale);
      expect(canvasManager.setIsoMode).toHaveBeenCalledWith(false);
    });

    it('should call setIsoMode with true in setDrawingScale', () => {
      const newScale = Config.getDefaultScale();
      newScale.scaleType = ScaleType.NoScale;
      newScale.id = ISO_METRIC_SCALE_ID;
      spyOn(canvasManager, 'setIsoMode');
      canvasManager.setDrawingScale(newScale);
      expect(canvasManager.setIsoMode).toHaveBeenCalledWith(true);
    });

    it('should only honor the first and last drawing load request when multiple requests are launched', fakeAsync(() => {
      const defaultScale = Config.getDefaultScale();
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

      spyOn(canvasManager, 'setDrawingId');
      spyOn(canvasManager, 'setDrawingName');
      spyOn(canvasManager, 'setDrawingScale');

      const requestUtils = TestBed.inject(RequestUtils);
      spyOn(requestUtils, 'honorMostRecent').and.callThrough();

      (canvasBackgroundManager.loadBackground as jasmine.Spy).and.callFake((bgSource) => {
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
          console.log(timeoutMs, bgSource.id);
          setTimeout(() => resolve(true), timeoutMs[bgSource.pngPath]);
        });
      });

      canvasManager.loadDrawing(drawing1);
      tick(10);
      canvasManager.loadDrawing(drawing2);
      tick(10);
      canvasManager.loadDrawing(drawing3);

      tick(600);

      expect(requestUtils.honorMostRecent).toHaveBeenCalledTimes(3);

      expect(canvasManager.setDrawingId).toHaveBeenCalledWith('testDrawing1');
      expect(canvasManager.setDrawingName).toHaveBeenCalledWith('Test Drawing 1');
      expect(canvasManager.setDrawingScale).toHaveBeenCalledWith(scale1);

      expect(canvasManager.setDrawingId).not.toHaveBeenCalledWith('testDrawing2');
      expect(canvasManager.setDrawingName).not.toHaveBeenCalledWith('Test Drawing 2');
      expect(canvasManager.setDrawingScale).not.toHaveBeenCalledWith(scale2);

      expect(canvasManager.setDrawingId).toHaveBeenCalledWith('testDrawing3');
      expect(canvasManager.setDrawingName).toHaveBeenCalledWith('Test Drawing 3');
      expect(canvasManager.setDrawingScale).toHaveBeenCalledWith(scale3);

      expect((canvasManager.setDrawingScale as jasmine.Spy).calls.mostRecent().args[0]).toBe(scale3);
    }));
  });

  describe('toggleAutoCountResults', () => {
    it('should invoke CallbackInvoker with toggleAutoCountResults', () => {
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
        canvasManager.setPolarMode(value);

        expect(activeCanvasService.setPolarMode).toHaveBeenCalledWith(value);
        expect(PolarUtils.polarMode).toEqual(value);
      });
    });
  });

  describe('setPolarMode', () => {
    it('should activate polar override', () => {
      PolarUtils.override = false;

      canvasManager.togglePolarModeOverride();
      expect(PolarUtils.override).toEqual(true);

      canvasManager.togglePolarModeOverride();
      expect(PolarUtils.override).toEqual(true);
    });
  });

  describe('setDrawingCompareMode', () => {
    [true, false].forEach((value) => {
      it(`should set the drawing compare mode state to ${value}`, () => {
        canvasManager.setDrawingCompareMode(value);

        expect(activeCanvasService.setDrawingCompareMode).toHaveBeenCalledWith(value);
      });
    });
  });

  describe('togglePointText', () => {
    it('should activate/inactivate pointText mode', () => {
      const objects = [{ id: 'someObjectId' }, { id: 'anotherObjectId' }];

      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.callFake(() => [...objects]);
      canvasManager.togglePointText(true);
      spyOn(canvasManager, 'bindObjectDecorations');

      canvasManager.bindObjectDecorations();

      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();

      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
      expect(activeCanvasService.setPointText).toHaveBeenCalledWith(true);
    });

    it('should not call bindObjectDecorations ', () => {
      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.callFake(() => undefined);
      canvasManager.togglePointText(true);
      spyOn(canvasManager, 'bindObjectDecorations');

      expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();

      expect(canvasManager.bindObjectDecorations).not.toHaveBeenCalled();
      expect(activeCanvasService.setPointText).toHaveBeenCalledWith(true);
    });
  });

  describe('toggleDebugTools', () => {
    it('should invoke CallbackInvoker with toggleDebugTools', () => {
      canvasManager.toggleDebugTools();
      expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.toggleDebugToolsCallback);
    });
  });

  describe('activateMergeMode', () => {
    it('should invoke CallbackInvoker with activateMergeModeCallback and call startMerge on the annotationMergeProcessor', () => {
      const contextInfo = { selectedObject: { id: 'test' } };
      canvasManager.activateMergeMode(contextInfo);

      expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.activateMergeModeCallback);
      expect(annotationMergeProcessor.startMerge).toHaveBeenCalledWith({ id: 'test' } as FabricObject);
    });
  });

  describe('cancelMerge', () => {
    it('should call endMerge on the annotationMergeProcessor', () => {
      canvasManager.cancelMerge();

      expect(annotationMergeProcessor.endMerge).toHaveBeenCalled();
    });
  });

  describe('cancelSplit', () => {
    it('should call deactivateSplitMode on the annotationSplitProcessor', () => {
      canvasManager.cancelSplit();

      expect(annotationSplitProcessor.deactivateSplitMode).toHaveBeenCalled();
    });
  });

  describe('setAddersAndElevationModeOnCanvas', () => {
    it(`should set ActiveCanvas adderElevationMode`, () => {
      ActiveCanvas.isInAdderMode = false;

      canvasManager.setAdderModeOnCanvas(true);
      expect(ActiveCanvas.isInAdderMode).toEqual(true);
    });
  });

  describe('toggleAddersAndElevationsMode', () => {
    it(`should invoke addersOrElevationsModeCallback`, () => {
      canvasManager.toggleAddersAndElevationsMode();
      expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.addersOrElevationsModeCallback);
    });
  });

  describe('setAdderValue()', () => {
    it('should set the canvas adder value to the passed in argument value', () => {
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
        set: jasmine.createSpy('set'),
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
      (Selector.getObjectGroup as jasmine.Spy).and.returnValue([
        {
          groupId: 'gid',
          text: 'text data',
          id: 'test',
          set: jasmine.createSpy('set'),
          dirty: false,
          type: 'stickyNote',
        },
      ] as any[]);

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
      spyOn(canvasManager, 'saveObjects');
      spyOn(canvasManager, 'bindObjectDecorations');
      groupObj1 = { groupId: GROUP_ID, id: 'go1', label: '', set: jasmine.createSpy('set'), dirty: false };
      spyResults.Selector.getObjectGroup = [groupObj1];
    });

    it('should save objects with updated label value', () => {
      const properties = { groupId: GROUP_ID, label: 'Workspace updated' };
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
      spyOn(canvasManager, 'saveObjects');
      spyOn(canvasManager, 'bindObjectDecorations');

      groupObj1 = { groupId: 'gid1', id: 'go1', detailScale: {}, set: jasmine.createSpy('set'), dirty: false };
      groupObj2 = {
        groupId: 'gid2',
        id: 'go2',
        detailScale: { id: '1', drawingUoM: { isMetric: true } },
        set: jasmine.createSpy('set'),
        dirty: false,
      };
      spyResults.Selector.getObjectGroup = [groupObj2];
    });

    [true, false].forEach((isMetric) =>
      it(`should save objects with updated detail scale when isMetric is set to ${isMetric}`, () => {
        const polygonWorkspace = AnnotationsHelper.generatePolygonWorkspace();
        const rectangleWorkspace = AnnotationsHelper.generateRectangleWorkspace();
        (workspaceUtil.getCollidingObjects as jasmine.Spy).and.returnValues([polygonWorkspace]);
        (workspaceUtil.updateAnnotationsScale as jasmine.Spy).and.returnValues([rectangleWorkspace]);
        const properties = { groupId: 'gid2', detailScale: { id: '1', drawingUoM: { isMetric } } };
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
      canvasManager.updateObjectDetailScale(properties);

      expect(groupObj1.set).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();
      expect(canvasManager.saveObjects).not.toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).not.toHaveBeenCalled();
    });

    it('should not set detail scale object to save if object is undefined', () => {
      spyResults.Selector.getObjectGroup = [undefined];
      const properties = { groupId: 'gid1' };
      canvasManager.updateObjectDetailScale(properties);

      expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();
      expect(canvasManager.saveObjects).not.toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).not.toHaveBeenCalled();
    });

    it('should not to have anything to save objects if colliding objects are empty', () => {
      (workspaceUtil.getCollidingObjects as jasmine.Spy).and.returnValues([]);
      const properties = { groupId: 'gid2', detailScale: { id: '1', drawingUoM: { isMetric: true } } };
      canvasManager.updateObjectDetailScale(properties);

      groupObj2.dirty = true;
      const expectedObjectsToSave = groupObj2;

      expect(groupObj2.set).toHaveBeenCalledWith({ detailScale: { id: '1', drawingUoM: { isMetric: true } } });
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(canvasManager.saveObjects).toHaveBeenCalledWith([expectedObjectsToSave], options);
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
    });

    it('should callback to calibrate scale with updated calibrated detail scale', () => {
      const invokeSpy = spyOn(CallbackInvoker, 'invokeCalibrateWorkspaceCallback');
      groupObj2 = {
        groupId: 'gid2',
        id: 'go2',
        detailScale: { id: SCALE_TO_BE_CALIBRATED_ID, drawingUoM: { isMetric: true } },
        set: jasmine.createSpy('set'),
        dirty: false,
      };
      spyResults.Selector.getObjectGroup = [groupObj2];

      const properties = {
        groupId: 'gid2',
        detailScale: { id: SCALE_TO_BE_CALIBRATED_ID, drawingUoM: { isMetric: true } },
      };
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
      (Selector.getObjectGroup as jasmine.Spy).and.returnValue([
        { groupId: 'gid', counted: false, id: 'test', type: 'circle' },
        { groupId: 'gid1', counted: false, id: 'test1', type: 'circle' },
        { groupId: 'gid2', counted: true, id: 'test2', type: 'circle' },
      ] as any[]);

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
      (Selector.getObjectGroup as jasmine.Spy).and.returnValue([
        { groupId: 'gid', counted: false, id: 'test', type: 'line' },
        { groupId: 'gid1', counted: false, id: 'test1', type: 'line' },
        { groupId: 'gid2', counted: true, id: 'test2', type: 'line' },
      ] as any[]);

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
      (Selector.getObjectGroup as jasmine.Spy).and.returnValue([
        { groupId: 'gid', counted: false, id: 'test', type: 'circle' },
        { groupId: 'gid2', counted: true, id: 'test2', type: 'circle' },
      ] as any[]);

      canvasManager.updateObjectCountById(properties);

      expect(Selector.getObjectGroup).not.toHaveBeenCalled();
    });
  });

  describe('bindObjectDecorations', () => {
    beforeEach(() => {
      spyOn(Decoration, 'drawText').and.callFake((text: string, options) =>
        Object.assign({ specialType: 'textDecoration', text: text, set: jasmine.createSpy('decoration.set') }, options)
      );

      spyOn(Decoration, 'drawAdderText').and.callFake((text: string, options) =>
        Object.assign({ specialType: 'textDecoration', text: text, set: jasmine.createSpy('decoration.set') }, options)
      );

      spyOn(Decoration, 'drawLink').and.callFake((options) =>
        Object.assign({ specialType: 'textDecoration', set: jasmine.createSpy('decoration.set') }, options)
      );

      spyOn(Decoration, 'drawElevationText').and.callFake((value: number, uom: string, options) =>
        Object.assign(
          {
            specialType: 'textDecoration',
            text: value > 0 ? '+' : '' + value + uom,
            set: jasmine.createSpy('decoration.set'),
          },
          options
        )
      );

      spyOn(Decoration, 'drawCrossPoint').and.callFake((x: number, y: number, radius: number, style: any) => {
        const options = {
          fill: 'rgba(15, 15, 15, 0.77)',
          stroke: 'rgba(15, 15, 15, 0.77)',
          strokeDashArray: style,
          strokeWidth: 2,
          originX: 'center',
          originY: 'center',
          selectable: false,
          locked: true,
          isBehind: false,
          specialType: 'crossPoint',
          position: 'center',
        } as any;

        const line1 = new fabric.Line([1, 3, 5, 7], options) as FabricDecoration<fabric.Line>;
        const line2 = new fabric.Line([2, 4, 6, 8], options) as FabricDecoration<fabric.Line>;
        return { line1, line2 };
      });
    });

    it('should not call drawText as pointText is null', () => {
      const annotationObject = <any>{
        objects: {
          type: 'circle',
          id: 6,
          pointText: null,
          showDecorations: jasmine.createSpy('fabric.Object.showDecorations'),
          updateDecorations: jasmine.createSpy('fabric.Object.updateDecorations'),
        },
      };

      canvasManager.bindObjectDecorations(annotationObject);

      expect(decoration.attach).not.toHaveBeenCalled();
      expect(Decoration.drawText).not.toHaveBeenCalled();
    });

    it('should draw pointText with default fill and background on top-right when no adder exists', () => {
      const annotationObject = <any>{
        objects: {
          type: 'circle',
          id: 6,
          pointText: 'sample text',
          showDecorations: jasmine.createSpy('fabric.Object.showDecorations'),
          updateDecorations: jasmine.createSpy('fabric.Object.updateDecorations'),
        },
      };

      canvasManager.bindObjectDecorations(annotationObject);

      expect(decoration.attach).toHaveBeenCalled();
      expect(Decoration.drawText).toHaveBeenCalledWith('sample text', <any>{
        position: 'top-right',
        backgroundColor: '#ffffff',
        fill: '#000000',
      });
    });

    it('should draw pointText with provided fill and background colors', () => {
      const annotationObject = <any>{
        objects: {
          type: 'circle',
          id: 6,
          pointText: 'sample text',
          pointTextBackground: '#fff000',
          pointTextColor: '#000fff',
          showDecorations: jasmine.createSpy('fabric.Object.showDecorations'),
          updateDecorations: jasmine.createSpy('fabric.Object.updateDecorations'),
        },
      };

      canvasManager.bindObjectDecorations(annotationObject);

      expect(decoration.attach).toHaveBeenCalled();
      expect(Decoration.drawText).toHaveBeenCalledWith('sample text', <any>{
        position: 'top-right',
        backgroundColor: '#fff000',
        fill: '#000fff',
      });
    });

    it('should draw pointText on bottom-right when adder exists', () => {
      const annotationObject = <any>{
        objects: {
          type: 'circle',
          id: 6,
          pointText: 'sample text',
          adder: 5,
          showDecorations: jasmine.createSpy('fabric.Object.showDecorations'),
          updateDecorations: jasmine.createSpy('fabric.Object.updateDecorations'),
        },
      };

      canvasManager.bindObjectDecorations(annotationObject);

      expect(decoration.attach).toHaveBeenCalled();
      expect(Decoration.drawText).toHaveBeenCalledWith('sample text', <any>{
        position: 'bottom-right',
        backgroundColor: '#ffffff',
        fill: '#000000',
      });
    });

    describe('bindDecoration', () => {
      it('should call drawAdderText decoration when adder exists', () => {
        const annotationObject = <any>{
          objects: {
            type: 'circle',
            id: 6,
            adder: 5,
            showDecorations: jasmine.createSpy('fabric.Object.showDecorations'),
            updateDecorations: jasmine.createSpy('fabric.Object.updateDecorations'),
          },
        };

        canvasManager.bindObjectDecorations(annotationObject);

        expect(Decoration.drawAdderText).toHaveBeenCalled();
        expect(decoration.attach).toHaveBeenCalled();
        expect(annotationObject.objects.showDecorations).toHaveBeenCalledWith(true);
        expect(annotationObject.objects.updateDecorations).toHaveBeenCalledWith(false);
      });

      it('should not call drawAdderText decoration when no there is no adder exists', () => {
        const annotationObject = <any>{
          objects: {
            type: 'circle',
            id: 6,
            adder: 0,
            showDecorations: jasmine.createSpy('fabric.Object.showDecorations'),
            updateDecorations: jasmine.createSpy('fabric.Object.updateDecorations'),
          },
        };

        canvasManager.bindObjectDecorations(annotationObject);

        expect(Decoration.drawAdderText).not.toHaveBeenCalled();
        expect(decoration.attach).not.toHaveBeenCalled();
        expect(annotationObject.objects.showDecorations).not.toHaveBeenCalled();
        expect(annotationObject.objects.updateDecorations).not.toHaveBeenCalled();
      });

      it('should call drawText decoration when point text exists and to "bottom-right" when adder value is changed', () => {
        const annotationObject = <any>{
          objects: {
            type: 'circle',
            id: 6,
            pointText: 'sample text',
            adder: 5,
            showDecorations: jasmine.createSpy('fabric.Object.showDecorations'),
            updateDecorations: jasmine.createSpy('fabric.Object.updateDecorations'),
          },
        };

        canvasManager.init({ ...initOptions, showPointText: true });
        canvasManager.bindObjectDecorations(annotationObject);

        expect(Decoration.drawText).toHaveBeenCalledWith('sample text', <Partial<FabricDecoration<fabric.Text>>>{
          position: 'bottom-right',
          backgroundColor: '#ffffff',
          fill: '#000000',
        });
        expect(decoration.attach).toHaveBeenCalled();
        expect(annotationObject.objects.showDecorations).toHaveBeenCalledWith(true);
        expect(annotationObject.objects.updateDecorations).toHaveBeenCalledWith(false);
      });

      it('should not call drawText decoration when point text not exists', () => {
        const annotationObject = <any>{
          objects: {
            type: 'circle',
            id: 6,
            pointText: null,
            adder: 0,
            showDecorations: jasmine.createSpy('fabric.Object.showDecorations'),
            updateDecorations: jasmine.createSpy('fabric.Object.updateDecorations'),
          },
        };

        canvasManager.init({ ...initOptions, showPointText: true });
        canvasManager.bindObjectDecorations(annotationObject);

        expect(Decoration.drawText).not.toHaveBeenCalled();
        expect(decoration.attach).not.toHaveBeenCalled();
        expect(annotationObject.objects.showDecorations).not.toHaveBeenCalled();
        expect(annotationObject.objects.updateDecorations).not.toHaveBeenCalled();
      });

      it('should call drawLink decoration when linkRevisionId is not "PENDING"', () => {
        const annotationObject = <any>{
          objects: {
            type: 'circle',
            id: 6,
            multiDrawingLink: {
              linkRevisionId: 'id',
            },
            showDecorations: jasmine.createSpy('fabric.Object.showDecorations'),
            updateDecorations: jasmine.createSpy('fabric.Object.updateDecorations'),
          },
        };

        canvasManager.bindObjectDecorations(annotationObject);

        expect(Decoration.drawLink).toHaveBeenCalled();
        expect(decoration.attach).toHaveBeenCalled();
        expect(annotationObject.objects.showDecorations).toHaveBeenCalledWith(true);
        expect(annotationObject.objects.updateDecorations).toHaveBeenCalledWith(false);
      });

      it('should not call drawLink decoration when linkRevisionId is "PENDING"', () => {
        const annotationObject = <any>{
          objects: {
            type: 'circle',
            id: 6,
            multiDrawingLink: {
              linkRevisionId: 'PENDING',
            },
            showDecorations: jasmine.createSpy('fabric.Object.showDecorations'),
            updateDecorations: jasmine.createSpy('fabric.Object.updateDecorations'),
          },
        };

        canvasManager.bindObjectDecorations(annotationObject);

        expect(Decoration.drawLink).not.toHaveBeenCalled();
        expect(decoration.attach).not.toHaveBeenCalled();
        expect(annotationObject.objects.showDecorations).not.toHaveBeenCalled();
        expect(annotationObject.objects.updateDecorations).not.toHaveBeenCalled();
      });

      it('should call drawLengthText decoration when type is "line" and belongs to dimensionLine groupType', () => {
        const annotationObject = <any>{
          objects: {
            type: 'line',
            id: 6,
            groupType: 'dimensionLine',
            sendToBack: () => {},
            showDecorations: jasmine.createSpy('fabric.Object.showDecorations'),
            updateDecorations: jasmine.createSpy('fabric.Object.updateDecorations'),
          },
        };

        canvasManager.bindObjectDecorations(annotationObject);

        expect(decoration.drawLengthText).toHaveBeenCalled();
        expect(decoration.attach).toHaveBeenCalled();
        expect(annotationObject.objects.showDecorations).toHaveBeenCalledWith(true);
        expect(annotationObject.objects.updateDecorations).toHaveBeenCalledWith(false);
      });

      it('should not call drawLengthText decoration when type is not "line" and not belongs to dimensionLine groupType', () => {
        const annotationObject = <any>{
          objects: {
            type: 'circle',
            id: 6,
            sendToBack: () => {},
            showDecorations: jasmine.createSpy('fabric.Object.showDecorations'),
            updateDecorations: jasmine.createSpy('fabric.Object.updateDecorations'),
          },
        };

        canvasManager.bindObjectDecorations(annotationObject);

        expect(decoration.drawLengthText).not.toHaveBeenCalled();
        expect(decoration.attach).not.toHaveBeenCalled();
        expect(annotationObject.objects.showDecorations).not.toHaveBeenCalled();
        expect(annotationObject.objects.updateDecorations).not.toHaveBeenCalled();
      });
    });

    describe('bindElevationIndicator', () => {
      it('should decorate and bind elevation indicator when elevation exists', () => {
        const annotationObject = <any>[
          {
            type: 'circle',
            id: 6,
            showDecorations: jasmine.createSpy('fabric.Object.showDecorations'),
            updateDecorations: jasmine.createSpy('fabric.Object.updateDecorations'),
            elevation: 50,
            ordinal: 3,
            decorations: true,
          },
        ];

        canvasManager.bindObjectDecorations(annotationObject);

        expect(Decoration.drawCrossPoint).toHaveBeenCalled();
        expect(Decoration.drawElevationText).toHaveBeenCalled();
        expect(decoration.attach).toHaveBeenCalled();
        expect(annotationObject[0].showDecorations).toHaveBeenCalledWith(true, false);
        expect(annotationObject[0].updateDecorations).toHaveBeenCalledWith(false);
      });

      it('should not decorate and bind elevation indicator when elevation not exists', () => {
        const annotationObject = <any>[
          {
            type: 'circle',
            id: 6,
            showDecorations: jasmine.createSpy('fabric.Object.showDecorations'),
            updateDecorations: jasmine.createSpy('fabric.Object.updateDecorations'),
            elevation: 0,
            ordinal: 3,
            decorations: true,
          },
        ];

        canvasManager.bindObjectDecorations(annotationObject);

        expect(Decoration.drawCrossPoint).not.toHaveBeenCalled();
        expect(Decoration.drawElevationText).not.toHaveBeenCalled();
        expect(decoration.attach).not.toHaveBeenCalled();
        expect(annotationObject[0].showDecorations).not.toHaveBeenCalledWith(true, false);
        expect(annotationObject[0].updateDecorations).not.toHaveBeenCalledWith(false);
      });

      it('should not drawCrossPoint when ordinal is 1', () => {
        const annotationObject = <any>[
          {
            type: 'circle',
            id: 6,
            showDecorations: jasmine.createSpy('fabric.Object.showDecorations'),
            updateDecorations: jasmine.createSpy('fabric.Object.updateDecorations'),
            elevation: 50,
            ordinal: 1,
            decorations: true,
          },
        ];

        canvasManager.bindObjectDecorations(annotationObject);

        expect(Decoration.drawCrossPoint).not.toHaveBeenCalled();
      });

      it('should not show or update decorations when decoration is false', () => {
        const annotationObject = <any>[
          {
            type: 'circle',
            id: 6,
            showDecorations: jasmine.createSpy('fabric.Object.showDecorations'),
            updateDecorations: jasmine.createSpy('fabric.Object.updateDecorations'),
            elevation: 50,
            ordinal: 3,
            decorations: false,
          },
        ];

        canvasManager.bindObjectDecorations(annotationObject);

        expect(annotationObject[0].showDecorations).not.toHaveBeenCalledWith(true, false);
        expect(annotationObject[0].updateDecorations).not.toHaveBeenCalledWith(false);
      });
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
      spyOn(canvasManager, 'saveObjects');
      spyOn(canvasManager, 'bindObjectDecorations');
      (Selector.getObjectGroup as jasmine.Spy).and.returnValue([groupObj1]);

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
              jasmine.objectContaining({
                groupId: 'gid',
                layerId: jasmine.objectContaining({ layerId: 'layerid2' }),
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
      spyOn(canvasManager, 'saveObjects');
      spyOn(canvasManager, 'bindObjectDecorations');
      (Selector.getObjectGroup as jasmine.Spy).and.returnValues([groupObj1], [groupObj2]);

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
              jasmine.objectContaining({
                groupId: 'gid1',
                layerId: jasmine.objectContaining({ layerId: 'layerid2' }),
                dirty: true,
              }),
            ],
            crudOperation: CrudOperation.save,
          },
          {
            group: [
              jasmine.objectContaining({
                groupId: 'gid2',
                layerId: jasmine.objectContaining({ layerId: 'layerid2' }),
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
      spyOn(canvasManager, 'saveObjects');
      spyOn(canvasManager, 'bindObjectDecorations');

      groupObj1 = { groupId: GROUP_ID, layerId: 'layer-id1', set: jasmine.createSpy('set'), dirty: false };
      spyResults.Selector.getObjectGroup = [groupObj1];
    });

    it('should save objects with selected layerId ', () => {
      const properties = { groupId: GROUP_ID, layerId: 'layer-id1', linkedView: null };
      canvasManager.updateObjectLayer(properties);

      groupObj1.layerId = properties.layerId;
      groupObj1.dirty = true;
      const expectedObjectsToSave = groupObj1;

      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
    });

    it('should not allow to save objects if group id is undefined', () => {
      const properties = { groupId: undefined, layerId: 'layer-id1', linkedView: null };
      canvasManager.updateObjectLayer(properties);

      expect(groupObj1.set).not.toHaveBeenCalledWith({ layerId: 'layer-id' });
      expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();
      expect(canvasManager.saveObjects).not.toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).not.toHaveBeenCalled();
    });

    it('should not set object to save if object is undefined', () => {
      spyResults.Selector.getObjectGroup = [undefined];
      const properties = { groupId: GROUP_ID, layerId: null, linkedView: null };
      canvasManager.updateObjectLayer(properties);

      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
    });

    it('should call updateLinkedViewLayer if the linkedview.linkedViewPartnerGroupId property is not null', () => {
      spyOn(canvasManager, 'updateLinkedViewLayer');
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
        set: jasmine.createSpy('set'),
        dirty: true,
        type: 'circle',
        opacity: 0,
      };
      spyResults.Selector.getObjectGroup = [groupObj1];

      const properties = { groupId: 'gid1', text: 'text', opacity: 0.5 };
      canvasManager.updateAnnotationProperties(properties);

      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(Selector.getObjectGroup).toHaveBeenCalled();
      expect(utilities.setObjectSpecialStyle).toHaveBeenCalled();

      const objectsToSave = (dataSerializer.saveObjects as jasmine.Spy).calls.mostRecent().args[0];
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
      spyOn(ObjectUtils, 'generateGuid').and.returnValue('searchId');
      coords = { x: 10, y: 20 };
      spyOn(Calculate, 'getCanvasCoordsFromPatternCoords').and.returnValue(coords);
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
        (objectFactory.buildCircle as jasmine.Spy).and.returnValue(fabricCircle);

        spyOn(canvasStyleMapper, 'mapToCanvasProperties').and.returnValue({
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
      afterEach(() => {
        ActiveTool.properties.pointText = null;
      });

      it('should draw search results for the given matches', () => {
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
        (objectFactory.buildCircleForReview as jasmine.Spy).and.returnValue(fabricCircle);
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
        canvasManager.drawReviewResults(resultsToDraw);
        resultsToDraw.matches.forEach((result) => {
          expect(Calculate.getCanvasCoordsFromPatternCoords as jasmine.Spy).toHaveBeenCalledWith(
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

        canvasManager.drawReviewResults(resultsToDraw);
        resultsToDraw.matches.forEach((result) => {
          expect(Calculate.getCanvasCoordsFromPatternCoords as jasmine.Spy).toHaveBeenCalledWith(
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

        const spy = spyOn<any>(canvasManager, 'changeReviewAnnotationZOrder');
        canvasManager.drawReviewResults(resultsToDraw);

        expect(spy).toHaveBeenCalledWith(reviewAnnotations);
      });

      it('should call render all in active canvas', () => {
        canvasManager.drawReviewResults(resultsToDraw);
        expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      });
    });
  });

  describe('showAnnotations', () => {
    it('should show annotations on canvas', () => {
      canvasManager.showAnnotations();

      expect(Utilities.showAnnotations).toHaveBeenCalled();
    });
  });

  describe('removeReviewAnnotations', () => {
    it('should set review on drawing on false', () => {
      canvasManager.removeReviewAnnotations();
    });

    it('should destroy objects with drawReviewResult as groupType', () => {
      const objects = [
        { id: 'expectedToBeDeletedObjectId', groupType: MiscFabricGroupType.reviewCircle },
        { id: 'objectId', groupType: AnnotationGroupType.lengthTakeoff },
        { id: 'anotherObjectId' },
      ];
      const spy = (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue([...objects]);
      spyOn(ObjectUtils, 'destroy');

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
      canvasManager.updateAnnotationReviewStyle(annotation);
      expect(utilities.setObjectSpecialStyle).toHaveBeenCalledWith(annotation);
    });

    it('should requestRenderAll', () => {
      const annotation: any = {};
      canvasManager.updateAnnotationReviewStyle(annotation);
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
    });
  });

  describe('updateObjectAdderElevationValue', () => {
    let groupObj1: { groupId: string; id: string; adder: {}; elevation: {}; dirty: boolean };
    const options = { isNew: false, unCount: false, notify: true, context: null };

    beforeEach(() => {
      spyOn(canvasManager, 'saveObjects');
      spyOn(canvasManager, 'bindObjectDecorations');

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
      canvasManager.updateObjectAdderElevationValue(properties);

      const expectedObjectsToSave = groupObj1;

      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(canvasManager.saveObjects).toHaveBeenCalledWith([expectedObjectsToSave], options);
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
    });

    it('should not allow to save objects if group id and selected annotation id are undefined', () => {
      const properties = { groupId: undefined, selectedAnnotationIds: [] };
      canvasManager.updateObjectAdderElevationValue(properties);

      expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();
      expect(canvasManager.saveObjects).not.toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).not.toHaveBeenCalled();
    });

    it('should not update adder/elevation object to save if object is undefined', () => {
      spyResults.Selector.getObjectGroup = [undefined];
      const properties = { groupId: 'gid1', selectedAnnotationIds: ['go1'] };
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
      (annotationObjectInfo.getAbsoluteCoords as jasmine.Spy).and.returnValue(coords);

      const calculatedCoords = {
        x: 500,
        y: 600,
      };

      spyOn(Calculate, 'getPatternCoordsFromCanvasCoords').and.returnValue(calculatedCoords);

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
      (annotationObjectInfo.getAbsoluteCoords as jasmine.Spy).and.returnValue(coords);

      const calculatedCoords = {
        x: 500,
        y: 600,
      };

      spyOn(Calculate, 'getPatternCoordsFromCanvasCoords').and.returnValue(calculatedCoords);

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
    it('should use provided drawings and transform values to fetch, configure, and add images to canvas, then notify when done', fakeAsync(() => {
      const transformMatrix = { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };
      const originalMatrix = { a: 2, b: 3, c: 4, d: 5, tx: 6, ty: 7 };
      const drawingsConfig = <any>{
        originalDrawing: { imagePath: 'blah://location/of/image1.svg' },
        revisedDrawing: { imagePath: 'blah://location/of/image2.svg' },
        drawingCompareMode: DrawingCompareMode.manual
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

      const textureSpy = spyOn(canvasManager, 'setTextureSize');
      const resetSpy = spyOn(canvasManager, 'resetDrawingCompare');

      const applyColorSpy = drawingCompareProcessor.applyColorToImage as jasmine.Spy;
      const addImgSpy = drawingCompareProcessor.addImageToCanvas as jasmine.Spy;
      const applyTransformSpy = ActiveCanvas.applyTransform as jasmine.Spy;

      const configureSpy = drawingCompareProcessor.configureImages as jasmine.Spy;
      configureSpy.and.returnValue([originalImageConfig, revisedImageConfig]);

      const loadImageSpy = drawingCompareProcessor.loadImage as jasmine.Spy;
      loadImageSpy.and.returnValues(Promise.resolve(<any>originalImg), Promise.resolve(<any>revisedImg));

      canvasManager.loadDrawingsForCompare(drawingsConfig, transformMatrix);
      flush();

      expect(ActiveCanvas.fitImageToViewport).toHaveBeenCalledWith(originalImg);
      expect(textureSpy).toHaveBeenCalledWith(4600);
      expect(configureSpy).toHaveBeenCalledWith(drawingsConfig, transformMatrix);
      expect(resetSpy).toHaveBeenCalled();
      expect(applyTransformSpy.calls.all()[0].args).toEqual([<any>originalImg, originalMatrix]);
      expect(applyTransformSpy.calls.all()[1].args).toEqual([<any>revisedImg, transformMatrix, false, true]);

      expect(loadImageSpy.calls.all()[0].args[0].url).toEqual('blah://location/of/image1.svg');
      expect(loadImageSpy.calls.all()[0].args[0].options.name).toEqual('original');
      expect(loadImageSpy.calls.all()[0].args[0].options.opacity).toEqual(1);
      expect(loadImageSpy.calls.all()[1].args[0].url).toEqual('blah://location/of/image2.svg');
      expect(loadImageSpy.calls.all()[1].args[0].transformMatrix).toEqual(transformMatrix);
      expect(loadImageSpy.calls.all()[1].args[0].options.name).toEqual('revised');
      expect(loadImageSpy.calls.all()[1].args[0].options.opacity).toEqual(1);

      expect(applyColorSpy.calls.all()[0].args).toEqual([<any>originalImg, '#A10000']);
      expect(applyColorSpy.calls.all()[1].args).toEqual([<any>revisedImg, '#012394']);

      expect(addImgSpy.calls.all()[0].args).toEqual([<any>originalImg]);
      expect(addImgSpy.calls.all()[1].args).toEqual([<any>revisedImg]);

      expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.resetViewportCallback);
      expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.drawingsLoadedForCompareCallBack);
    }));

    it('should call applyTransform with the drawingCompareMode to determine if in manual align mode', fakeAsync(() => {
      const transformMatrix = { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };
      const originalMatrix = { a: 2, b: 3, c: 4, d: 5, tx: 6, ty: 7 };
      const drawingsConfig = <any>{
        originalDrawing: { imagePath: 'blah://location/of/image1.svg' },
        revisedDrawing: { imagePath: 'blah://location/of/image2.svg' },
        drawingCompareMode: DrawingCompareMode.auto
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

      const textureSpy = spyOn(canvasManager, 'setTextureSize');
      const resetSpy = spyOn(canvasManager, 'resetDrawingCompare');

      const applyColorSpy = drawingCompareProcessor.applyColorToImage as jasmine.Spy;
      const addImgSpy = drawingCompareProcessor.addImageToCanvas as jasmine.Spy;
      const applyTransformSpy = ActiveCanvas.applyTransform as jasmine.Spy;

      const configureSpy = drawingCompareProcessor.configureImages as jasmine.Spy;
      configureSpy.and.returnValue([originalImageConfig, revisedImageConfig]);

      const loadImageSpy = drawingCompareProcessor.loadImage as jasmine.Spy;
      loadImageSpy.and.returnValues(Promise.resolve(<any>originalImg), Promise.resolve(<any>revisedImg));

      canvasManager.loadDrawingsForCompare(drawingsConfig, transformMatrix);
      flush();

      expect(ActiveCanvas.fitImageToViewport).toHaveBeenCalledWith(originalImg);
      expect(textureSpy).toHaveBeenCalledWith(4600);
      expect(configureSpy).toHaveBeenCalledWith(drawingsConfig, transformMatrix);
      expect(resetSpy).toHaveBeenCalled();
      expect(applyTransformSpy.calls.all()[0].args).toEqual([<any>originalImg, originalMatrix]);
      expect(applyTransformSpy.calls.all()[1].args).toEqual([<any>revisedImg, transformMatrix, false, false]);

      expect(loadImageSpy.calls.all()[0].args[0].url).toEqual('blah://location/of/image1.svg');
      expect(loadImageSpy.calls.all()[0].args[0].options.name).toEqual('original');
      expect(loadImageSpy.calls.all()[0].args[0].options.opacity).toEqual(1);
      expect(loadImageSpy.calls.all()[1].args[0].url).toEqual('blah://location/of/image2.svg');
      expect(loadImageSpy.calls.all()[1].args[0].transformMatrix).toEqual(transformMatrix);
      expect(loadImageSpy.calls.all()[1].args[0].options.name).toEqual('revised');
      expect(loadImageSpy.calls.all()[1].args[0].options.opacity).toEqual(1);

      expect(applyColorSpy.calls.all()[0].args).toEqual([<any>originalImg, '#A10000']);
      expect(applyColorSpy.calls.all()[1].args).toEqual([<any>revisedImg, '#012394']);

      expect(addImgSpy.calls.all()[0].args).toEqual([<any>originalImg]);
      expect(addImgSpy.calls.all()[1].args).toEqual([<any>revisedImg]);

      expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.resetViewportCallback);
      expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.drawingsLoadedForCompareCallBack);
    }));

    it(`should adjust the images position if revised image transformation is only an x and y change,
      set the canvas size to the sum of the width of original image width and revised image width if the width is greater than the height
      set the viewport to the image with the largest width
      `, fakeAsync(() => {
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

      const textureSpy = spyOn(canvasManager, 'setTextureSize');
      const resetSpy = spyOn(canvasManager, 'resetDrawingCompare');

      const applyColorSpy = drawingCompareProcessor.applyColorToImage as jasmine.Spy;
      const addImgSpy = drawingCompareProcessor.addImageToCanvas as jasmine.Spy;

      const configureSpy = drawingCompareProcessor.configureImages as jasmine.Spy;
      configureSpy.and.returnValue([originalImageConfig, revisedImageConfig]);

      const loadImageSpy = drawingCompareProcessor.loadImage as jasmine.Spy;
      loadImageSpy.and.returnValues(Promise.resolve(<any>originalImg), Promise.resolve(<any>revisedImg));

      canvasManager.loadDrawingsForCompare(drawingsConfig, transformMatrix);
      flush();

      expect(ActiveCanvas.fitImageToViewport).toHaveBeenCalledWith(revisedImg);
      expect(textureSpy).toHaveBeenCalledWith(5200);
      expect(configureSpy).toHaveBeenCalledWith(drawingsConfig, transformMatrix);
      expect(resetSpy).toHaveBeenCalled();

      expect(loadImageSpy.calls.all()[0].args[0].url).toEqual('blah://location/of/image1.svg');
      expect(loadImageSpy.calls.all()[0].args[0].options.name).toEqual('original');
      expect(loadImageSpy.calls.all()[0].args[0].options.opacity).toEqual(1);
      expect(loadImageSpy.calls.all()[1].args[0].url).toEqual('blah://location/of/image2.svg');
      expect(loadImageSpy.calls.all()[1].args[0].transformMatrix).toEqual(transformMatrix);
      expect(loadImageSpy.calls.all()[1].args[0].options.name).toEqual('revised');
      expect(loadImageSpy.calls.all()[1].args[0].options.opacity).toEqual(1);

      expect(applyColorSpy.calls.all()[0].args).toEqual([<any>originalImg, '#A10000']);
      expect(applyColorSpy.calls.all()[1].args).toEqual([<any>revisedImg, '#012394']);

      expect(addImgSpy.calls.all()[0].args).toEqual([<any>originalImg]);
      expect(addImgSpy.calls.all()[1].args).toEqual([<any>revisedImg]);

      expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.resetViewportCallback);
      expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.drawingsLoadedForCompareCallBack);
    }));

    it(`should set the canvas size to the sum of the height of original image and revised image height if the height is greater than the width
      set the viewport to the image with the largest width`, fakeAsync(() => {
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

      const textureSpy = spyOn(canvasManager, 'setTextureSize');

      const configureSpy = drawingCompareProcessor.configureImages as jasmine.Spy;
      configureSpy.and.returnValue([originalImageConfig, revisedImageConfig]);

      const loadImageSpy = drawingCompareProcessor.loadImage as jasmine.Spy;
      loadImageSpy.and.returnValues(Promise.resolve(<any>originalImg), Promise.resolve(<any>revisedImg));

      canvasManager.loadDrawingsForCompare(drawingsConfig, transformMatrix);
      flush();

      expect(textureSpy).toHaveBeenCalledWith(5500);
    }));

    it('should adjust the revised image matrix, to allow for the realignment of the original drawing, if the original drawing has a matrix with translations', fakeAsync(() => {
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

      const applyTransformSpy = ActiveCanvas.applyTransform as jasmine.Spy;

      const configureSpy = drawingCompareProcessor.configureImages as jasmine.Spy;
      configureSpy.and.returnValue([originalImageConfig, revisedImageConfig]);

      const loadImageSpy = drawingCompareProcessor.loadImage as jasmine.Spy;
      loadImageSpy.and.returnValues(Promise.resolve(<any>originalImg), Promise.resolve(<any>revisedImg));

      canvasManager.loadDrawingsForCompare(drawingsConfig, transformMatrix);
      flush();

      expect(applyTransformSpy.calls.all()[1].args[1]).toEqual({ a: 7, b: 8, c: 9, d: 10, tx: 16, ty: 18 });
    }));

    it('should adjust the image position for original image if revised image transformation is only an x and y change and original image has a matrix', fakeAsync(() => {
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

      const textureSpy = spyOn(canvasManager, 'setTextureSize');
      const resetSpy = spyOn(canvasManager, 'resetDrawingCompare');

      const applyColorSpy = drawingCompareProcessor.applyColorToImage as jasmine.Spy;
      const addImgSpy = drawingCompareProcessor.addImageToCanvas as jasmine.Spy;

      const configureSpy = drawingCompareProcessor.configureImages as jasmine.Spy;
      configureSpy.and.returnValue([originalImageConfig, revisedImageConfig]);

      const loadImageSpy = drawingCompareProcessor.loadImage as jasmine.Spy;
      loadImageSpy.and.returnValues(Promise.resolve(<any>originalImg), Promise.resolve(<any>revisedImg));

      canvasManager.loadDrawingsForCompare(drawingsConfig, transformMatrix);
      flush();

      expect(textureSpy).toHaveBeenCalledWith(4600);
      expect(ActiveCanvas.fitImageToViewport).toHaveBeenCalledWith(originalImg);
      expect(textureSpy).toHaveBeenCalledWith(4600);
      expect(configureSpy).toHaveBeenCalledWith(drawingsConfig, transformMatrix);
      expect(resetSpy).toHaveBeenCalled();

      expect(loadImageSpy.calls.all()[0].args[0].url).toEqual('blah://location/of/image1.svg');
      expect(loadImageSpy.calls.all()[0].args[0].options.name).toEqual('original');
      expect(loadImageSpy.calls.all()[0].args[0].options.opacity).toEqual(1);
      expect(loadImageSpy.calls.all()[1].args[0].url).toEqual('blah://location/of/image2.svg');
      expect(loadImageSpy.calls.all()[1].args[0].transformMatrix).toEqual(transformMatrix);
      expect(loadImageSpy.calls.all()[1].args[0].options.name).toEqual('revised');
      expect(loadImageSpy.calls.all()[1].args[0].options.opacity).toEqual(1);

      expect(applyColorSpy.calls.all()[0].args).toEqual([<any>originalImg, '#A10000']);
      expect(applyColorSpy.calls.all()[1].args).toEqual([<any>revisedImg, '#012394']);

      expect(addImgSpy.calls.all()[0].args).toEqual([<any>originalImg]);
      expect(addImgSpy.calls.all()[1].args).toEqual([<any>revisedImg]);

      expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.resetViewportCallback);
      expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.drawingsLoadedForCompareCallBack);
    }));

    it('should call the dialog service if the originalImage is undefined and invoke cancelDrawingCompareCallBack upon confirmation of notification', fakeAsync(() => {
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

      spyOn(canvasManager, 'resetDrawingCompare');
      const dialogService = TestBed.inject(MepDialogService);
      const confirmSpy = spyOn(dialogService, 'customDialog').and.returnValue({ afterClosed$: of(true) });

      const configureSpy = drawingCompareProcessor.configureImages as jasmine.Spy;
      configureSpy.and.returnValue([originalImageConfig, revisedImageConfig]);
      const loadImageSpy = drawingCompareProcessor.loadImage as jasmine.Spy;
      loadImageSpy.and.returnValues(Promise.resolve(<any>revisedImg), Promise.reject());

      canvasManager.loadDrawingsForCompare(drawingsConfig, transformMatrix);
      flush();

      expect(confirmSpy).toHaveBeenCalledTimes(1);
      expect(ActiveCanvas.fitImageToViewport).not.toHaveBeenCalled();
      expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.cancelDrawingCompareCallBack);
    }));

    it('should call the dialog service if the revisedImage is undefined and invoke cancelDrawingCompareCallBack upon confirmation of notification', fakeAsync(() => {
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
      spyOn(canvasManager, 'resetDrawingCompare');
      const dialogService = TestBed.inject(MepDialogService);
      const confirmSpy = spyOn(dialogService, 'customDialog').and.returnValue({ afterClosed$: of(true) });

      const configureSpy = drawingCompareProcessor.configureImages as jasmine.Spy;
      configureSpy.and.returnValue([originalImageConfig, revisedImageConfig]);
      const loadImageSpy = drawingCompareProcessor.loadImage as jasmine.Spy;
      loadImageSpy.and.returnValues(Promise.reject(), Promise.resolve(<any>revisedImg));

      canvasManager.loadDrawingsForCompare(drawingsConfig, transformMatrix);
      flush();

      expect(confirmSpy).toHaveBeenCalledTimes(1);
      expect(ActiveCanvas.fitImageToViewport).not.toHaveBeenCalled();
      expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.cancelDrawingCompareCallBack);
    }));

    it('should do nothing upon negative confirmation of notification with image undefined (this should never happen)', fakeAsync(() => {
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

      spyOn(canvasManager, 'resetDrawingCompare');
      const dialogService = TestBed.inject(MepDialogService);
      const confirmSpy = spyOn(dialogService, 'customDialog').and.returnValue({ afterClosed$: of(false) });

      const configureSpy = drawingCompareProcessor.configureImages as jasmine.Spy;
      configureSpy.and.returnValue([originalImageConfig, revisedImageConfig]);
      const loadImageSpy = drawingCompareProcessor.loadImage as jasmine.Spy;
      loadImageSpy.and.returnValues(Promise.reject(), Promise.reject());

      canvasManager.loadDrawingsForCompare(drawingsConfig, transformMatrix);
      flush();

      expect(confirmSpy).toHaveBeenCalledTimes(1);
      expect(ActiveCanvas.fitImageToViewport).not.toHaveBeenCalled();
      expect(CallbackInvoker.invokeNotify).not.toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.cancelDrawingCompareCallBack);
    }));

    it('should fit the viewport to the revised image if its width is larger than the original image', fakeAsync(() => {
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

      const configureSpy = drawingCompareProcessor.configureImages as jasmine.Spy;
      configureSpy.and.returnValue([originalImageConfig, revisedImageConfig]);

      const loadImageSpy = drawingCompareProcessor.loadImage as jasmine.Spy;
      loadImageSpy.and.returnValues(Promise.resolve(<any>originalImg), Promise.resolve(<any>revisedImg));

      canvasManager.loadDrawingsForCompare(drawingsConfig, transformMatrix);
      flush();

      expect(ActiveCanvas.fitImageToViewport).toHaveBeenCalledWith(revisedImg);
    }));

    it('should work with a missing revisedImageConfig.transformMatrix', fakeAsync(() => {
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

      const applyTransformSpy = ActiveCanvas.applyTransform as jasmine.Spy;

      const configureSpy = drawingCompareProcessor.configureImages as jasmine.Spy;
      configureSpy.and.returnValue([originalImageConfig, revisedImageConfig]);

      const loadImageSpy = drawingCompareProcessor.loadImage as jasmine.Spy;
      loadImageSpy.and.returnValues(Promise.resolve(<any>originalImg), Promise.resolve(<any>revisedImg));

      canvasManager.loadDrawingsForCompare(drawingsConfig, transformMatrix);
      flush();

      expect(applyTransformSpy).toHaveBeenCalledTimes(0);
    }));
  });

  describe('setTextureSize()', () => {
    it('should set the provided fabric texture size', () => {
      fabric.textureSize = 0;

      canvasManager.setTextureSize(42);

      expect(fabric.textureSize).toBe(42);
    });

    it('should throw error if textureSize is to large', () => {
      const consoleErrorSpy = spyOn(console, 'error');
      spyOn(fabric, 'isWebglSupported').and.returnValue(false);

      canvasManager.setTextureSize(60000);

      expect(consoleErrorSpy).toHaveBeenCalledWith('Unsupported textureSize, failed with size 60000');
    });

    it('should NOT throw error if textureSize is NOT to large', () => {
      const consoleErrorSpy = spyOn(console, 'error');
      spyOn(fabric, 'isWebglSupported').and.returnValue(true);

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
      const hideImageSpy = drawingCompareProcessor.hideImage as jasmine.Spy;
      const getImageSpy = drawingCompareProcessor.getImageObject as jasmine.Spy;
      getImageSpy.and.returnValue(mockImage);
      const stepSpy = spyOn(canvasManager, 'setManualAlignStep');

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
      const hideImageSpy = drawingCompareProcessor.hideImage as jasmine.Spy;
      const hideAnnotationsSpy = drawingCompareProcessor.hideAnnotations as jasmine.Spy;
      const resetRevisedSpy = drawingCompareProcessor.resetRevisedImage as jasmine.Spy;
      resetRevisedSpy.and.returnValue(mockImage);
      const stepSpy = spyOn(canvasManager, 'setManualAlignStep');
      const addImageSpy = drawingCompareProcessor.addImageToCanvas as jasmine.Spy;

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

      canvasManager.setManualAlignStep(ManualAlignStep.step1);

      expect(ActiveCanvas.manualAlignStep).toBe(ManualAlignStep.step1);
    });
  });

  describe('resetDrawingCompare()', () => {
    it('should remove canvas annotations and images and reset the manual alignment step on the Active Canvas', () => {
      const stepSpy = spyOn(canvasManager, 'setManualAlignStep');

      canvasManager.resetDrawingCompare();

      expect(drawingCompareProcessor.removeAllAnnotations).toHaveBeenCalled();
      expect(drawingCompareProcessor.removeAllImages).toHaveBeenCalled();
      expect(stepSpy).toHaveBeenCalledWith(null);
    });
  });

  describe('toggleCrosshair', () => {
    [true, false].forEach((status) =>
      it(`should set crosshair mode as ${status}`, () => {
        canvasManager.toggleCrosshair(status);
        expect(activeCanvasService.toggleCrosshair).toHaveBeenCalledWith(status);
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
        set: jasmine.createSpy('set'),
        dirty: true,
      };
      spyResults.Selector.getObjectGroup = [groupObj1];
      const properties = { groupId: 'gid1', id: 'go1', counted: true };
      spyResults = {
        Selector: {
          getGroupByObject: [],
        },
      };
      (Selector.getObjectGroup as jasmine.Spy).and.returnValue([
        {
          groupId: 'gid',
          counted: true,
          id: 'go1',
          set: jasmine.createSpy('set'),
          dirty: false,
        },
      ] as any[]);

      canvasManager.updateObjectLengthById(properties);
      utilities.setObjectSpecialStyle(properties);
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(Selector.getObjectGroup).toHaveBeenCalled();
    });
    it('should not update counted value when properties do not have groupId', () => {
      const properties = { id: 'test1', counted: false, groupId: undefined };
      canvasManager.updateObjectLengthById(properties);
      expect(Selector.getObjectGroup).not.toHaveBeenCalled();
    });
  });

  describe('nextOnDrawingCompare()', () => {
    it('should invoke notify of "nextOnDrawingCompareCallBack"', () => {
      canvasManager.nextOnDrawingCompare();

      expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.nextOnDrawingCompareCallBack);
    });
  });

  describe('filterAnnotationsByTakeoffIds()', () => {
    it('should invoke CallbackInvoker with name = "filterAnnotationByTakeoffIds" and type="notify"', () => {
      const filterTakeoffIds = ['takeoffId1', 'takeoffId2'];

      canvasManager.filterAnnotationsByTakeoffIds(filterTakeoffIds);

      expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.filterAnnotationByTakeoffIds, {
        filterTakeoffIds,
      });
    });
  });

  describe('getBackgroundCanvasTopLeft()', () => {
    it('should return (0, 0) left and top if background canvas has not background image', () => {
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

      const leftTop = canvasManager.getBackgroundCanvasTopLeft();
      expect(leftTop).toEqual({ left: 8.75, top: 26.25 });
    });
  });

  it('should call toggleUncounted and set true to isUncountedIsActive', () => {
    UncountUtils.isUncountedIsActive = true;
    canvasManager.toggleUncounted();

    expect(UncountUtils.isUncountedIsActive).toBeTruthy();
  });

  it('should call toggleDisconnect and set true to isDisconnectIsActive', () => {
    DisconnectUtils.isDisconnectIsActive = true;
    canvasManager.toggleDisconnect();

    expect(DisconnectUtils.isDisconnectIsActive).toBeTruthy();
  });

  it(`should invoke CallbackInvoker with name = "${CANVAS_CALLBACK_NAME.copyAnnotationsCallback}" when copy is called`, () => {
    canvasManager.copy();

    expect(CallbackInvoker.invokeKeyboard).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.copyAnnotationsCallback);
    expect(window.setTimeout).toHaveBeenCalledTimes(1);
  });

  it(`should invoke CallbackInvoker with name = "${CANVAS_CALLBACK_NAME.pasteAnnotationsCallback}" when paste is called`, () => {
    canvasManager.paste();

    expect(CallbackInvoker.invokeKeyboard).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.pasteAnnotationsCallback);
    expect(window.setTimeout).toHaveBeenCalledTimes(1);
  });

  it(`should call undoInRun when undo is called`, () => {
    const undoInRunSpy = spyOn(canvasManager, 'undoInRun');

    canvasManager.undo();
    expect(undoInRunSpy).toHaveBeenCalled();
  });

  it('getViewportTransform should return ActiveCanvas.canvas.viewportTransform', () => {
    ActiveCanvas.canvas.viewportTransform = [1, 2, 4, 5];
    expect(canvasManager.getViewportTransform()).toEqual([1, 2, 4, 5]);
  });

  describe('loadAnnotations', () => {
    beforeEach(() => {
      spyOn(fabric.ActiveSelection.prototype, 'initialize').and.callFake(function (objects, options) {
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

      const canvasObjectsToAdd = canvasManager.enlivenObjects(objects);

      activeCanvasService.waitDrawingLoadedForAnnotations = jasmine
        .createSpy('waitDrawingLoadedForAnnotations')
        .and.callFake(() => {
          return new Promise<boolean>((resolve) => {
            resolve(true);
          });
        });

      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue(oldCanvasObjects);
      (ActiveCanvas.canvas.getActiveObjects as jasmine.Spy).and.returnValue([oldObjects[0]]);
      spyOn(canvasManager, 'bindObjectDecorations');
      spyOn(canvasManager, 'bindConnectedObjects');

      await canvasManager.loadAnnotations(objects);

      expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(...oldCanvasObjects);
      expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(...canvasObjectsToAdd);
      expect(ActiveCanvas.canvas.discardActiveObject).not.toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
      expect(canvasManager.bindConnectedObjects).toHaveBeenCalled();
      expect(activeCanvasService.setAnyAnnotationsLoaded).toHaveBeenCalledWith(true);
    });

    it('should load annotations on the canvas and select previously selected objects by id', async function () {
      const oldObjects = AnnotationsHelper.generateAnnotationObjects.connectedLine(2, 'og', {
        takeoffId: 'tid1',
      });
      const objects = AnnotationsHelper.generateAnnotationObjects.connectedLine(2, 'ng', {
        takeoffId: 'tid1',
      });
      const canvasObjects = [objects[0], objects[1], objects[2]];

      const canvasObjectsToAdd = canvasManager.enlivenObjects(objects);

      activeCanvasService.waitDrawingLoadedForAnnotations = jasmine
        .createSpy('waitDrawingLoadedForAnnotations')
        .and.callFake(() => {
          return new Promise<boolean>((resolve) => {
            resolve(true);
          });
        });

      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue(canvasObjects);
      (ActiveCanvas.canvas.getActiveObjects as jasmine.Spy).and.returnValue([oldObjects[0], oldObjects[1]]);
      spyOn(canvasManager, 'bindObjectDecorations');
      spyOn(canvasManager, 'bindConnectedObjects');

      const expectedActiveSelection = new fabric.ActiveSelection([objects[0], objects[1]], {
        canvas: ActiveCanvas.canvas,
      });

      await canvasManager.loadAnnotations(objects);

      expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(...canvasObjectsToAdd);
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
      expect(canvasManager.bindConnectedObjects).toHaveBeenCalled();

      expect(ActiveCanvas.canvas.discardActiveObject).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.setActiveObject).toHaveBeenCalledWith(expectedActiveSelection);
      expect(activeCanvasService.setAnyAnnotationsLoaded).toHaveBeenCalledWith(true);
    });

    it('should load annotations on the canvas and select only one previously selected object by id', async function () {
      const oldObjects = AnnotationsHelper.generateAnnotationObjects.connectedLine(2, 'og', {
        takeoffId: 'tid1',
      });
      const objects = AnnotationsHelper.generateAnnotationObjects.connectedLine(2, 'ng', {
        takeoffId: 'tid1',
      });
      const canvasObjects = [objects[0], objects[1], objects[2]];

      const canvasObjectsToAdd = canvasManager.enlivenObjects(objects);

      activeCanvasService.waitDrawingLoadedForAnnotations = jasmine
        .createSpy('waitDrawingLoadedForAnnotations')
        .and.callFake(() => {
          return new Promise<boolean>((resolve) => {
            resolve(true);
          });
        });

      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue(canvasObjects);
      (ActiveCanvas.canvas.getActiveObjects as jasmine.Spy).and.returnValue([oldObjects[0]]);
      spyOn(canvasManager, 'bindObjectDecorations');
      spyOn(canvasManager, 'bindConnectedObjects');

      await canvasManager.loadAnnotations(objects);

      expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(...canvasObjectsToAdd);
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
      expect(canvasManager.bindConnectedObjects).toHaveBeenCalled();

      expect(ActiveCanvas.canvas.discardActiveObject).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.setActiveObject).toHaveBeenCalledWith(objects[0]);
      expect(activeCanvasService.setAnyAnnotationsLoaded).toHaveBeenCalledWith(true);
    });

    it('should load polygon annotation on the canvas and select the previously selected polygon', async function () {
      const oldObjects: any[] = [AnnotationsHelper.generateAnnotationObjects.connectedPolygon()];
      const objects: any[] = [AnnotationsHelper.generateAnnotationObjects.connectedPolygon()];
      const canvasObjects = [objects[0]];

      const canvasObjectsToAdd = canvasManager.enlivenObjects(objects);

      activeCanvasService.waitDrawingLoadedForAnnotations = jasmine
        .createSpy('waitDrawingLoadedForAnnotations')
        .and.callFake(() => {
          return new Promise<boolean>((resolve) => {
            resolve(true);
          });
        });

      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue(canvasObjects);
      (ActiveCanvas.canvas.getActiveObjects as jasmine.Spy).and.returnValue([{ polygon: oldObjects[0] }]);
      spyOn(canvasManager, 'bindObjectDecorations');
      spyOn(canvasManager, 'bindConnectedObjects');

      await canvasManager.loadAnnotations(objects);

      expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(...canvasObjectsToAdd);
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
      expect(canvasManager.bindConnectedObjects).toHaveBeenCalled();

      expect(ActiveCanvas.canvas.discardActiveObject).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.setActiveObject).toHaveBeenCalledWith(objects[0]);
      expect(activeCanvasService.setAnyAnnotationsLoaded).toHaveBeenCalledWith(true);
    });

    it('should disable takeoffs when loading annotations if takeoffEditing is disabled', async function () {
      const oldObjects = AnnotationsHelper.generateAnnotationObjects.connectedLine(2, 'og', {
        takeoffId: 'tid1',
      });
      const objects = AnnotationsHelper.generateAnnotationObjects.connectedLine(2, 'ng', {
        takeoffId: 'tid1',
      });
      const oldCanvasObjects = [oldObjects[0], oldObjects[1], oldObjects[2]];

      const canvasObjectsToAdd = canvasManager.enlivenObjects(objects);

      ActiveCanvas.detached = true;
      activeCanvasService.waitDrawingLoadedForAnnotations = jasmine
        .createSpy('waitDrawingLoadedForAnnotations')
        .and.callFake(() => {
          return new Promise<boolean>((resolve) => {
            resolve(true);
          });
        });
      spyOnProperty(activeCanvasService, 'takeoffEditingEnabled', 'get').and.returnValue(false);

      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue(oldCanvasObjects);
      (ActiveCanvas.canvas.getActiveObjects as jasmine.Spy).and.returnValue([oldObjects[0]]);
      spyOn(canvasManager, 'bindObjectDecorations');
      spyOn(canvasManager, 'bindConnectedObjects');
      spyOn(canvasManager, 'disableAllTakeoffSelection');

      await canvasManager.loadAnnotations(objects);

      expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(...oldCanvasObjects);
      expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(...canvasObjectsToAdd);
      expect(ActiveCanvas.canvas.discardActiveObject).not.toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
      expect(canvasManager.bindConnectedObjects).toHaveBeenCalled();

      expect(canvasManager.disableAllTakeoffSelection).toHaveBeenCalled();
      expect(activeCanvasService.setAnyAnnotationsLoaded).toHaveBeenCalledWith(true);
    });

    it('should not call disableAllTakeoffSelection and disableSelectionByGroupType if takeoff editing is enabled and detached mode is not active', async function () {
      const oldObjects = AnnotationsHelper.generateAnnotationObjects.connectedLine(2, 'og', {
        takeoffId: 'tid1',
      });
      const objects = AnnotationsHelper.generateAnnotationObjects.connectedLine(2, 'ng', {
        takeoffId: 'tid1',
      });
      const oldCanvasObjects = [oldObjects[0], oldObjects[1], oldObjects[2]];

      const canvasObjectsToAdd = canvasManager.enlivenObjects(objects);

      ActiveCanvas.detached = false;
      activeCanvasService.waitDrawingLoadedForAnnotations = jasmine
        .createSpy('waitDrawingLoadedForAnnotations')
        .and.callFake(() => {
          return new Promise<boolean>((resolve) => {
            resolve(true);
          });
        });
      spyOnProperty(activeCanvasService, 'takeoffEditingEnabled', 'get').and.returnValue(true);

      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue(oldCanvasObjects);
      (ActiveCanvas.canvas.getActiveObjects as jasmine.Spy).and.returnValue([oldObjects[0]]);
      spyOn(canvasManager, 'bindObjectDecorations');
      spyOn(canvasManager, 'bindConnectedObjects');
      spyOn(canvasManager, 'disableAllTakeoffSelection');
      spyOn(canvasManager, 'disableSelectionByGroupType');

      await canvasManager.loadAnnotations(objects);

      expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(...oldCanvasObjects);
      expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(...canvasObjectsToAdd);
      expect(ActiveCanvas.canvas.discardActiveObject).not.toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
      expect(canvasManager.bindConnectedObjects).toHaveBeenCalled();

      expect(canvasManager.disableAllTakeoffSelection).not.toHaveBeenCalled();
      expect(canvasManager.disableSelectionByGroupType).not.toHaveBeenCalled();
      expect(activeCanvasService.setAnyAnnotationsLoaded).toHaveBeenCalledWith(true);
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
          sendToBack: jasmine.createSpy() as any,
        },
        {
          id: 'someObjectId',
          groupType: AnnotationGroupType.arrow,
          type: AnnotationType.line,
          sendToBack: jasmine.createSpy() as any,
        },
        {
          id: 'workspaceObjectId2',
          groupType: AnnotationGroupType.polygonWorkspace,
          type: AnnotationType.polygonWorkspace,
          sendToBack: jasmine.createSpy() as any,
        },
      ] as (Annotation & fabric.Object & { order: number })[];

      activeCanvasService.waitDrawingLoadedForAnnotations = jasmine
        .createSpy('waitDrawingLoadedForAnnotations')
        .and.callFake(() => {
          return new Promise<boolean>((resolve) => {
            resolve(true);
          });
        });
      (ActiveCanvas.canvas.getActiveObjects as jasmine.Spy).and.returnValue([oldObjects[0]]);
      spyOn(canvasManager, 'updateAnnotationVersion');
      spyOn(canvasManager, 'bindConnectedObjects');
      spyOn(canvasManager, 'bindObjectDecorations');
      spyOn(canvasManager, 'toggleShadows');
      spyOn(canvasManager, 'disableAllTakeoffSelection');
      spyOn(canvasManager, 'disableSelectionByGroupType');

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
      activeCanvasService.waitDrawingLoadedForAnnotations = jasmine
        .createSpy('waitDrawingLoadedForAnnotations')
        .and.callFake(() => {
          return new Promise<boolean>((resolve) => {
            resolve(true);
          });
        });
      spyOnProperty(activeCanvasService, 'takeoffEditingEnabled', 'get').and.returnValue(true);

      spyOn(canvasManager, 'enlivenObjects').and.returnValue(enlivenedObjects);
      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue(oldObjects);
      (ActiveCanvas.canvas.getActiveObjects as jasmine.Spy).and.returnValue(['stickyId']);
      spyOn(canvasManager, 'bindObjectDecorations');
      spyOn(canvasManager, 'bindConnectedObjects');
      spyOn(canvasManager, 'disableAllTakeoffSelection');
      spyOn(canvasManager, 'disableSelectionByGroupType');
      const enterEditingSpy = spyOn(enlivenedObjects[0], 'enterEditing');
      const selectAllSpy = spyOn(enlivenedObjects[0], 'selectAll');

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
      activeCanvasService.waitDrawingLoadedForAnnotations = jasmine
        .createSpy('waitDrawingLoadedForAnnotations')
        .and.callFake(() => {
          return new Promise<boolean>((resolve) => {
            resolve(true);
          });
        });
      spyOnProperty(activeCanvasService, 'takeoffEditingEnabled', 'get').and.returnValue(true);

      spyOn(canvasManager, 'enlivenObjects').and.returnValue(enlivenedObjects);
      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue(oldObjects);
      (ActiveCanvas.canvas.getActiveObjects as jasmine.Spy).and.returnValue(['stickyId']);
      spyOn(canvasManager, 'bindObjectDecorations');
      spyOn(canvasManager, 'bindConnectedObjects');
      spyOn(canvasManager, 'disableAllTakeoffSelection');
      spyOn(canvasManager, 'disableSelectionByGroupType');
      const enterEditingSpy = spyOn(enlivenedObjects[0], 'enterEditing');
      const selectAllSpy = spyOn(enlivenedObjects[0], 'selectAll');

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
      activeCanvasService.waitDrawingLoadedForAnnotations = jasmine
        .createSpy('waitDrawingLoadedForAnnotations')
        .and.callFake(() => {
          return new Promise<boolean>((resolve) => {
            resolve(true);
          });
        });
      spyOnProperty(activeCanvasService, 'takeoffEditingEnabled', 'get').and.returnValue(true);

      spyOn(canvasManager, 'enlivenObjects').and.returnValue(enlivenedObjects);
      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue(oldObjects);
      (ActiveCanvas.canvas.getActiveObjects as jasmine.Spy).and.returnValue(['stickyId']);
      spyOn(canvasManager, 'bindObjectDecorations');
      spyOn(canvasManager, 'bindConnectedObjects');
      spyOn(canvasManager, 'disableAllTakeoffSelection');
      spyOn(canvasManager, 'disableSelectionByGroupType');

      await canvasManager.loadAnnotations(annotationsObj);

      expect(activeCanvasService.setAnyAnnotationsLoaded).toHaveBeenCalledWith(true);
    });

    it('should NOT load annotations if drawing was NOT loaded (see scenario of HON-22361)', async function () {
      const oldObjects = AnnotationsHelper.generateAnnotationObjects.connectedLine(2, 'og', {
        takeoffId: 'tid1',
      });
      const objects = AnnotationsHelper.generateAnnotationObjects.connectedLine(2, 'ng', {
        takeoffId: 'tid1',
      });
      const oldCanvasObjects = [oldObjects[0], oldObjects[1], oldObjects[2]];

      activeCanvasService.waitDrawingLoadedForAnnotations = jasmine
        .createSpy('waitDrawingLoadedForAnnotations')
        .and.callFake(() => {
          return new Promise<boolean>((resolve) => {
            resolve(false);
          });
        });

      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue(oldCanvasObjects);
      (ActiveCanvas.canvas.getActiveObjects as jasmine.Spy).and.returnValue([oldObjects[0]]);
      spyOn(canvasManager, 'bindObjectDecorations');
      spyOn(canvasManager, 'bindConnectedObjects');

      await canvasManager.loadAnnotations(objects);

      expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(...oldCanvasObjects);
      expect(ActiveCanvas.requestRenderAll).toHaveBeenCalled();
      expect(ActiveCanvas.canvas.add).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.discardActiveObject).not.toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).not.toHaveBeenCalled();
      expect(canvasManager.bindConnectedObjects).not.toHaveBeenCalled();
      expect(activeCanvasService.setAnyAnnotationsLoaded).not.toHaveBeenCalled();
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

      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue(oldCanvasObjects);
      (ActiveCanvas.canvas.getActiveObjects as jasmine.Spy).and.returnValue([oldAnnotationObjects[0]]);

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
          set: jasmine.createSpy('obj.set').and.callFake(function (props) {
            return Object.assign(this, props);
          }),
        },
      ];
      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue([...objects]);
      (annotationObjectInfo.isLinked as jasmine.Spy).and.returnValue(true);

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
          set: jasmine.createSpy('obj.set').and.callFake(function (props) {
            return Object.assign(this, props);
          }),
        },
      ];
      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue([...objects]);
      (annotationObjectInfo.isLinked as jasmine.Spy).and.returnValue(false);

      canvasManager.resetTakeoffSelectionBehavior();

      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(utilities.setObjectSelectionBehavior).not.toHaveBeenCalled();
      expect(objects[0].locked).toEqual(true);
    });
  });

  describe('disableAllTakeoffSelection', () => {
    beforeEach(() => {
      spyOn(canvasManager, 'clearSelection');
    });

    it(`should disable all takeoff annotations`, () => {
      const objects = [
        {
          id: 'someObjectId',
          selectable: true,
          hasControls: true,
          hasBorders: true,
          locked: false,
          set: jasmine.createSpy('obj.set').and.callFake(function (props) {
            return Object.assign(this, props);
          }),
        },
      ];
      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue([...objects]);
      (annotationObjectInfo.isLinked as jasmine.Spy).and.returnValue(true);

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
          set: jasmine.createSpy('obj.set').and.callFake(function (props) {
            return Object.assign(this, props);
          }),
        },
      ];
      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue([...objects]);
      (annotationObjectInfo.isLinked as jasmine.Spy).and.returnValue(false);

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
      spyOn(canvasManager, 'clearSelection');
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
          set: jasmine.createSpy('obj.set').and.callFake(function (props) {
            return Object.assign(this, props);
          }),
        },
      ];
      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue([...objects]);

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
          set: jasmine.createSpy('obj.set').and.callFake(function (props) {
            return Object.assign(this, props);
          }),
        },
      ];
      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue([...objects]);

      canvasManager.disableAnnotationGroupSelection(annotationGroupId);

      expect(canvasManager.clearSelection).toHaveBeenCalledTimes(1);
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalledTimes(1);
      expect(objects[0].selectable).toEqual(true);
      expect(objects[0].hasControls).toEqual(true);
      expect(objects[0].hasBorders).toEqual(true);
    });
  });

  describe('resetAllAnnotationsSelectionBehavior', () => {
    it(`should call enableAll from Utilities`, () => {
      canvasManager.resetAllAnnotationsSelectionBehavior();

      expect(utilities.enableAll).toHaveBeenCalledTimes(1);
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

      canvasManager.changeImageColor(false, newColor);
      let filter = backgroundImage.filters[backgroundImage.filters.length - 1];
      if (filter) expect(filter.color).toBe(newColor);

      canvasManager.changeImageColor(true, newColor);
      filter = overlayImage.filters[overlayImage.filters.length - 1];
      if (filter) expect(filter.color).toBe(newColor);
    });
  });

  describe('ActiveTool setToolCallback', () => {
    it('should update the active canvas service with the active tool', () => {
      const activeTool = { name: 'test-tool' } as CanvasTool;
      ActiveTool.setToolCallback(activeTool);

      expect(activeCanvasService.setActiveTool).toHaveBeenCalledWith(activeTool);
    });
  });

  describe('restoreAnnotationGroup', () => {
    beforeEach(() => {
      spyOn(fabric.ActiveSelection.prototype, 'initialize').and.callFake(function (objects, options) {
        Object.assign(this, options);
        this._objects = objects.length > 1 ? [...objects] : Object.entries(objects);
      } as any);

      const objects = [
        {
          id: 'someObjectId',
          set: jasmine.createSpy('obj.set').and.callFake(function (props) {
            return Object.assign(this, props);
          }),
        },
        {
          id: 'anotherObjectId',
          set: jasmine.createSpy('obj.set').and.callFake(function (props) {
            return Object.assign(this, props);
          }),
        },
      ];
      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue([...objects]);

      spyOn(canvasManager, 'bindObjectDecorations');
      spyOn(canvasManager, 'bindConnectedObjects');
    });
    it('should re-select the annotation group if the annotation exists on canvas', () => {
      (utilities.selectObjectsByGroup as jasmine.Spy).and.returnValue([
        { id: 'someObjectId' },
        { id: 'anotherObjectId' },
      ]);

      const annotationGroup: AnnotationGroup = <any>{
        id: 'annotationGroupId',
      };
      canvasManager.restoreAnnotationGroup(annotationGroup);

      expect(utilities.selectObjectsByGroup).toHaveBeenCalledOnceWith(annotationGroup.id);
      expect(annotationObjectLoader.load).not.toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).not.toHaveBeenCalled();
      expect(canvasManager.bindConnectedObjects).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalledTimes(1);
      expect(ActiveCanvas.canvas.setActiveObject).toHaveBeenCalledTimes(1);
      expect(keyboardEventsHandler.toggleListeningToKeyboardEvents).toHaveBeenCalledWith(true);
    });

    it('should get and select the annotation group if the annotation does NOT exists on canvas', () => {
      (utilities.selectObjectsByGroup as jasmine.Spy).and.returnValues(
        [],
        [{ id: 'someObjectId' }, { id: 'anotherObjectId' }]
      );

      const annotationGroup = {
        id: null,
      } as AnnotationGroup;
      canvasManager.restoreAnnotationGroup(annotationGroup);

      expect(utilities.selectObjectsByGroup).toHaveBeenCalledTimes(2);
      expect(utilities.selectObjectsByGroup).toHaveBeenCalledWith(annotationGroup.id);

      expect(annotationObjectLoader.load).toHaveBeenCalledOnceWith([annotationGroup], {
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
