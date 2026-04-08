import { ApplicationRef, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationStylesApi } from '@hcworkspace/shared/estimating/annotation-styles/api';
import { LinePatternType, Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import {
  ActionType,
  Annotation,
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationType,
  CalibrationKnownLength,
  CircleStyle,
  ImageName,
  LengthTakeoffAnnotation,
  LengthTakeoffAnnotationGroup,
  OriginalImageConfig,
  RevisedImageConfig,
  SCALE_TO_BE_CALIBRATED_ID,
  WorkspaceDetailScale,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { Count, ResultsToDraw, SecondarySearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { ManualAlignStep } from '@hcworkspace/shared/estimating/drawing-compare/model';
import { getDefaultScale, Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing, TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';
import {
  SharedGraphicalTakeoffFeatures,
  TakeoffInProgress,
} from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  CanvasTool,
  CanvasToolSource,
  DecorationSpecialTypes,
  FabricAnnotation,
  FabricAutoCountTakeoffAnnotation,
  FabricReviewCircle,
  MiscFabricGroupType,
  MODES,
  MultiPageRunInfo,
  patternSearchToolName,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { SharedUserCompanySettingsApi } from '@hcworkspace/shared/estimating/user-company-settings/api';
import { CanvasSettings } from '@hcworkspace/shared/estimating/user-company-settings/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { TranslocoService } from '@jsverse/transloco';
import { fabric } from 'fabric';
import { IEvent } from 'fabric/fabric-impl';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, firstValueFrom, of } from 'rxjs';
import { take } from 'rxjs/operators';
import { SharedGraphicalTakeoffFacade } from '../+state/shared-graphical-takeoff.facade';
import AnnotationsHelper from '../../../test/annotations/annotations-helper';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock';
import ActiveCanvas from './+state/active-canvas';
import ActiveUser from './+state/active-user';
import { CanvasManager } from './canvas-manager';
import Config from './config/config';
import Constants, { REVIEW_COLOR } from './config/constants';
import { AnnotationObjectLoader } from './core/annotation-object.loader';
import { AnnotationSaveProcessor } from './core/annotation-save-processor';
import Calculate from './core/calculate';
import { CanvasBackgroundManager } from './core/canvas-background.manager';
import Connection from './core/connection';
import Decoration from './core/decoration';
import { DrawingCompareProcessor } from './core/drawing-compare.processor';
import { FabricAnnotationConverter } from './core/fabric-annotation-converter';
import { ObjectFactory } from './core/object-factory';
import Selector from './core/selector';
import Utilities from './core/utilities';
import { ObjectUtils } from './core/utilities.object';
import { PatternUtils } from './core/utilities.pattern';
import { PolarUtils } from './core/utilities.polar';
import WorkspaceUtil from './core/utilities.workspace';
import CursorEventsHandler from './events/cursor-events.handler';
import { KeyboardEventsHandler } from './events/keyboard-events.handler';
import { ManualAlignKeyboardEventsHandler } from './events/manual-align-keyboard-events.handler';
import ObjectEventsHandler from './events/object-events.handler';
import PanZoomEventsHandler from './events/pan-zoom-events.handler';
import { TouchEventsHandler } from './events/touch-events.handler';
import { TouchPanZoomEventsHandler } from './events/touch-pan-zoom-events.handler';
import { FabricExtensionsService } from './extensions/fabric.extensions.service';
import { CanvasToolHandlersProvider } from './tools/canvas-tool-handlers.provider';
import { CanvasToolHandler } from './tools/tool.handler';
import { CanvasToolsHandler } from './tools/tools.handler';
import { RequestUtils } from './utils/request-utils';

describe('CanvasManager', () => {
  let annotationObjectInfo: AnnotationObjectInfo;
  let annotationObjectLoader: AnnotationObjectLoader;
  let annotationsApi: AnnotationsApi;
  let annotationSaveProcessor: AnnotationSaveProcessor;
  let annotationStylesApi: AnnotationStylesApi;
  let calculate: Calculate;
  let canvasBackgroundManager: CanvasBackgroundManager;
  let canvasToolHandlersProvider: CanvasToolHandlersProvider;
  let canvasToolsHandler: CanvasToolsHandler;
  let connection: Connection;
  let cursorEventsHandler: CursorEventsHandler;
  let decoration: Decoration;
  let dialogService: MepDialogService;
  let drawingCompareProcessor: DrawingCompareProcessor;
  let drawingsApi: DrawingsApi;
  let fabricAnnotationConverter: FabricAnnotationConverter;
  let fabricExtensionsService: FabricExtensionsService;
  let keyboardEventsHandler: KeyboardEventsHandler;
  let manualAlignKeyboardEventsHandler: ManualAlignKeyboardEventsHandler;
  let objectEventsHandler: ObjectEventsHandler;
  let objectFactory: ObjectFactory;
  let panZoomEventsHandler: PanZoomEventsHandler;
  let patternUtils: PatternUtils;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures;
  let sharedUserCompanySettingsApi: SharedUserCompanySettingsApi;
  let touchEventsHandler: TouchEventsHandler;
  let touchPanZoomEventsHandler: TouchPanZoomEventsHandler;
  let translocoService: TranslocoService;
  let utilities: Utilities;
  let workspaceUtil: WorkspaceUtil;

  let spyResults;
  let spies;

  beforeEach(() => {
    annotationsApi = MockService(AnnotationsApi, {
      resetCurrentAnnotationGroup: jest.fn().mockName('resetCurrentAnnotationGroup'),
    });

    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOnAllFunctions(annotationObjectInfo);

    annotationStylesApi = MockService(AnnotationStylesApi, {
      activeStyle: signal({ lineColor: 'pink', highlighterColor: 'yellow' } as Style),
    });

    canvasToolsHandler = MockService(CanvasToolsHandler);
    spyOnAllFunctions(canvasToolsHandler);

    calculate = MockService(Calculate);
    spyOnAllFunctions(calculate);

    canvasBackgroundManager = MockService(CanvasBackgroundManager);
    spyOnAllFunctions(canvasBackgroundManager);

    canvasToolHandlersProvider = MockService(CanvasToolHandlersProvider);
    spyOnAllFunctions(canvasToolHandlersProvider);

    connection = MockService(Connection);
    spyOnAllFunctions(connection);

    cursorEventsHandler = MockService(CursorEventsHandler);
    spyOnAllFunctions(cursorEventsHandler);

    annotationSaveProcessor = MockService(AnnotationSaveProcessor);
    spyOnAllFunctions(annotationSaveProcessor);

    fabricAnnotationConverter = MockService(FabricAnnotationConverter);
    spyOnAllFunctions(fabricAnnotationConverter);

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

    manualAlignKeyboardEventsHandler = MockService(ManualAlignKeyboardEventsHandler);
    spyOnAllFunctions(manualAlignKeyboardEventsHandler);

    objectEventsHandler = MockService(ObjectEventsHandler);
    spyOnAllFunctions(objectEventsHandler);

    objectFactory = MockService(ObjectFactory);
    spyOnAllFunctions(objectFactory);

    panZoomEventsHandler = MockService(PanZoomEventsHandler);
    spyOnAllFunctions(panZoomEventsHandler);

    patternUtils = MockService(PatternUtils);
    spyOnAllFunctions(patternUtils);

    const isInitializedCanvasManager = signal(false);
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
      loadedDrawingId$: of('drawing-id-1'),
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
      get pointText() {
        return signal(false);
      },
      isInitializedCanvasManager,
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);
    (sharedGraphicalTakeoffFacade.waitDrawingLoadedForAnnotations as jest.Mock).mockImplementation(() => {
      return new Promise<boolean>((resolve) => {
        resolve(true);
      });
    });
    jest.spyOn(sharedGraphicalTakeoffFacade, 'toggleIsInitializedCanvasManager').mockImplementation((initialized) => {
      isInitializedCanvasManager.set(initialized);
    });

    sharedGraphicalTakeoffFeatures = MockService(SharedGraphicalTakeoffFeatures, {
      touch: signal(false),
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

    sharedUserCompanySettingsApi = MockService(SharedUserCompanySettingsApi, {
      get canvasSettings() {
        return signal({ polarModeEnabled: false } as CanvasSettings);
      },
    });
    spyOnAllFunctions(sharedUserCompanySettingsApi);

    fabric.MepCanvas ||= function () {} as any;
    jest.spyOn(fabric, 'MepCanvas').mockImplementation(function () {
      return Object.assign(this, FabricCanvasMock.getCanvas());
    });
    jest.spyOn(fabric, 'isWebglSupported').mockReturnValue(true);

    ActiveCanvas.backgroundCanvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.foregroundCanvas = FabricCanvasMock.getCanvas();
    (ActiveCanvas.canvas as any).on ||= jest.fn().mockName('ActiveCanvas.canvas.on');
    (ActiveCanvas.canvas as any).off ||= jest.fn().mockName('ActiveCanvas.canvas.off');

    jest.spyOn(ActiveCanvas, 'setPosition');
    jest.spyOn(ActiveCanvas, 'absolutePan');
    jest.spyOn(ActiveCanvas, 'relativePan');
    jest.spyOn(ActiveCanvas, 'setZoom');
    jest.spyOn(ActiveCanvas, 'fitToViewport');
    jest.spyOn(ActiveCanvas, 'zoomToPoint');
    jest.spyOn(ActiveCanvas, 'requestRenderAll');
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
    jest.spyOn(ActiveCanvas, 'dispose').mockImplementation();
    jest.spyOn(ActiveCanvas, 'disposeFilterBackend');

    jest.spyOn(Utilities, 'disableAll');
    jest.spyOn(Utilities, 'setCursors');

    jest.spyOn(console, 'error').mockImplementation();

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
        { provide: AnnotationObjectInfo, useValue: annotationObjectInfo },
        { provide: AnnotationObjectLoader, useValue: annotationObjectLoader },
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: AnnotationSaveProcessor, useValue: annotationSaveProcessor },
        { provide: AnnotationStylesApi, useValue: annotationStylesApi },
        { provide: Calculate, useValue: calculate },
        { provide: CanvasBackgroundManager, useValue: canvasBackgroundManager },
        { provide: CanvasToolHandlersProvider, useValue: canvasToolHandlersProvider },
        { provide: CanvasToolsHandler, useValue: canvasToolsHandler },
        { provide: Connection, useValue: connection },
        { provide: CursorEventsHandler, useValue: cursorEventsHandler },
        { provide: Decoration, useValue: decoration },
        { provide: MepDialogService, useValue: dialogService },
        { provide: DrawingCompareProcessor, useValue: drawingCompareProcessor },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: FabricAnnotationConverter, useValue: fabricAnnotationConverter },
        { provide: FabricExtensionsService, useValue: fabricExtensionsService },
        { provide: KeyboardEventsHandler, useValue: keyboardEventsHandler },
        { provide: ManualAlignKeyboardEventsHandler, useValue: manualAlignKeyboardEventsHandler },
        { provide: ObjectEventsHandler, useValue: objectEventsHandler },
        { provide: ObjectFactory, useValue: objectFactory },
        { provide: PanZoomEventsHandler, useValue: panZoomEventsHandler },
        { provide: PatternUtils, useValue: patternUtils },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: SharedGraphicalTakeoffFeatures, useValue: sharedGraphicalTakeoffFeatures },
        { provide: SharedUserCompanySettingsApi, useValue: sharedUserCompanySettingsApi },
        { provide: TouchEventsHandler, useValue: touchEventsHandler },
        { provide: TouchPanZoomEventsHandler, useValue: touchPanZoomEventsHandler },
        { provide: TranslocoService, useValue: translocoService },
        { provide: Utilities, useValue: utilities },
        { provide: WorkspaceUtil, useValue: workspaceUtil },
        // using actual implementation of RequestUtils
      ],
    });
  });

  let initOptions;
  beforeEach(() => {
    initOptions = {
      snapAngles: Config.snapAngles,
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

      await TestBed.inject(ApplicationRef).whenStable();

      expect(ActiveCanvas.setPosition).toHaveBeenCalledWith({ x: 350, y: 200, scale: 5 });
    });

    it('should clear selection when a tool is activated', async () => {
      const canvasTool = signal<CanvasTool>(undefined);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(canvasTool);

      TestBed.inject(CanvasManager);

      await TestBed.inject(ApplicationRef).whenStable(); // effect is executed after microtask
      expect(utilities.clearSelection).not.toHaveBeenCalled();

      canvasTool.set({ name: AnnotationGroupType.lengthTakeoff });
      await TestBed.inject(ApplicationRef).whenStable();
      expect(utilities.clearSelection).toHaveBeenCalled();
    });

    it(`should set all objects' selection behavior when tool changes`, async () => {
      const canvasTool = signal<CanvasTool>(undefined);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(canvasTool);

      TestBed.inject(CanvasManager);

      await TestBed.inject(ApplicationRef).whenStable(); // effect is executed after microtask
      expect(utilities.setAllObjectsSelectionBehavior).toHaveBeenCalledTimes(1);

      canvasTool.set({ name: AnnotationGroupType.note });
      await TestBed.inject(ApplicationRef).whenStable();
      expect(utilities.setAllObjectsSelectionBehavior).toHaveBeenCalledTimes(2);
    });

    it('should set polar mode', async () => {
      jest.spyOn(sharedUserCompanySettingsApi, 'canvasSettings').mockImplementation(
        signal({
          polarModeEnabled: true,
        } as CanvasSettings)
      );

      TestBed.inject(CanvasManager);

      await TestBed.inject(ApplicationRef).whenStable(); // effect is executed after microtask
      expect(PolarUtils.polarMode).toEqual(true);
    });

    it('should set point text', async () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'pointText').mockReturnValue(false);

      TestBed.inject(CanvasManager);

      await TestBed.inject(ApplicationRef).whenStable(); // effect is executed after microtask
      expect(Config.showPointText).toEqual(false);
    });

    it('should bind object decorations when objects are available', async () => {
      const objects = [{ id: 'someObjectId' }, { id: 'anotherObjectId' }];
      (ActiveCanvas.canvas.getObjects as jest.Mock).mockImplementation(() => [...objects]);

      const scale = { scaleType: ScaleType.Imperial } as Scale;
      jest.spyOn(sharedGraphicalTakeoffFacade, 'loadedDrawingScale').mockReturnValue(scale);

      TestBed.inject(CanvasManager);

      await TestBed.inject(ApplicationRef).whenStable(); // effect is executed after microtask
      expect(decoration.bindObjectDecorations).toHaveBeenCalledWith(objects, scale);
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should enable drawing mode on foreground canvas for pen and freehand highlighter', async () => {
      const canvasTool = signal<CanvasTool>(undefined);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(canvasTool);

      const canvasMode = signal<MODES>(MODES.select);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockImplementation(canvasMode);

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.init(initOptions);

      await TestBed.inject(ApplicationRef).whenStable(); // effect is executed after microtask
      expect(ActiveCanvas.foregroundCanvas.isDrawingMode).toBeFalsy();

      canvasTool.set({ name: AnnotationGroupType.pen });
      await TestBed.inject(ApplicationRef).whenStable(); // effect is executed after microtask
      expect(ActiveCanvas.foregroundCanvas.isDrawingMode).toBeTruthy();

      canvasMode.set(MODES.pan);
      await TestBed.inject(ApplicationRef).whenStable(); // effect is executed after microtask
      expect(ActiveCanvas.foregroundCanvas.isDrawingMode).toBeFalsy();

      canvasTool.set({ name: AnnotationGroupType.freehandHighlighter });
      await TestBed.inject(ApplicationRef).whenStable(); // effect is executed after microtask
      expect(ActiveCanvas.foregroundCanvas.isDrawingMode).toBeFalsy();

      canvasMode.set(MODES.select);
      await TestBed.inject(ApplicationRef).whenStable(); // effect is executed after microtask
      expect(ActiveCanvas.foregroundCanvas.isDrawingMode).toBeTruthy();

      canvasTool.set({ name: AnnotationGroupType.note });
      await TestBed.inject(ApplicationRef).whenStable(); // effect is executed after microtask
      expect(ActiveCanvas.foregroundCanvas.isDrawingMode).toBeFalsy();
    });

    it('should set freeDrawingBrush props on foreground canvas to have correct style for pen or freehand highlighter', async () => {
      const activeStyle = signal({
        lineColor: '#000000',
        highlighterColor: '#ffffff',
        strokeWidth: 2,
        highlighterWidth: 4,
      } as Style);
      jest.spyOn(annotationStylesApi, 'activeStyle').mockImplementation(activeStyle);

      const canvasTool = signal<CanvasTool>(undefined);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(canvasTool);

      const canvasMode = signal<MODES>(MODES.select);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockImplementation(canvasMode);

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.init(initOptions);

      canvasTool.set({ name: AnnotationGroupType.pen });
      await TestBed.inject(ApplicationRef).whenStable(); // effect is executed after microtask
      expect(ActiveCanvas.foregroundCanvas.freeDrawingBrush.color).toEqual('rgba(0, 0, 0, 1)');
      expect(ActiveCanvas.foregroundCanvas.freeDrawingBrush.width).toEqual(2);

      canvasTool.set({ name: AnnotationGroupType.freehandHighlighter });
      await TestBed.inject(ApplicationRef).whenStable(); // effect is executed after microtask
      expect(ActiveCanvas.foregroundCanvas.freeDrawingBrush.color).toEqual('rgba(255, 255, 255, 0.4)');
      expect(ActiveCanvas.foregroundCanvas.freeDrawingBrush.width).toEqual(4);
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

    it('should set options', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.init({
        activeUserId: 'test-user-id',
        activeUserName: 'Test User',
        areaText: 'Arie',
        canvasId: 'test-canvas-id',
        detached: false,
        maxZoomLevel: 22,
        perimeterText: 'Perimetru',
        polarCountEnabled: false,
        showVerticalLengths: 'whenSelected',
        showHorizontalLengths: 'never',
        snapAngles: [0, 90, 180, 270],
        stickyNoteText: 'Nota',
      });

      expect(ActiveUser.user.id).toBe('test-user-id');
      expect(ActiveUser.user.name).toBe('Test User');
      expect(Config.area).toBe('Arie');
      // canvasId not verified in this test
      expect(ActiveCanvas.detached).toBe(false);
      expect(Config.MAX_ZOOM_LEVEL).toBe(22);
      expect(Config.perimeter).toBe('Perimetru');
      expect(PolarUtils.polarCountEnabled).toBeFalse();
      expect(decoration.showVerticalLengths).toBe('whenSelected');
      expect(decoration.showHorizontalLengths).toBe('never');
      expect(Config.snapAngles).toEqual([0, 90, 180, 270]);
      expect(ActiveCanvas.stickyNoteText).toBe('Nota');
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
        presentation: 'primary',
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
        presentation: 'primary',
      });
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.cancelLinkToEstimatingStep();

      expect(sharedGraphicalTakeoffFacade.startTakeoff).toHaveBeenCalledWith({
        takeoffId: 'test-takeoff-id',
        itemDescription: 'Test Description',
        annotationGroupType: AnnotationGroupType.lengthTakeoff,
        isLinkToEstimatingStep: false,
        presentation: 'primary',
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

  describe('setDrawingView', () => {
    it('should call setView if drawingId matches loaded drawingId', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      const setViewSpy = jest.spyOn(canvasManager, 'setView');
      const viewport = { a: 1, tx: 2, ty: 3 };
      const drawingViewport = { drawingId: 'test', viewport };
      jest.spyOn(ActiveCanvas, 'setPosition').mockImplementation();

      jest.spyOn(sharedGraphicalTakeoffFacade, 'loadedDrawingId').mockImplementation(signal('test'));

      canvasManager.setDrawingView(drawingViewport);

      expect(setViewSpy).toHaveBeenCalledWith(viewport);
      expect(ActiveCanvas.relativePan).not.toHaveBeenCalled();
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

  describe('adjustViewportForPanel', () => {
    it('should return early when there is no background canvas', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      const originalBackgroundCanvas = ActiveCanvas.backgroundCanvas;
      ActiveCanvas.backgroundCanvas = null as any;

      canvasManager.adjustViewportForPanel(208);

      expect(ActiveCanvas.zoomToPoint).not.toHaveBeenCalled();
      expect(ActiveCanvas.relativePan).not.toHaveBeenCalled();

      ActiveCanvas.backgroundCanvas = originalBackgroundCanvas;
    });

    it('should zoom from canvas center and pan right by half panel width', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      (ActiveCanvas.backgroundCanvas.getZoom as jest.Mock).mockReturnValue(2);
      (ActiveCanvas.backgroundCanvas.getWidth as jest.Mock).mockReturnValue(1000);
      (ActiveCanvas.backgroundCanvas.getHeight as jest.Mock).mockReturnValue(600);

      canvasManager.adjustViewportForPanel(208);

      const zoomPoint = (ActiveCanvas.zoomToPoint as jest.Mock).mock.calls[0][0];
      const panPoint = (ActiveCanvas.relativePan as jest.Mock).mock.calls[0][0];

      expect(zoomPoint.x).toBe(500);
      expect(zoomPoint.y).toBe(300);
      expect((ActiveCanvas.zoomToPoint as jest.Mock).mock.calls[0][1]).toBe(1.6);
      expect(panPoint.x).toBe(104);
      expect(panPoint.y).toBe(0);
    });
  });

  describe('setViewport', () => {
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

  describe('setOverlayImage', () => {
    beforeEach(() => {
      jest.clearAllMocks();
      jest.spyOn(ActiveCanvas, 'removeImageColorFilters').mockImplementation();
      jest.spyOn(ActiveCanvas, 'applyColorToImage').mockImplementation();
      jest.spyOn(ActiveCanvas, 'requestRenderAll').mockImplementation();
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
        overlayRotation: -90,
      });

      expect(ActiveCanvas.setOverlayImageAsync).toHaveBeenCalledWith('revised.image.url', {
        crossOrigin: 'anonymous',
        globalCompositeOperation: 'multiply',
      });
      expect(ActiveCanvas.setCanvasTextureSize).toHaveBeenCalledWith([backgroundImage, overlayImage]);
      expect(ActiveCanvas.applyOverlayImageOptions).toHaveBeenCalledWith(
        { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        -90,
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

    it('should load the overlay image but set the rotation to 0 if overlayRotation is falsy', async () => {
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
        overlayRotation: null,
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
      expect(ActiveCanvas.requestRenderAll).toHaveBeenCalled();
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
        canvasManager.endRun(continueRun);

        const args = {
          continueRun,
        };
        expect(ActiveCanvas.canvas.fire).toHaveBeenCalledWith(Constants.EVENTS.endRun, args);
        expect(ActiveCanvas.foregroundCanvas.fire).toHaveBeenCalledWith(Constants.EVENTS.endRun, args);
      })
    );

    it(`should change the canvas mode with ${MODES.select}`, () => {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.endRun(true);

      expect(sharedGraphicalTakeoffFacade.changeCanvasMode).toHaveBeenCalledWith(MODES.select);
    });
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
    it(`it should fire setElevation for each canvas`, () => {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.setElevation(1);

      expect(ActiveCanvas.canvas.fire).toHaveBeenCalledWith(Constants.EVENTS.setElevation, { elevation: 1 });
      expect(ActiveCanvas.foregroundCanvas.fire).toHaveBeenCalledWith(Constants.EVENTS.setElevation, { elevation: 1 });
    });
  });

  describe('setCalibrationKnownLength()', () => {
    it('should disable annotations on canvas', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.setCalibrationKnownLength({} as CalibrationKnownLength);

      expect(ActiveCanvas.knownLength).toEqual({} as CalibrationKnownLength);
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
      expect(ActiveCanvas.dispose).toHaveBeenCalled();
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

  describe('loadDrawing', () => {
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
      const drawingViewport = { drawingId: 'nextDrawing', viewport: nextView };

      const canvasManager = TestBed.inject(CanvasManager);
      (canvasBackgroundManager.loadBackground as jest.Mock).mockReturnValue(true);
      jest.spyOn(canvasManager, 'setView').mockClear();
      jest.spyOn(ActiveCanvas, 'setPosition').mockImplementation();
      jest.spyOn(ActiveCanvas, 'fitToViewport').mockClear();

      canvasManager.setDrawingView(drawingViewport);

      await canvasManager.loadDrawing(drawing);

      expect(canvasManager.setView).toHaveBeenCalledWith(nextView);
      expect(ActiveCanvas.fitToViewport).not.toHaveBeenCalled();

      jest.spyOn(canvasManager, 'setView').mockClear();
      jest.spyOn(ActiveCanvas, 'fitToViewport').mockClear();

      await canvasManager.loadDrawing(drawing);

      expect(canvasManager.setView).not.toHaveBeenCalled();
      expect(ActiveCanvas.fitToViewport).toHaveBeenCalled();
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

      expect(ActiveCanvas.fitToViewport).toHaveBeenCalled();

      jest.spyOn(ActiveCanvas, 'fitToViewport').mockClear();
      (canvasBackgroundManager.loadBackground as jest.Mock).mockReturnValue(false);

      await canvasManager.loadDrawing(drawing);

      expect(ActiveCanvas.fitToViewport).not.toHaveBeenCalled();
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
      const resetCurrentAnnotationGroupSpy = jest.spyOn(annotationsApi, 'resetCurrentAnnotationGroup');

      await canvasManager.loadDrawing(drawing);

      const setCanvasToolSpy = jest.spyOn(sharedGraphicalTakeoffFacade, 'setCanvasTool');
      expect(sharedGraphicalTakeoffFacade.setLoadedDrawing).toHaveBeenCalledBefore(resetCurrentAnnotationGroupSpy);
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

          expect(annotationsApi.resetCurrentAnnotationGroup).toHaveBeenCalled();
          expect(sharedGraphicalTakeoffFacade.setCanvasTool).toHaveBeenCalledWith(
            { name: tool.groupType } as CanvasTool,
            false
          );
        });

        it('should not set the canvas tool if no multi-page run in progress', async () => {
          jest.spyOn(sharedGraphicalTakeoffFacade, 'multiPageRunInfo').mockReturnValue(undefined);

          const canvasManager = TestBed.inject(CanvasManager);
          await canvasManager.loadDrawing({ id: 'drawing-id' } as Drawing);

          expect(annotationsApi.resetCurrentAnnotationGroup).not.toHaveBeenCalled();
          expect(sharedGraphicalTakeoffFacade.setCanvasTool).not.toHaveBeenCalled();
        });

        it('should not set the canvas tool if drawing is the same', async () => {
          jest.spyOn(sharedGraphicalTakeoffFacade, 'multiPageRunInfo').mockReturnValue({
            revisionId: 'drawing-id',
          } as MultiPageRunInfo);

          const canvasManager = TestBed.inject(CanvasManager);
          await canvasManager.loadDrawing({ id: 'drawing-id' } as Drawing);

          expect(annotationsApi.resetCurrentAnnotationGroup).not.toHaveBeenCalled();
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

  describe('updateObjectDetailScale', () => {
    let groupObj1: { groupId: string; id: string; detailScale: {}; set: any; dirty: boolean };
    let groupObj2: { groupId: string; id: string; detailScale: {}; set: any; dirty: boolean };
    const options = {
      actionType: ActionType.updateWorkspaceScale,
    };

    beforeEach(() => {
      const canvasManager = TestBed.inject(CanvasManager);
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
        const properties = {
          groupId: 'gid2',
          detailScale: { id: '1', drawingUoM: { isMetric } } as WorkspaceDetailScale,
        };
        const canvasManager = TestBed.inject(CanvasManager);
        canvasManager.updateObjectDetailScale(properties);

        groupObj2.dirty = true;
        const expectedObjectsToSave = groupObj2;

        expect(groupObj2.set).toHaveBeenCalledWith({ detailScale: { id: '1', drawingUoM: { isMetric } } });
        expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
        expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalledWith([expectedObjectsToSave], options);
        expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
      })
    );

    it('should not allow to save objects if group id is undefined', () => {
      const properties = { groupId: undefined, detailScale: undefined };
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateObjectDetailScale(properties);

      expect(groupObj1.set).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();
      expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).not.toHaveBeenCalled();
    });

    it('should not set detail scale object to save if object is undefined', () => {
      spyResults.Selector.getObjectGroup = [undefined];
      const properties = { groupId: 'gid1', detailScale: undefined };
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateObjectDetailScale(properties);

      expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();
      expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).not.toHaveBeenCalled();
    });

    it('should not to have anything to save objects if colliding objects are empty', () => {
      (workspaceUtil.getCollidingObjects as jest.Mock).mockReturnValue([]);
      const properties = {
        groupId: 'gid2',
        detailScale: { id: '1', drawingUoM: { isMetric: true } } as WorkspaceDetailScale,
      };
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateObjectDetailScale(properties);

      groupObj2.dirty = true;
      const expectedObjectsToSave = groupObj2;

      expect(groupObj2.set).toHaveBeenCalledWith({ detailScale: { id: '1', drawingUoM: { isMetric: true } } });
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalledWith([expectedObjectsToSave], options);
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
    });

    it('should set the canvas too as scale calibration with updated calibrated detail scale', () => {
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
        detailScale: { id: SCALE_TO_BE_CALIBRATED_ID, drawingUoM: { isMetric: true } } as WorkspaceDetailScale,
      };
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.updateObjectDetailScale(properties);
      expect(sharedGraphicalTakeoffFacade.setCanvasTool).toHaveBeenCalled();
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
          pointStyle: CircleStyle.cross,
          strokeWidth: 1,
          highlighterWidth: 2,
          linePattern: LinePatternType.DashDot,
          pointSize: 3,
          lineColor: 'blue',
          highlighterColor: 'yellow',
          pointText: 'text1',
          transparency: 0,
          pointColor: 'green',
          fillColor: 'red',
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

        jest.spyOn(workspaceUtil, 'getDetailScale').mockReturnValue({ workspaceId: '' });
      });

      it('should draw search results for the given matches', () => {
        const canvasManager = TestBed.inject(CanvasManager);
        canvasManager.drawSearchResults(resultsToDraw);

        const options = { actionType: ActionType.createGroup };

        resultsToDraw.matches.forEach((result) => {
          const options: Partial<FabricAutoCountTakeoffAnnotation> = {
            baseFill: 'red',
            baseStroke: 'blue',
            strokeWidth: 1,
            baseVertexStroke: 'green',
            styleId: '1',
            circleStyle: CircleStyle.cross,
            radius: 3,
            pointText: 'text1',
            opacity: 1,
            symbolPointId: 'id1',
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
        expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalledWith(expect.anything(), options);
      });

      it('should set the sourceName on the shape from the results to draw', () => {
        const canvasManager = TestBed.inject(CanvasManager);
        canvasManager.drawSearchResults(resultsToDraw);

        resultsToDraw.matches.forEach((result) => {
          const options: Partial<FabricAutoCountTakeoffAnnotation> = {
            baseFill: 'red',
            baseStroke: 'blue',
            strokeWidth: 1,
            baseVertexStroke: 'green',
            styleId: '1',
            circleStyle: CircleStyle.cross,
            radius: 3,
            pointText: 'text1',
            opacity: 1,
            symbolPointId: 'id1',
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

        resultsToDraw.matches.forEach(() => {
          const options: Partial<FabricAutoCountTakeoffAnnotation> = {
            baseFill: 'red',
            baseStroke: 'blue',
            strokeWidth: 1,
            baseVertexStroke: 'green',
            styleId: '1',
            circleStyle: CircleStyle.cross,
            radius: 3,
            pointText: 'text1',
            opacity: 1,
            symbolPointId: 'id1',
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

      it('should draw search results for the given matches and add takeoffIds to the annotation groups', () => {
        jest
          .spyOn(sharedGraphicalTakeoffFacade, 'takeoffInProgress')
          .mockImplementation(() => ({ takeoffId: 'takeoffId' }) as TakeoffInProgress);
        const canvasManager = TestBed.inject(CanvasManager);
        jest.spyOn(canvasManager, 'cancelRun');

        canvasManager.drawSearchResults(resultsToDraw);

        resultsToDraw.matches.forEach((result) => {
          const options: Partial<FabricAutoCountTakeoffAnnotation> = {
            baseFill: 'red',
            baseStroke: 'blue',
            baseVertexStroke: 'green',
            strokeWidth: 1,
            styleId: '1',
            takeoffId: 'takeoffId',
            circleStyle: CircleStyle.cross,
            radius: 3,
            pointText: 'text1',
            opacity: 1,
            symbolPointId: 'id1',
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

          expect(objectFactory.buildCircle as jest.Mock).toHaveBeenCalledWith(options, coords.x, coords.y);
          expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(fabricCircle);
        });
        expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
        expect(sharedGraphicalTakeoffFacade.takeoffInProgress).toHaveBeenCalled();
      });

      it('should set workspaceId', () => {
        (workspaceUtil.getDetailScale as jest.Mock).mockReturnValue({ workspaceId: 'workspaceId' });

        TestBed.inject(CanvasManager).drawSearchResults(resultsToDraw);

        const addedCircle = jest.spyOn(ActiveCanvas.canvas, 'add').mock.calls[0][0] as FabricAutoCountTakeoffAnnotation;

        expect(addedCircle.workspaceId).toEqual('workspaceId');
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

      expect(await canvasManager.loadDrawingsForCompare(drawingsConfig, transformMatrix)).toBe(true);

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

      expect(sharedGraphicalTakeoffFacade.calculateCanvasViewPort).toHaveBeenCalled();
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

      expect(await canvasManager.loadDrawingsForCompare(drawingsConfig, transformMatrix)).toBe(true);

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

      expect(sharedGraphicalTakeoffFacade.calculateCanvasViewPort).toHaveBeenCalled();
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

      expect(await canvasManager.loadDrawingsForCompare(drawingsConfig, transformMatrix)).toBe(true);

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

      expect(sharedGraphicalTakeoffFacade.calculateCanvasViewPort).toHaveBeenCalled();
    });

    it('should call the dialog service if the revisedImage is undefined', async () => {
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
      loadImageSpy
        .mockReturnValueOnce(Promise.resolve(<any>revisedImg))
        .mockReturnValueOnce(Promise.reject(new Error('😥')));
      jest.spyOn(ActiveCanvas, 'fitImageToViewport').mockClear();

      expect(await canvasManager.loadDrawingsForCompare(drawingsConfig, transformMatrix)).toBe(false);

      expect(confirmSpy).toHaveBeenCalledTimes(1);
      expect(ActiveCanvas.fitImageToViewport).not.toHaveBeenCalled();
      expect(TestBed.inject(Logger).error).toHaveBeenCalledWith('Revised image could not be loaded', new Error('😥'));
    });

    it('should call the dialog service if the originalImage is undefined', async () => {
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
      loadImageSpy
        .mockReturnValueOnce(Promise.reject(new Error('😥')))
        .mockReturnValueOnce(Promise.resolve(<any>revisedImg));

      expect(await canvasManager.loadDrawingsForCompare(drawingsConfig, transformMatrix)).toBe(false);

      expect(confirmSpy).toHaveBeenCalledTimes(1);
      expect(ActiveCanvas.fitImageToViewport).not.toHaveBeenCalled();
      expect(TestBed.inject(Logger).error).toHaveBeenCalledWith('Original image could not be loaded', new Error('😥'));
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

      await canvasManager.loadDrawingsForCompare(drawingsConfig, transformMatrix);

      expect(confirmSpy).toHaveBeenCalledTimes(1);
      expect(ActiveCanvas.fitImageToViewport).not.toHaveBeenCalled();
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
      jest.spyOn(fabric, 'isWebglSupported').mockReturnValue(false);

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.setTextureSize(60000);

      expect(TestBed.inject(Logger).error).toHaveBeenCalledWith('Unsupported textureSize, failed with size 60000');
    });

    it('should NOT throw error if textureSize is NOT to large', () => {
      jest.spyOn(fabric, 'isWebglSupported').mockReturnValue(true);

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.setTextureSize(2048);

      expect(TestBed.inject(Logger).error).not.toHaveBeenCalled();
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

  describe('setBackgroundImageColor()', () => {
    it('should emit the given color to the active overlay color subject', () => {
      const canvasManager = TestBed.inject(CanvasManager);

      canvasManager.setBackgroundImageColor('#ff0000');

      expect((canvasManager as any).activeOverlayColorSubject$.getValue()).toBe('#ff0000');
    });
  });

  describe('setCanvasTextureSize()', () => {
    it('should call ActiveCanvas.setCanvasTextureSize with the background image', () => {
      const backgroundImage = { width: 4032, height: 2880 } as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;

      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.setCanvasTextureSize();

      expect(ActiveCanvas.setCanvasTextureSize).toHaveBeenCalledWith([backgroundImage]);
    });
  });

  describe('addManualAlignImageToCanvas()', () => {
    let overlayImage: fabric.Image;
    let activeImage: fabric.Image;

    beforeEach(() => {
      jest.clearAllMocks();

      // Re-apply spies cleared by jest.clearAllMocks()
      jest.spyOn(ActiveCanvas, 'applyColorToImage').mockImplementation();
      jest.spyOn(ActiveCanvas, 'setCanvasTextureSize').mockImplementation();
      jest.spyOn(ActiveCanvas, 'fitImageToViewport').mockImplementation();
      sharedGraphicalTakeoffFacade.loadedDrawingId$ = of('drawing-id-1') as any;

      overlayImage = Object.assign(new fabric.Image(undefined), {
        width: 2048,
        height: 1024,
        bringToFront: jest.fn().mockName('overlayImage.bringToFront'),
        setCoords: jest.fn().mockName('overlayImage.setCoords'),
        calcTransformMatrix: jest.fn().mockName('overlayImage.calcTransformMatrix').mockReturnValue([1, 0, 0, 1, 0, 0]),
      });

      activeImage = { width: 4032, height: 2880 } as fabric.Image;

      (drawingCompareProcessor.getManualAlignImage as jest.Mock).mockResolvedValue(overlayImage);
      ActiveCanvas.backgroundCanvas.backgroundImage = activeImage;
    });

    it('should add the overlay image to the canvas and enable controlsAboveOverlay', async () => {
      const canvasManager = TestBed.inject(CanvasManager);
      await canvasManager.addManualAlignImageToCanvas('path/to/image.svg');

      expect(drawingCompareProcessor.getManualAlignImage).toHaveBeenCalledWith('path/to/image.svg');
      expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(overlayImage);
      expect(ActiveCanvas.canvas.controlsAboveOverlay).toBe(true);
    });

    it('should set canvas texture size using the background image and the overlay image', async () => {
      const canvasManager = TestBed.inject(CanvasManager);
      await canvasManager.addManualAlignImageToCanvas('path/to/image.svg');

      expect(ActiveCanvas.setCanvasTextureSize).toHaveBeenCalledWith([activeImage, overlayImage]);
    });

    it('should apply the revisedImageBackgroundColor as a color filter on the overlay image', async () => {
      const canvasManager = TestBed.inject(CanvasManager);
      await canvasManager.addManualAlignImageToCanvas('path/to/image.svg', '#012394', '#A10000');

      expect(ActiveCanvas.applyColorToImage).toHaveBeenCalledWith(overlayImage, '#012394');
    });

    it('should emit the provided originalImageBackgroundColor to the active overlay color subject', async () => {
      const canvasManager = TestBed.inject(CanvasManager);
      await canvasManager.addManualAlignImageToCanvas('path/to/image.svg', '#012394', '#FFFFFF');

      expect((canvasManager as any).activeOverlayColorSubject$.getValue()).toBe('#FFFFFF');
    });

    it('should emit the default overlay color when no originalImageBackgroundColor is provided', async () => {
      const canvasManager = TestBed.inject(CanvasManager);
      await canvasManager.addManualAlignImageToCanvas('path/to/image.svg', '#012394');

      expect((canvasManager as any).activeOverlayColorSubject$.getValue()).toBe('#A10000');
    });

    it('should bring overlay to front, update coords and set it as the active canvas object', async () => {
      const canvasManager = TestBed.inject(CanvasManager);
      await canvasManager.addManualAlignImageToCanvas('path/to/image.svg');

      expect(overlayImage.bringToFront).toHaveBeenCalled();
      expect(overlayImage.setCoords).toHaveBeenCalled();
      expect(ActiveCanvas.canvas.setActiveObject).toHaveBeenCalledWith(overlayImage);
    });

    it('should snapshot the initial transform and store the overlay as the manual align image', async () => {
      const initialTransform = [1, 0, 0, 1, 100, 200];
      (overlayImage.calcTransformMatrix as jest.Mock).mockReturnValue(initialTransform);

      const canvasManager = TestBed.inject(CanvasManager);
      await canvasManager.addManualAlignImageToCanvas('path/to/image.svg');

      expect((canvasManager as any).manualAlignInitialTransform).toBe(initialTransform);
      expect((canvasManager as any).manualAlignImage).toBe(overlayImage);
    });

    it('should trigger calculateCanvasViewPort on the facade', async () => {
      const canvasManager = TestBed.inject(CanvasManager);
      await canvasManager.addManualAlignImageToCanvas('path/to/image.svg');

      expect(sharedGraphicalTakeoffFacade.calculateCanvasViewPort).toHaveBeenCalled();
    });

    it('should fit the viewport to the overlay image when it is wider than the background image', async () => {
      overlayImage.width = 5000;
      activeImage.width = 4032;

      const canvasManager = TestBed.inject(CanvasManager);
      await canvasManager.addManualAlignImageToCanvas('path/to/image.svg');

      expect(ActiveCanvas.fitImageToViewport).toHaveBeenCalledWith(overlayImage);
      expect(ActiveCanvas.fitImageToViewport).not.toHaveBeenCalledWith(activeImage);
    });

    it('should fit the viewport to the background image when it is wider than the overlay image', async () => {
      overlayImage.width = 2048;
      activeImage.width = 4032;

      const canvasManager = TestBed.inject(CanvasManager);
      await canvasManager.addManualAlignImageToCanvas('path/to/image.svg');

      expect(ActiveCanvas.fitImageToViewport).toHaveBeenCalledWith(activeImage);
      expect(ActiveCanvas.fitImageToViewport).not.toHaveBeenCalledWith(overlayImage);
    });

    it('should request a canvas render after all operations', async () => {
      const canvasManager = TestBed.inject(CanvasManager);
      await canvasManager.addManualAlignImageToCanvas('path/to/image.svg');

      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should bind manual align keyboard events', async () => {
      const canvasManager = TestBed.inject(CanvasManager);
      await canvasManager.addManualAlignImageToCanvas('path/to/image.svg');

      expect(manualAlignKeyboardEventsHandler.bind).toHaveBeenCalled();
    });

    it('should enable listening to keyboard events after binding manual align keyboard handler', async () => {
      const canvasManager = TestBed.inject(CanvasManager);
      await canvasManager.addManualAlignImageToCanvas('path/to/image.svg');

      expect(keyboardEventsHandler.toggleListeningToKeyboardEvents).toHaveBeenCalledWith(true);
    });

    it('should bind manual-align transform events for moving rotating and scaling', async () => {
      const canvasManager = TestBed.inject(CanvasManager);
      await canvasManager.addManualAlignImageToCanvas('path/to/image.svg');

      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('object:moving', expect.any(Function));
      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('object:rotating', expect.any(Function));
      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('object:scaling', expect.any(Function));
    });

    it('should emit initial manual align transform after adding image', async () => {
      overlayImage.left = 650;
      overlayImage.top = 380;
      overlayImage.angle = 361;
      overlayImage.width = 200;
      overlayImage.height = 100;
      overlayImage.scaleX = 1.5;
      overlayImage.scaleY = 2;
      (ActiveCanvas.backgroundCanvas.getWidth as jest.Mock).mockReturnValue(1000);
      (ActiveCanvas.backgroundCanvas.getHeight as jest.Mock).mockReturnValue(500);

      const canvasManager = TestBed.inject(CanvasManager);
      await canvasManager.addManualAlignImageToCanvas('path/to/image.svg');

      expect((canvasManager as any).manualAlignTransformSubject$.getValue()).toEqual({
        offsetX: 150,
        offsetY: 130,
        rotation: 1,
        width: 300,
        height: 200,
      });
    });
  });

  describe('removeManualAlignImage()', () => {
    it('should unbind manual align keyboard events', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.removeManualAlignImage();

      expect(manualAlignKeyboardEventsHandler.unbind).toHaveBeenCalled();
    });

    it('should disable listening to keyboard events', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.removeManualAlignImage();

      expect(keyboardEventsHandler.toggleListeningToKeyboardEvents).toHaveBeenCalledWith(false);
    });

    it('should call unbind() before remove() and dispose() so no key:down event fires on a disposed image', () => {
      const callOrder: string[] = [];

      const manualAlignImage = Object.assign(new fabric.Image(undefined), {
        dispose: jest.fn().mockImplementation(() => callOrder.push('dispose')),
      });
      (ActiveCanvas.canvas.remove as jest.Mock).mockImplementation(() => callOrder.push('remove'));
      (manualAlignKeyboardEventsHandler.unbind as jest.Mock).mockImplementation(() => callOrder.push('unbind'));

      const canvasManager = TestBed.inject(CanvasManager);
      (canvasManager as any).manualAlignImage = manualAlignImage;

      canvasManager.removeManualAlignImage();

      expect(callOrder.indexOf('unbind')).toBeLessThan(callOrder.indexOf('remove'));
      expect(callOrder.indexOf('unbind')).toBeLessThan(callOrder.indexOf('dispose'));
    });

    it('should request a render on the canvas', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      canvasManager.removeManualAlignImage();

      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should remove and dispose the manual align image when one exists', () => {
      const manualAlignImage = Object.assign(new fabric.Image(undefined), {
        dispose: jest.fn().mockName('manualAlignImage.dispose'),
      });
      const canvasManager = TestBed.inject(CanvasManager);
      (canvasManager as any).manualAlignImage = manualAlignImage;

      canvasManager.removeManualAlignImage();

      expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(manualAlignImage);
      expect(manualAlignImage.dispose).toHaveBeenCalled();
      expect((canvasManager as any).manualAlignImage).toBeNull();
    });

    it('should unbind manual-align transform events when image exists', () => {
      const manualAlignImage = Object.assign(new fabric.Image(undefined), {
        dispose: jest.fn().mockName('manualAlignImage.dispose'),
      });
      const canvasManager = TestBed.inject(CanvasManager);
      (canvasManager as any).manualAlignImage = manualAlignImage;

      canvasManager.removeManualAlignImage();

      expect(ActiveCanvas.canvas.off).toHaveBeenCalledWith('object:moving', expect.any(Function));
      expect(ActiveCanvas.canvas.off).toHaveBeenCalledWith('object:rotating', expect.any(Function));
      expect(ActiveCanvas.canvas.off).toHaveBeenCalledWith('object:scaling', expect.any(Function));
    });

    it('should not attempt to remove or dispose when no manual align image exists', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      (canvasManager as any).manualAlignImage = null;

      canvasManager.removeManualAlignImage();

      expect(ActiveCanvas.canvas.remove).not.toHaveBeenCalled();
    });

    it('should reset the initial transform to null', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      (canvasManager as any).manualAlignInitialTransform = [1, 0, 0, 1, 100, 200];

      canvasManager.removeManualAlignImage();

      expect((canvasManager as any).manualAlignInitialTransform).toBeNull();
    });

    it('should emit null to the active overlay color subject', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      (canvasManager as any).activeOverlayColorSubject$.next('#A10000');

      canvasManager.removeManualAlignImage();

      expect((canvasManager as any).activeOverlayColorSubject$.getValue()).toBeNull();
    });

    it('should emit null to manual align transform subject when image is removed', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      (canvasManager as any).manualAlignTransformSubject$.next({
        offsetX: 1,
        offsetY: 2,
        rotation: 3,
        width: 4,
        height: 5,
      });

      canvasManager.removeManualAlignImage();

      expect((canvasManager as any).manualAlignTransformSubject$.getValue()).toBeNull();
    });
  });

  describe('setManualAlignImageDimensions()', () => {
    it('should return early when image width or height is missing', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      (canvasManager as any).manualAlignImage = { width: 0, height: 100, setCoords: jest.fn() };

      canvasManager.setManualAlignImageDimensions(100, 200);

      expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();
    });

    it('should scale image update coords and emit transform', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      const img = {
        width: 200,
        height: 100,
        left: 500,
        top: 250,
        angle: 0,
        scaleX: 1,
        scaleY: 1,
        setCoords: jest.fn(),
      };
      (canvasManager as any).manualAlignImage = img;
      (ActiveCanvas.backgroundCanvas.getWidth as jest.Mock).mockReturnValue(1000);
      (ActiveCanvas.backgroundCanvas.getHeight as jest.Mock).mockReturnValue(500);

      canvasManager.setManualAlignImageDimensions(300, 250);

      expect(img.scaleX).toBe(1.5);
      expect(img.scaleY).toBe(2.5);
      expect(img.setCoords).toHaveBeenCalled();
      expect((canvasManager as any).manualAlignTransformSubject$.getValue()).toEqual({
        offsetX: 0,
        offsetY: 0,
        rotation: 0,
        width: 300,
        height: 250,
      });
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
    });
  });

  describe('setManualAlignImageRotation()', () => {
    it('should return early when there is no manual align image', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      (canvasManager as any).manualAlignImage = null;

      canvasManager.setManualAlignImageRotation(15);

      expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();
    });

    it('should normalize rotation update coords and emit transform', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      const img = {
        width: 200,
        height: 100,
        left: 500,
        top: 250,
        angle: 0,
        scaleX: 1,
        scaleY: 1,
        setCoords: jest.fn(),
      };
      (canvasManager as any).manualAlignImage = img;
      (ActiveCanvas.backgroundCanvas.getWidth as jest.Mock).mockReturnValue(1000);
      (ActiveCanvas.backgroundCanvas.getHeight as jest.Mock).mockReturnValue(500);

      canvasManager.setManualAlignImageRotation(361);

      expect(img.angle).toBe(1);
      expect(img.setCoords).toHaveBeenCalled();
      expect((canvasManager as any).manualAlignTransformSubject$.getValue()).toEqual({
        offsetX: 0,
        offsetY: 0,
        rotation: 1,
        width: 200,
        height: 100,
      });
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
    });
  });

  describe('setCanvasBackgroundColor()', () => {
    it('should delegate to ActiveCanvas.setCanvasBackgroundColor with the given color', async () => {
      jest.spyOn(ActiveCanvas, 'setCanvasBackgroundColor').mockResolvedValue(true);
      (sharedGraphicalTakeoffFacade.whenCanvasManagerIsInitialized as jest.Mock).mockImplementation((callback) => {
        callback();
      });
      const canvasManager = TestBed.inject(CanvasManager);

      await canvasManager.setCanvasBackgroundColor('#123456');

      expect(ActiveCanvas.setCanvasBackgroundColor).toHaveBeenCalledWith('#123456');
    });
  });

  describe('computeManualAlignTransformMatrix()', () => {
    let overlayImage: fabric.Image;

    beforeEach(() => {
      overlayImage = Object.assign(new fabric.Image(undefined), {
        calcTransformMatrix: jest.fn().mockName('overlayImage.calcTransformMatrix').mockReturnValue([1, 0, 0, 1, 0, 0]),
      });
    });

    it('should return the identity matrix when no initial transform snapshot exists', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      (canvasManager as any).manualAlignInitialTransform = null;
      (canvasManager as any).manualAlignImage = overlayImage;

      const result = canvasManager.computeManualAlignTransformMatrix();

      expect(result).toEqual({ a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 });
    });

    it('should return the identity matrix when no manual align image exists', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      (canvasManager as any).manualAlignInitialTransform = [1, 0, 0, 1, 0, 0];
      (canvasManager as any).manualAlignImage = null;

      const result = canvasManager.computeManualAlignTransformMatrix();

      expect(result).toEqual({ a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 });
    });

    it('should return the identity matrix when the image has not moved from its initial position', () => {
      const transform = [1, 0, 0, 1, 100, 200];
      (overlayImage.calcTransformMatrix as jest.Mock).mockReturnValue(transform);

      jest.spyOn(fabric.util, 'invertTransform').mockReturnValue([1, 0, 0, 1, -100, -200] as any);
      jest.spyOn(fabric.util, 'multiplyTransformMatrices').mockReturnValue([1, 0, 0, 1, 0, 0] as any);

      const canvasManager = TestBed.inject(CanvasManager);
      (canvasManager as any).manualAlignInitialTransform = transform;
      (canvasManager as any).manualAlignImage = overlayImage;

      const result = canvasManager.computeManualAlignTransformMatrix();

      expect(result).toEqual({ a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 });
    });

    it('should compute the delta matrix relative to the initial transform', () => {
      const initialTransform = [1, 0, 0, 1, 100, 200];
      const currentTransform = [1, 0, 0, 1, 150, 250];
      const invertedInitial = [1, 0, 0, 1, -100, -200];
      const expectedDelta = [1, 0, 0, 1, 50, 50];

      (overlayImage.calcTransformMatrix as jest.Mock).mockReturnValue(currentTransform);
      jest.spyOn(fabric.util, 'invertTransform').mockReturnValue(invertedInitial as any);
      jest.spyOn(fabric.util, 'multiplyTransformMatrices').mockReturnValue(expectedDelta as any);

      const canvasManager = TestBed.inject(CanvasManager);
      (canvasManager as any).manualAlignInitialTransform = initialTransform;
      (canvasManager as any).manualAlignImage = overlayImage;

      const result = canvasManager.computeManualAlignTransformMatrix();

      expect(fabric.util.invertTransform).toHaveBeenCalledWith(initialTransform);
      expect(fabric.util.multiplyTransformMatrices).toHaveBeenCalledWith(invertedInitial, currentTransform);
      expect(result).toEqual({ a: 1, b: 0, c: 0, d: 1, tx: 50, ty: 50 });
    });

    it('should use the provided img argument instead of the stored manualAlignImage', () => {
      const customImage = Object.assign(new fabric.Image(undefined), {
        calcTransformMatrix: jest.fn().mockReturnValue([2, 0, 0, 2, 10, 20]),
      });
      const storedImage = Object.assign(new fabric.Image(undefined), {
        calcTransformMatrix: jest.fn().mockReturnValue([1, 0, 0, 1, 0, 0]),
      });
      const invertedInitial = [1, 0, 0, 1, 0, 0];
      const delta = [2, 0, 0, 2, 10, 20];
      jest.spyOn(fabric.util, 'invertTransform').mockReturnValue(invertedInitial as any);
      jest.spyOn(fabric.util, 'multiplyTransformMatrices').mockReturnValue(delta as any);

      const canvasManager = TestBed.inject(CanvasManager);
      (canvasManager as any).manualAlignInitialTransform = [1, 0, 0, 1, 0, 0];
      (canvasManager as any).manualAlignImage = storedImage;

      canvasManager.computeManualAlignTransformMatrix(customImage);

      expect(customImage.calcTransformMatrix).toHaveBeenCalled();
      expect(storedImage.calcTransformMatrix).not.toHaveBeenCalled();
    });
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
      const oldObjects = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(2, {
        groupId: 'og',
        extension: { takeoffId: 'tid1' },
      });
      const objects = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(2, {
        groupId: 'ng',
        extension: { takeoffId: 'tid1' },
      });
      const oldCanvasObjects = [oldObjects[0], oldObjects[1], oldObjects[2]];

      const canvasManager = TestBed.inject(CanvasManager);
      const canvasObjectsToAdd = JSON.parse(JSON.stringify(objects));

      // Wrap raw annotation objects into annotation group expected by loadAnnotations()
      const annotationGroups = <AnnotationGroup[]>[
        {
          id: objects[0].groupId || 'ng',
          drawingId: 'drawingId',
          annotations: objects as LengthTakeoffAnnotation[],
        },
      ];
      (fabricAnnotationConverter.fromAnnotationGroups as jest.Mock).mockReturnValue(canvasObjectsToAdd);

      (ActiveCanvas.canvas.getObjects as jest.Mock).mockReturnValue(oldCanvasObjects);
      (ActiveCanvas.canvas.getActiveObjects as jest.Mock).mockReturnValue([oldObjects[0]]);
      jest.spyOn(canvasManager, 'bindObjectDecorations');
      jest.spyOn(canvasManager, 'bindConnectedObjects');

      await canvasManager.loadAnnotations(annotationGroups);

      expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(...oldCanvasObjects);
      expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(...canvasObjectsToAdd);
      expect(ActiveCanvas.canvas.discardActiveObject).not.toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
      expect(canvasManager.bindConnectedObjects).toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.annotationGroupsLoaded).toHaveBeenCalled();
    });

    it('should load annotations on the canvas and select previously selected objects by id', async function () {
      const oldObjects = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(2, {
        groupId: 'og',
        extension: { takeoffId: 'tid1' },
      });
      const objects = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(2, {
        groupId: 'ng',
        extension: { takeoffId: 'tid1' },
      });
      const canvasObjects = [objects[0], objects[1], objects[2]];

      const canvasManager = TestBed.inject(CanvasManager);
      const canvasObjectsToAdd = JSON.parse(JSON.stringify(objects));

      const annotationGroups = <AnnotationGroup[]>[
        {
          id: objects[0].groupId || 'ng',
          drawingId: 'drawingId',
          annotations: objects as LengthTakeoffAnnotation[],
        },
      ];
      (fabricAnnotationConverter.fromAnnotationGroups as jest.Mock).mockReturnValue(canvasObjectsToAdd);

      (ActiveCanvas.canvas.getObjects as jest.Mock).mockReturnValue(canvasObjects);
      (ActiveCanvas.canvas.getActiveObjects as jest.Mock).mockReturnValue([oldObjects[0], oldObjects[1]]);
      jest.spyOn(canvasManager, 'bindObjectDecorations');
      jest.spyOn(canvasManager, 'bindConnectedObjects');

      const expectedActiveSelection = new fabric.ActiveSelection([objects[0], objects[1]], {
        canvas: ActiveCanvas.canvas,
      });

      await canvasManager.loadAnnotations(annotationGroups);

      expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(...canvasObjectsToAdd);
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
      expect(canvasManager.bindConnectedObjects).toHaveBeenCalled();

      expect(ActiveCanvas.canvas.discardActiveObject).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.setActiveObject).toHaveBeenCalledWith(expectedActiveSelection);
      expect(sharedGraphicalTakeoffFacade.annotationGroupsLoaded).toHaveBeenCalled();
    });

    it('should load annotations on the canvas and select only one previously selected object by id', async function () {
      const oldObjects = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(2, {
        groupId: 'og',
        extension: { takeoffId: 'tid1' },
      });
      const objects = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(2, {
        groupId: 'ng',
        extension: { takeoffId: 'tid1' },
      });
      const canvasObjects = [objects[0], objects[1], objects[2]];

      const canvasManager = TestBed.inject(CanvasManager);
      const canvasObjectsToAdd = JSON.parse(JSON.stringify(objects));

      const annotationGroups = <AnnotationGroup[]>[
        {
          id: objects[0].groupId || 'ng',
          drawingId: 'drawingId',
          annotations: objects as LengthTakeoffAnnotation[],
        },
      ];
      (fabricAnnotationConverter.fromAnnotationGroups as jest.Mock).mockReturnValue(canvasObjectsToAdd);

      (ActiveCanvas.canvas.getObjects as jest.Mock).mockReturnValue(canvasObjects);
      (ActiveCanvas.canvas.getActiveObjects as jest.Mock).mockReturnValue([oldObjects[0]]);
      jest.spyOn(canvasManager, 'bindObjectDecorations');
      jest.spyOn(canvasManager, 'bindConnectedObjects');

      await canvasManager.loadAnnotations(annotationGroups);

      expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(...canvasObjectsToAdd);
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
      expect(canvasManager.bindConnectedObjects).toHaveBeenCalled();

      expect(ActiveCanvas.canvas.discardActiveObject).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.setActiveObject).toHaveBeenCalledWith(objects[0]);
      expect(sharedGraphicalTakeoffFacade.annotationGroupsLoaded).toHaveBeenCalled();
    });

    it('should load polygon annotation on the canvas and select the previously selected polygon', async function () {
      const oldObjects: any[] = [AnnotationsHelper.generateAnnotationObjects.connectedPolygon()];
      const objects: any[] = [AnnotationsHelper.generateAnnotationObjects.connectedPolygon()];
      const canvasObjects = [objects[0]];

      const canvasManager = TestBed.inject(CanvasManager);
      const canvasObjectsToAdd = JSON.parse(JSON.stringify(objects));

      const annotationGroups = <AnnotationGroup[]>[
        {
          id: objects[0].groupId || 'polygon-group',
          drawingId: 'drawingId',
          annotations: objects,
        },
      ];
      (fabricAnnotationConverter.fromAnnotationGroups as jest.Mock).mockReturnValue(canvasObjectsToAdd);

      (ActiveCanvas.canvas.getObjects as jest.Mock).mockReturnValue(canvasObjects);
      (ActiveCanvas.canvas.getActiveObjects as jest.Mock).mockReturnValue([{ polygon: oldObjects[0] }]);
      jest.spyOn(canvasManager, 'bindObjectDecorations');
      jest.spyOn(canvasManager, 'bindConnectedObjects');

      await canvasManager.loadAnnotations(annotationGroups);

      expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(...canvasObjectsToAdd);
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
      expect(canvasManager.bindConnectedObjects).toHaveBeenCalled();

      expect(ActiveCanvas.canvas.discardActiveObject).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.setActiveObject).toHaveBeenCalledWith(objects[0]);
      expect(sharedGraphicalTakeoffFacade.annotationGroupsLoaded).toHaveBeenCalled();
    });

    it('should disable takeoffs when loading annotations if takeoffEditing is disabled', async function () {
      const oldObjects = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(2, {
        groupId: 'og',
        extension: { takeoffId: 'tid1' },
      });
      const objects = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(2, {
        groupId: 'ng',
        extension: { takeoffId: 'tid1' },
      });
      const oldCanvasObjects = [oldObjects[0], oldObjects[1], oldObjects[2]];

      const canvasManager = TestBed.inject(CanvasManager);
      const canvasObjectsToAdd = JSON.parse(JSON.stringify(objects));

      const annotationGroups = [
        {
          id: objects[0].groupId || 'ng',
          groupType: objects[0].groupType,
          drawingId: 'drawingId',
          annotations: objects,
        } as any,
      ];
      (fabricAnnotationConverter.fromAnnotationGroups as jest.Mock).mockReturnValue(canvasObjectsToAdd);

      ActiveCanvas.detached = true;
      jest.spyOn(sharedGraphicalTakeoffFacade, 'takeoffEditingDisabled').mockReturnValue(true);

      (ActiveCanvas.canvas.getObjects as jest.Mock).mockReturnValue(oldCanvasObjects);
      (ActiveCanvas.canvas.getActiveObjects as jest.Mock).mockReturnValue([oldObjects[0]]);
      jest.spyOn(canvasManager, 'bindObjectDecorations');
      jest.spyOn(canvasManager, 'bindConnectedObjects');
      jest.spyOn(canvasManager, 'disableAllTakeoffSelection');

      await canvasManager.loadAnnotations(annotationGroups);

      expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(...oldCanvasObjects);
      expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(...canvasObjectsToAdd);
      expect(ActiveCanvas.canvas.discardActiveObject).not.toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
      expect(canvasManager.bindConnectedObjects).toHaveBeenCalled();

      expect(utilities.clearSelection).toHaveBeenCalled();
      expect(canvasManager.disableAllTakeoffSelection).toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.annotationGroupsLoaded).toHaveBeenCalled();
    });

    it('should not call disableAllTakeoffSelection and disableSelectionByGroupType if takeoff editing is enabled and detached mode is not active', async function () {
      ActiveCanvas.detached = false;

      const oldObjects = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(2, {
        groupId: 'og',
        extension: { takeoffId: 'tid1' },
      });
      const objects = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(2, {
        groupId: 'ng',
        extension: { takeoffId: 'tid1' },
      });
      const oldCanvasObjects = [oldObjects[0], oldObjects[1], oldObjects[2]];

      const canvasManager = TestBed.inject(CanvasManager);
      const canvasObjectsToAdd = JSON.parse(JSON.stringify(objects));

      const annotationGroups = [
        {
          id: objects[0].groupId || 'ng',
          groupType: objects[0].groupType,
          drawingId: 'drawingId',
          annotations: objects,
        } as any,
      ];
      (fabricAnnotationConverter.fromAnnotationGroups as jest.Mock).mockReturnValue(canvasObjectsToAdd);

      ActiveCanvas.detached = false;
      jest.spyOn(sharedGraphicalTakeoffFacade, 'takeoffEditingDisabled').mockReturnValue(false);

      (ActiveCanvas.canvas.getObjects as jest.Mock).mockReturnValue(oldCanvasObjects);
      (ActiveCanvas.canvas.getActiveObjects as jest.Mock).mockReturnValue([oldObjects[0]]);
      jest.spyOn(canvasManager, 'bindObjectDecorations');
      jest.spyOn(canvasManager, 'bindConnectedObjects');
      jest.spyOn(canvasManager, 'disableAllTakeoffSelection');
      jest.spyOn(canvasManager, 'disableSelectionByGroupType');

      await canvasManager.loadAnnotations(annotationGroups);

      expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(...oldCanvasObjects);
      expect(ActiveCanvas.canvas.add).toHaveBeenCalledWith(...canvasObjectsToAdd);
      expect(ActiveCanvas.canvas.discardActiveObject).not.toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
      expect(canvasManager.bindConnectedObjects).toHaveBeenCalled();

      expect(canvasManager.disableAllTakeoffSelection).not.toHaveBeenCalled();
      expect(canvasManager.disableSelectionByGroupType).not.toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.annotationGroupsLoaded).toHaveBeenCalled();
    });

    it(`should set the workspaces position to 'Send To Back'`, async function () {
      const oldObjects = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(2, {
        groupId: 'og',
        extension: { takeoffId: 'tid1' },
      });
      (ActiveCanvas.canvas.getActiveObjects as jest.Mock).mockReturnValue([oldObjects[0]]);

      const workspaceGroup1 = {
        id: 'workspaceGroupId1',
        groupType: AnnotationGroupType.rectangularWorkspace,
        drawingId: 'drawingId',
        annotations: [
          {
            id: 'workspaceObjectId1',
            groupId: 'workspaceGroupId1',
            groupType: AnnotationGroupType.rectangularWorkspace,
            type: AnnotationType.rectangularWorkspace,
            drawingId: 'drawingId',
            styleId: null,
            layerId: null,
            left: 0,
            top: 0,
            width: 0,
            height: 0,
            ordinal: 0,
            version: 0,
          },
        ],
      } as any;

      const nonWorkspaceGroup = {
        id: 'regularGroupId',
        groupType: AnnotationGroupType.arrow,
        drawingId: 'drawingId',
        annotations: [
          {
            id: 'someObjectId',
            groupId: 'regularGroupId',
            groupType: AnnotationGroupType.arrow,
            type: AnnotationType.line,
            drawingId: 'drawingId',
            styleId: null,
            layerId: null,
            left: 0,
            top: 0,
            width: 0,
            height: 0,
            ordinal: 0,
            version: 0,
          },
        ],
      } as any;

      const workspaceGroup2 = {
        id: 'workspaceGroupId2',
        groupType: AnnotationGroupType.polygonWorkspace,
        drawingId: 'drawingId',
        annotations: [
          {
            id: 'workspaceObjectId2',
            groupId: 'workspaceGroupId2',
            groupType: AnnotationGroupType.polygonWorkspace,
            type: AnnotationType.polygonWorkspace,
            drawingId: 'drawingId',
            styleId: null,
            layerId: null,
            left: 0,
            top: 0,
            width: 0,
            height: 0,
            ordinal: 0,
            version: 0,
          },
        ],
      } as any;

      const annotationGroups = [workspaceGroup1, nonWorkspaceGroup, workspaceGroup2];

      const fabricObjects = [
        {
          id: 'workspaceObjectId1',
          groupId: 'workspaceGroupId1',
          groupType: AnnotationGroupType.rectangularWorkspace,
          type: AnnotationType.rectangularWorkspace,
          sendToBack: jest.fn(),
        } as any,
        {
          id: 'someObjectId',
          groupId: 'regularGroupId',
          groupType: AnnotationGroupType.arrow,
          type: AnnotationType.line,
          sendToBack: jest.fn(),
        } as any,
        {
          id: 'workspaceObjectId2',
          groupId: 'workspaceGroupId2',
          groupType: AnnotationGroupType.polygonWorkspace,
          type: AnnotationType.polygonWorkspace,
          sendToBack: jest.fn(),
        } as any,
      ];

      (fabricAnnotationConverter.fromAnnotationGroups as jest.Mock).mockReturnValue(fabricObjects);
      const ungrouped = [
        { id: 'workspaceObjectId1', groupId: 'workspaceGroupId1' },
        { id: 'someObjectId', groupId: 'regularGroupId' },
        { id: 'workspaceObjectId2', groupId: 'workspaceGroupId2' },
      ];

      const canvasManager = TestBed.inject(CanvasManager);
      jest.spyOn(canvasManager, 'bindConnectedObjects');
      jest.spyOn(canvasManager, 'bindObjectDecorations');

      await canvasManager.loadAnnotations(annotationGroups);

      expect(fabricObjects[0].sendToBack).toHaveBeenCalled();
      expect(fabricObjects[1].sendToBack).not.toHaveBeenCalled();
      expect(fabricObjects[2].sendToBack).toHaveBeenCalled();

      expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();
    });

    it('should activate the editing mode for sticky note on creation', async function () {
      const annotations = <Annotation[]>[
        <any>{
          id: 'stickyId',
          drawingId: 'drawingId',
          groupId: 'groupId-1',
          groupType: AnnotationGroupType.note,
          type: AnnotationGroupType.note,
          styleId: null,
          layerId: null,
          left: 0,
          top: 0,
          width: 0,
          height: 0,
          ordinal: 0,
          version: 0,
        },
      ];
      const annotationGroups = [
        {
          id: 'groupId-1',
          groupType: AnnotationGroupType.note,
          drawingId: 'drawingId',
          annotations,
        } as any,
      ];
      const oldObjects = <any[]>[
        {
          type: AnnotationGroupType.note,
          visible: true,
          groupId: 'groupId-1',
          groupType: AnnotationGroupType.note,
          id: 'stickyId',
          isEditing: true,
        },
      ];

      ActiveCanvas.detached = false;
      jest.spyOn(sharedGraphicalTakeoffFacade, 'takeoffEditingDisabled').mockReturnValue(false);

      const canvasManager = TestBed.inject(CanvasManager);
      (ActiveCanvas.canvas.getObjects as jest.Mock).mockReturnValue(oldObjects);
      (ActiveCanvas.canvas.getActiveObjects as jest.Mock).mockReturnValue(['stickyId']);
      jest.spyOn(canvasManager, 'bindObjectDecorations');
      jest.spyOn(canvasManager, 'bindConnectedObjects');
      jest.spyOn(canvasManager, 'disableAllTakeoffSelection');
      jest.spyOn(canvasManager, 'disableSelectionByGroupType');
      const fabricObjects = [
        {
          id: 'stickyId',
          groupId: 'groupId-1',
          groupType: AnnotationGroupType.note,
          type: AnnotationGroupType.note,
          enterEditing: jest.fn(),
          selectAll: jest.fn(),
        } as any,
      ];
      (fabricAnnotationConverter.fromAnnotationGroups as jest.Mock).mockReturnValue(fabricObjects);
      const enterEditingSpy = jest.spyOn(fabricObjects[0], 'enterEditing');
      const selectAllSpy = jest.spyOn(fabricObjects[0], 'selectAll');

      await canvasManager.loadAnnotations(annotationGroups);

      expect(enterEditingSpy).toHaveBeenCalledTimes(1);
      expect(selectAllSpy).toHaveBeenCalledTimes(1);
    });

    it('should not activate the editing mode for sticky note when it is not in editing', async function () {
      const annotations = <Annotation[]>[
        <any>{
          id: 'stickyId',
          drawingId: 'drawingId',
          groupId: 'groupId-1',
          groupType: AnnotationGroupType.note,
          type: AnnotationGroupType.note,
          styleId: null,
          layerId: null,
          left: 0,
          top: 0,
          width: 0,
          height: 0,
          ordinal: 0,
          version: 0,
        },
      ];

      const annotationGroups = <AnnotationGroup[]>[
        {
          id: 'groupId-1',

          drawingId: 'drawingId',
          annotations,
        },
      ];
      const oldObjects = <any[]>[
        {
          type: AnnotationGroupType.note,
          visible: true,
          groupId: 'groupId-1',
          groupType: AnnotationGroupType.note,
          id: 'stickyId',
          isEditing: false,
        },
      ];
      const fabricObjects = [
        {
          id: 'stickyId',
          groupId: 'groupId-1',
          groupType: AnnotationGroupType.note,
          type: AnnotationGroupType.note,
          enterEditing: jest.fn(),
          selectAll: jest.fn(),
        },
      ];

      ActiveCanvas.detached = false;
      jest.spyOn(sharedGraphicalTakeoffFacade, 'takeoffEditingDisabled').mockReturnValue(false);

      const canvasManager = TestBed.inject(CanvasManager);
      (fabricAnnotationConverter.fromAnnotationGroups as jest.Mock).mockReturnValue(fabricObjects);
      (ActiveCanvas.canvas.getObjects as jest.Mock).mockReturnValue(oldObjects);
      (ActiveCanvas.canvas.getActiveObjects as jest.Mock).mockReturnValue(['stickyId']);
      jest.spyOn(canvasManager, 'bindObjectDecorations');
      jest.spyOn(canvasManager, 'bindConnectedObjects');
      jest.spyOn(canvasManager, 'disableAllTakeoffSelection');
      jest.spyOn(canvasManager, 'disableSelectionByGroupType');
      const enterEditingSpy = jest.spyOn(fabricObjects[0], 'enterEditing');
      const selectAllSpy = jest.spyOn(fabricObjects[0], 'selectAll');

      await canvasManager.loadAnnotations(annotationGroups);

      expect(enterEditingSpy).not.toHaveBeenCalled();
      expect(selectAllSpy).not.toHaveBeenCalled();
    });

    it('should not activate the editing mode for sticky note when the note annotations are not displayed in canvas', async function () {
      const annotations = <Annotation[]>[
        <any>{
          id: 'stickyId',
          drawingId: 'drawingId',
          groupId: 'groupId-1',
          groupType: AnnotationGroupType.note,
          type: AnnotationGroupType.note,
          styleId: null,
          layerId: null,
          left: 0,
          top: 0,
          width: 0,
          height: 0,
          ordinal: 0,
          version: 0,
        },
      ];
      const annotationGroups = <AnnotationGroup[]>[
        {
          id: 'groupId-1',
          drawingId: 'drawingId',
          annotations,
        },
      ];
      const oldObjects = <any[]>[
        {
          type: AnnotationGroupType.note,
          visible: true,
          groupId: 'groupId-1',
          groupType: AnnotationGroupType.note,
          id: 'stickyId',
          isEditing: true,
        },
      ];
      const fabricObjects: FabricAnnotation[] = [];

      ActiveCanvas.detached = false;
      jest.spyOn(sharedGraphicalTakeoffFacade, 'takeoffEditingDisabled').mockReturnValue(false);

      const canvasManager = TestBed.inject(CanvasManager);
      (fabricAnnotationConverter.fromAnnotationGroups as jest.Mock).mockReturnValue(fabricObjects);
      (ActiveCanvas.canvas.getObjects as jest.Mock).mockReturnValue(oldObjects);
      (ActiveCanvas.canvas.getActiveObjects as jest.Mock).mockReturnValue(['stickyId']);
      jest.spyOn(canvasManager, 'bindObjectDecorations');
      jest.spyOn(canvasManager, 'bindConnectedObjects');
      jest.spyOn(canvasManager, 'disableAllTakeoffSelection');
      jest.spyOn(canvasManager, 'disableSelectionByGroupType');

      await canvasManager.loadAnnotations(annotationGroups);

      expect(sharedGraphicalTakeoffFacade.annotationGroupsLoaded).toHaveBeenCalled();
    });

    it('should NOT load annotations if drawing was NOT loaded (see scenario of HON-22361)', async () => {
      jest.useFakeTimers();

      const oldObjects = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(2, {
        groupId: 'og',
        extension: { takeoffId: 'tid1' },
      });
      const objects = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(2, {
        groupId: 'ng',
        extension: { takeoffId: 'tid1' },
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

      await jest.runAllTimersAsync();

      jest.spyOn(canvasManager, 'bindObjectDecorations').mockClear();
      jest.spyOn(canvasManager, 'bindConnectedObjects');

      const annotationGroups = [
        {
          id: objects[0].groupId || 'ng',
          drawingId: 'drawingId',
          annotations: objects as LengthTakeoffAnnotation[],
        } as LengthTakeoffAnnotationGroup,
      ];
      (fabricAnnotationConverter.fromAnnotationGroups as jest.Mock).mockReturnValue([]);
      await canvasManager.loadAnnotations(annotationGroups);

      await jest.runAllTimersAsync();

      expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(...oldCanvasObjects);
      expect(ActiveCanvas.requestRenderAll).toHaveBeenCalled();
      expect(ActiveCanvas.canvas.add).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.discardActiveObject).not.toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).not.toHaveBeenCalled();
      expect(canvasManager.bindConnectedObjects).not.toHaveBeenCalled();
      expect(sharedGraphicalTakeoffFacade.annotationGroupsLoaded).not.toHaveBeenCalled();

      jest.useRealTimers();
    });

    it('should not remove any review circles', async () => {
      const oldAnnotationObjects = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(2, {
        groupId: 'og',
        extension: { takeoffId: 'tid1' },
      });
      const oldReviewCircle = { id: 3, groupType: MiscFabricGroupType.reviewCircle } as FabricReviewCircle;
      const oldMissedSymbol = { id: 5, groupType: MiscFabricGroupType.autocountMissedSymbol } as FabricReviewCircle;

      const objects = AnnotationsHelper.generateFabricAnnotations_lengthTakeoff(2, {
        groupId: 'ng',
        extension: { takeoffId: 'tid1' },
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
      const annotationGroups2 = [
        {
          id: objects[0].groupId || 'ng',
          groupType: objects[0].groupType,
          drawingId: 'drawingId',
          annotations: objects,
        } as any,
      ];
      (fabricAnnotationConverter.fromAnnotationGroups as jest.Mock).mockReturnValue(
        JSON.parse(JSON.stringify(objects))
      );
      await canvasManager.loadAnnotations(annotationGroups2);

      expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(
        oldAnnotationObjects[0],
        oldAnnotationObjects[1],
        oldAnnotationObjects[2]
      );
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
      jest.clearAllMocks();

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
      jest.clearAllMocks();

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
