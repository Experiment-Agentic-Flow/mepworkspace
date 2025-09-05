import { signal, WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { AutoRenameApi } from '@hcworkspace/shared/estimating/auto-rename/api';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { PatternSearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import {
  CanvasToolSource,
  MiscFabricGroupType,
  MODES,
  patternSearchToolName,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { SymbolPointsApi } from '@hcworkspace/shared/estimating/symbol-points/api';
import { SymbolPointContext, SymbolPointContextType } from '@hcworkspace/shared/estimating/symbol-points/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoService } from '@jsverse/transloco';
import { fabric } from 'fabric';
import { MepCanvas } from 'fabric/fabric-impl';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import AnnotationsHelper from '../../../../test/annotations/annotations-helper';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import { FABRIC_MOUSE_EVENT_BUTTONS } from '../config/constants';
import Calculate from '../core/calculate';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { PatternUtils } from '../core/utilities.pattern';
import WorkspaceUtil from '../core/utilities.workspace';
import { PatternSearchToolHandler } from './pattern-search.tool-handler';

describe('PatternSearchToolHandler', () => {
  let patternSearchTool: PatternSearchToolHandler;
  let translocoService: TranslocoService;
  let objectFactory: ObjectFactory;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let utilities: Utilities;
  let workspaceUtil: WorkspaceUtil;
  let patternUtils: PatternUtils;
  let calculate: Calculate;
  let autocountApi: AutocountApi;
  let autoRenameApi: AutoRenameApi;
  let drawingsApi: DrawingsApi;
  let symbolPointsApi: SymbolPointsApi;

  let canvas: MepCanvas;
  let rectangle: fabric.Rect;

  beforeEach(() => {
    ActiveCanvas.backgroundCanvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.foregroundCanvas = FabricCanvasMock.getCanvas();
    canvas = FabricCanvasMock.getCanvas();
    canvas.getPointer = jest.fn().mockReturnValue({ x: 10, y: 20 });

    calculate = MockService(Calculate);
    spyOnAllFunctions(calculate);
    jest.spyOn(Calculate, 'is90DegreesRotation').mockImplementation();
    jest.spyOn(Calculate, 'isPointInPolygon').mockImplementation();

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasMode() {
        return signal(MODES.select);
      },
      get canvasTool() {
        return signal(undefined);
      },
      get dpi() {
        return signal(96);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    workspaceUtil = MockService(WorkspaceUtil);
    spyOnAllFunctions(workspaceUtil);

    patternUtils = MockService(PatternUtils);
    spyOnAllFunctions(patternUtils);

    translocoService = MockService(TranslocoService);
    jest.spyOn(translocoService, 'translate').mockImplementation((key) => key as any);

    rectangle = AnnotationsHelper.generateAnnotationObject({
      aCoords: {
        tl: { x: 1051.25, y: -6.589999999999922 },
        bl: { x: 1051.25, y: 13.110000000000078 },
        br: { x: 1066.15, y: 13.110000000000078 },
        tr: { x: 1066.15, y: -6.589999999999922 },
      },
      type: 'rect',
      groupType: AnnotationGroupType.rectangle,
      width: 28.249553259265213,
      height: 52.58332685882988,
      left: 20,
      top: 20,
    }) as any;

    objectFactory = MockService(ObjectFactory);
    spyOnAllFunctions(objectFactory);
    jest.spyOn(objectFactory, 'buildRectangle').mockReturnValue(rectangle);

    ActiveMode.isPanning = false;

    symbolPointsApi = MockService(SymbolPointsApi, {
      activeContext: {
        set: jest.fn().mockName('symbolPointApi.activeContext.set') as any,
      } as WritableSignal<SymbolPointContext>,
    });
    spyOnAllFunctions(symbolPointsApi);

    autocountApi = MockService(AutocountApi, {
      definePrimarySearch: jest.fn(),
      defineSecondarySearch: jest.fn(),
      defineAISymbolRequest: jest.fn(),
    });
    spyOnAllFunctions(autocountApi);

    autoRenameApi = MockService(AutoRenameApi, { snapshotTaken: jest.fn() });
    spyOnAllFunctions(autoRenameApi);

    drawingsApi = MockService(DrawingsApi, {
      get selectedDrawing() {
        return signal(null);
      },
    });
    spyOnAllFunctions(drawingsApi);

    patternSearchTool = TestBed.configureTestingModule({
      providers: [
        { provide: Calculate, useValue: calculate },
        { provide: ObjectFactory, useValue: objectFactory },
        { provide: PatternUtils, useValue: patternUtils },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: TranslocoService, useValue: translocoService },
        { provide: Utilities, useValue: utilities },
        { provide: WorkspaceUtil, useValue: workspaceUtil },
        { provide: AutocountApi, useValue: autocountApi },
        { provide: AutoRenameApi, useValue: autoRenameApi },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: SymbolPointsApi, useValue: symbolPointsApi },
      ],
    }).inject(PatternSearchToolHandler);
    patternSearchTool.initialize(canvas);
  });

  describe('cancelRun', () => {
    it('should call Utilities.resetActiveTool', () => {
      patternSearchTool.cancelRun({ isExternal: false });

      expect(sharedGraphicalTakeoffFacade.resetActiveTool).toHaveBeenCalled();
    });
  });

  describe('onMouseUp', () => {
    beforeEach(() => {
      const backgroundImage = {
        calcACoords: jest
          .fn()
          .mockName('backgroundImage.calcACoords')
          .mockReturnValue({
            bl: { x: -411.5, y: 868.5 },
            br: { x: 711.5, y: 868.5 },
            tl: { x: -411.5, y: -718.5 },
            tr: { x: 711.5, y: -718.5 },
          }) as any,

        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
        angle: 90,
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;

      patternSearchTool.onMouseDown({
        button: FABRIC_MOUSE_EVENT_BUTTONS.left,
      });
    });

    it('should calculate pattern area', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(
        signal({
          name: patternSearchToolName,
          source: CanvasToolSource.autoCountSearch,
          secondarySearchArea: undefined,
        })
      );

      const coord = { x: 906.8932885381269, y: 3998.8774218347644 };
      calculate.getPatternCoordsFromCanvasCoords = jest.fn().mockReturnValue(coord);
      Calculate.is90DegreesRotation = jest.fn().mockReturnValue(false);
      patternSearchTool.onMouseUp({ button: 1 });

      //use real values to ensure that it works even with those high precisions
      const expectedArea: PatternSearchArea = {
        patternWidth: 44.139926967601895,
        patternHeight: 82.16144821692168,
        patternX: 906.8932885381269,
        patternY: 3998.8774218347644,
      };
      expect(autocountApi.definePrimarySearch).toHaveBeenCalled();
      const actualArea = jest.spyOn(autocountApi, 'definePrimarySearch').mock.lastCall[0];
      expect(actualArea.patternWidth).toBeCloseTo(expectedArea.patternWidth);
      expect(actualArea.patternHeight).toBeCloseTo(expectedArea.patternHeight);
      expect(actualArea.patternX).toBeCloseTo(expectedArea.patternX);
      expect(actualArea.patternY).toBeCloseTo(expectedArea.patternY);
    });

    it('should calculate pattern area with transpose width and height for 90 degrees rotation', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(
        signal({
          name: patternSearchToolName,
          source: CanvasToolSource.autoCountSearch,
          secondarySearchArea: undefined,
        })
      );

      const coord = { x: 906.8932885381269, y: 3998.8774218347644 };
      calculate.getPatternCoordsFromCanvasCoords = jest.fn().mockReturnValue(coord);
      Calculate.is90DegreesRotation = jest.fn().mockReturnValue(true);
      patternSearchTool.onMouseUp({ button: 1 });

      //use real values to ensure that it works even with those high precisions
      const expectedArea: PatternSearchArea = {
        patternHeight: 44.139926967601895,
        patternWidth: 82.16144821692168,
        patternX: 906.8932885381269,
        patternY: 3998.8774218347644,
      };
      expect(autocountApi.definePrimarySearch).toHaveBeenCalled();
      const actualArea = jest.spyOn(autocountApi, 'definePrimarySearch').mock.lastCall[0];
      expect(actualArea.patternWidth).toBeCloseTo(expectedArea.patternWidth);
      expect(actualArea.patternHeight).toBeCloseTo(expectedArea.patternHeight);
      expect(actualArea.patternX).toBeCloseTo(expectedArea.patternX);
      expect(actualArea.patternY).toBeCloseTo(expectedArea.patternY);
    });

    it('should include secondary area in pattern area for 90 degrees rotation', () => {
      const canvasObjects = [
        {
          id: 'someObjectId',
          groupType: MiscFabricGroupType.secondarySearchAreaRectangle,
          aCoords: {
            bl: { x: -225.33999999999997, y: -348.37999999999994 },
            br: { x: -150.29999999999998, y: -348.37999999999994 },
            tl: { x: -225.34, y: -390.7799999999999 },
            tr: { x: -150.3, y: -390.7799999999999 },
          },
        },
      ];
      ActiveCanvas.canvas.getObjects = jest.fn().mockReturnValue(canvasObjects);
      workspaceUtil.getWorkspaceForAnnotation = jest.fn().mockReturnValue(undefined);
      const workspacePoints = [
        { x: -224.04, y: -349.67999999999995 },
        { x: -151.6, y: -349.67999999999995 },
        { x: -224.04, y: -389.4799999999999 },
        { x: -151.6, y: -389.4799999999999 },
      ];
      patternUtils.buildSubRegionPoints = jest.fn().mockReturnValue(workspacePoints);
      const secondarySearchArea = {
        centerX: 906.89,
        centerY: 4027.37,
        height: 149.16,
        searchId: 'sid',
        width: 54.14,
        orientation: 90,
      };

      patternUtils.createSecondarySearchAreaRectangle = jest.fn().mockReturnValue(secondarySearchArea);
      Calculate.isPointInPolygon = jest.fn().mockReturnValue(true);

      const coord = { x: 906.8932885381269, y: 3998.8774218347644 };
      calculate.getPatternCoordsFromCanvasCoords = jest.fn().mockReturnValue(coord);
      const spyResetToolState = jest.spyOn<any, any>(patternSearchTool, 'resetToolState');
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(
        signal({
          name: patternSearchToolName,
          source: CanvasToolSource.autoCountSearch,
          secondarySearchArea,
        })
      );

      patternSearchTool.onMouseUp({ button: 1 });

      expect(autocountApi.defineSecondarySearch).toHaveBeenCalled();
      const actualArea = jest.spyOn(autocountApi, 'defineSecondarySearch').mock.lastCall[0];
      expect(actualArea.secondarySearchArea).toEqual(secondarySearchArea);
      expect(spyResetToolState).toHaveBeenCalled();
    });

    it('should include secondary area in pattern area for 45 degrees rotation', () => {
      const canvasObjects = [
        {
          id: 'someObjectId',
          groupType: MiscFabricGroupType.secondarySearchAreaRectangle,
          aCoords: {
            bl: { x: 210.8800173310355, y: -543.7386898087259 },
            br: { x: 263.94131019127406, y: -596.7999826689645 },
            tl: { x: 180.8986898087259, y: -573.7200173310355 },
            tr: { x: 233.95998266896441, y: -626.7813101912741 },
          },
        },
      ];
      ActiveCanvas.canvas.getObjects = jest.fn().mockReturnValue(canvasObjects);
      workspaceUtil.getWorkspaceForAnnotation = jest.fn().mockReturnValue(undefined);
      const workspacePoints = [
        { x: 210.8800173310355, y: -545.577167439811 },
        { x: 262.102832560189, y: -596.7999826689645 },
        { x: 182.73716743981092, y: -573.7200173310355 },
        { x: 233.95998266896441, y: -624.942832560189 },
      ];
      patternUtils.buildSubRegionPoints = jest.fn().mockReturnValue(workspacePoints);
      const secondarySearchArea = {
        centerX: 990.5,
        centerY: 2271.5,
        height: 60,
        orientation: 45,
        searchId: 'sid',
        width: 111,
      };

      patternUtils.createSecondarySearchAreaRectangle = jest.fn().mockReturnValue(secondarySearchArea);
      Calculate.isPointInPolygon = jest.fn().mockReturnValue(true);

      const coord = { x: 906.8932885381269, y: 3998.8774218347644 };
      calculate.getPatternCoordsFromCanvasCoords = jest.fn().mockReturnValue(coord);
      const spyResetToolState = jest.spyOn<any, any>(patternSearchTool, 'resetToolState');
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(
        signal({
          name: patternSearchToolName,
          source: CanvasToolSource.autoCountSearch,
          secondarySearchArea,
        })
      );

      patternSearchTool.onMouseUp({ button: 1 });

      expect(autocountApi.defineSecondarySearch).toHaveBeenCalled();
      const actualArea = jest.spyOn(autocountApi, 'defineSecondarySearch').mock.lastCall[0];
      expect(actualArea.secondarySearchArea).toEqual(secondarySearchArea);
      expect(spyResetToolState).toHaveBeenCalled();
    });

    it('should include secondary area in pattern area for 30 degrees rotation', () => {
      const canvasObjects = [
        {
          id: 'someObjectId',
          groupType: MiscFabricGroupType.secondarySearchAreaRectangle,
          aCoords: {
            bl: { x: 317.45, y: -113.51000000000002 },
            br: { x: 326.55, y: -113.51000000000002 },
            tl: { x: 317.45, y: -128.41000000000003 },
            tr: { x: 326.55, y: -128.41000000000003 },
          },
        },
      ];
      ActiveCanvas.canvas.getObjects = jest.fn().mockReturnValue(canvasObjects);
      workspaceUtil.getWorkspaceForAnnotation = jest.fn().mockReturnValue(undefined);
      const workspacePoints = [
        { x: 304.29247059158587, y: -76.31174892292583 },
        { x: 370.3875294084142, y: -114.47174892292585 },
        { x: 281.81247059158585, y: -115.24825107707417 },
        { x: 347.9075294084142, y: -153.4082510770742 },
      ];
      patternUtils.buildSubRegionPoints = jest.fn().mockReturnValue(workspacePoints);
      const secondarySearchArea = {
        centerX: 1152.5,
        centerY: 1536.5,
        height: 64,
        orientation: 30,
        searchId: 'sid',
        width: 113,
      };

      patternUtils.createSecondarySearchAreaRectangle = jest.fn().mockReturnValue(secondarySearchArea);
      Calculate.isPointInPolygon = jest.fn().mockReturnValue(true);

      const coord = { x: 906.8932885381269, y: 3998.8774218347644 };
      calculate.getPatternCoordsFromCanvasCoords = jest.fn().mockReturnValue(coord);
      const spyResetToolState = jest.spyOn<any, any>(patternSearchTool, 'resetToolState');
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(
        signal({
          name: patternSearchToolName,
          source: CanvasToolSource.autoCountSearch,
          secondarySearchArea,
        })
      );

      patternSearchTool.onMouseUp({ button: 1 });

      expect(autocountApi.defineSecondarySearch).toHaveBeenCalled();
      const actualArea = jest.spyOn(autocountApi, 'defineSecondarySearch').mock.lastCall[0];
      expect(actualArea.secondarySearchArea).toEqual(secondarySearchArea);
      expect(spyResetToolState).toHaveBeenCalled();
    });

    it('should set points in pattern area when pattern search area is over workspace', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(
        signal({
          name: patternSearchToolName,
          source: CanvasToolSource.autoCountSearch,
          secondarySearchArea: undefined,
        })
      );

      const workspace = AnnotationsHelper.generateRectangleWorkspace();
      workspaceUtil.getWorkspaceForAnnotation = jest.fn().mockReturnValue(workspace);

      const workspacePoints = [
        { x: 1, y: 2 },
        { x: 3, y: 4 },
        { x: 5, y: 6 },
        { x: 7, y: 8 },
      ];
      patternUtils.buildSubRegionPoints = jest.fn().mockReturnValue(workspacePoints);

      calculate.getPatternCoordsFromCanvasCoords = jest.fn().mockImplementation((x: number, y: number) => {
        return { x, y };
      });

      patternSearchTool.onMouseUp({ button: 1 });

      expect(autocountApi.definePrimarySearch).toHaveBeenCalled();
      const actualArea = jest.spyOn(autocountApi, 'definePrimarySearch').mock.lastCall[0];
      expect(actualArea.points).toEqual(workspacePoints);

      expect(workspaceUtil.getWorkspaceForAnnotation).toHaveBeenCalledWith(rectangle);
      expect(patternUtils.buildSubRegionPoints).toHaveBeenCalledWith(workspace);
      expect(calculate.getPatternCoordsFromCanvasCoords).toHaveBeenCalledTimes(workspacePoints.length + 1);
    });

    it('should include tool source property in args', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(
        signal({
          name: patternSearchToolName,
          source: CanvasToolSource.autoRenameDrawing,
        })
      );

      const coord = { x: 906.8932885381269, y: 3998.8774218347644 };
      calculate.getPatternCoordsFromCanvasCoords = jest.fn().mockReturnValue(coord);

      patternSearchTool.onMouseUp({ button: 1 });

      const patternArgs = jest.spyOn(autoRenameApi, 'snapshotTaken').mock.lastCall[0];

      expect(patternArgs.source).toEqual(CanvasToolSource.autoRenameDrawing);
    });

    [NaN, 0].forEach((value) =>
      it('should not invokePatternSearchArea for invalid coordinates', () => {
        const coord = { x: value, y: value };
        jest.spyOn(autoRenameApi, 'snapshotTaken').mockClear();
        calculate.getPatternCoordsFromCanvasCoords = jest.fn().mockReturnValue(coord);

        patternSearchTool.onMouseUp({ button: 1 });

        expect(autoRenameApi.snapshotTaken).not.toHaveBeenCalled();
      })
    );

    [NaN, 0].forEach((value) =>
      it('should clear canvas for invalid coordinates', () => {
        const coord = { x: value, y: value };
        calculate.getPatternCoordsFromCanvasCoords = jest.fn().mockReturnValue(coord);

        patternSearchTool.onMouseUp({ button: 1 });

        expect(canvas.clear).toHaveBeenCalled();
      })
    );

    [NaN, 0].forEach((value) =>
      it('should not reset tool canvas for invalid coordinates', () => {
        const coord = { x: value, y: value };
        calculate.getPatternCoordsFromCanvasCoords = jest.fn().mockReturnValue(coord);
        const spyResetToolState = jest.spyOn<any, any>(patternSearchTool, 'resetToolState');

        patternSearchTool.onMouseUp({ button: 1 });

        expect(spyResetToolState).not.toHaveBeenCalled();
      })
    );

    it('should set symbol point context to defining for custom symbol point', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(
        signal({
          name: patternSearchToolName,
          source: CanvasToolSource.customSymbolPoint,
          secondarySearchArea: undefined,
        })
      );

      const coord = { x: 906.8932885381269, y: 3998.8774218347644 };
      calculate.getPatternCoordsFromCanvasCoords = jest.fn().mockReturnValue(coord);

      const drawing = {
        pngPath: 'path/to/png',
        pdfPath: 'path/to/pdf',
        transformMatrix: null,
        rotation: null,
      } as Drawing;

      jest.spyOn(drawingsApi, 'selectedDrawing').mockImplementation(signal(drawing));

      patternSearchTool.onMouseUp({ button: 1 });

      const expectedArea: PatternSearchArea = {
        patternWidth: 44.139926967601895,
        patternHeight: 82.16144821692168,
        patternX: 906.8932885381269,
        patternY: 3998.8774218347644,
        points: [],
        secondarySearchArea: undefined,
        source: CanvasToolSource.customSymbolPoint,
      };

      expect(symbolPointsApi.activeContext.set).toHaveBeenCalledWith({
        type: SymbolPointContextType.defining,
        area: expectedArea,
        sourcePngUrl: drawing.pngPath,
        sourcePdfUrl: drawing.pdfPath,
      });
    });

    it('should not set symbol point context if drawing has no pngPath', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(
        signal({
          name: patternSearchToolName,
          source: CanvasToolSource.customSymbolPoint,
          secondarySearchArea: undefined,
        })
      );

      const coord = { x: 906.8932885381269, y: 3998.8774218347644 };
      calculate.getPatternCoordsFromCanvasCoords = jest.fn().mockReturnValue(coord);

      const drawing = {
        pngPath: null,
        pdfPath: 'path/to/pdf',
        transformMatrix: null,
        rotation: null,
      } as Drawing;

      jest.spyOn(drawingsApi, 'selectedDrawing').mockImplementation(signal(drawing));

      patternSearchTool.onMouseUp({ button: 1 });

      expect(symbolPointsApi.activeContext.set).not.toHaveBeenCalled();
    });

    it('should not set symbol point context if drawing has no pdfPath and has transformMatrix or rotation', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(
        signal({
          name: patternSearchToolName,
          source: CanvasToolSource.customSymbolPoint,
          secondarySearchArea: undefined,
        })
      );

      const coord = { x: 906.8932885381269, y: 3998.8774218347644 };
      calculate.getPatternCoordsFromCanvasCoords = jest.fn().mockReturnValue(coord);

      const drawing = {
        id: 'draw_123',
        pngPath: 'path/to/png',
        pdfPath: null,
        transformMatrix: { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 },
        rotation: 90,
      } as Drawing;

      jest.spyOn(drawingsApi, 'selectedDrawing').mockImplementation(signal(drawing));

      patternSearchTool.onMouseUp({ button: 1 });

      expect(symbolPointsApi.activeContext.set).toHaveBeenCalledWith({
        type: SymbolPointContextType.defining,
        area: {
          patternWidth: 44.139926967601895,
          patternHeight: 82.16144821692168,
          patternX: 906.8932885381269,
          patternY: 3998.8774218347644,
          points: [],
          secondarySearchArea: undefined,
          source: CanvasToolSource.customSymbolPoint,
        },
        sourcePngUrl: drawing.pngPath,
        sourcePdfUrl: undefined,
      });
    });

    it('should activate pattern search tool with ai symbol request source', () => {
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
        .mockImplementation(signal({ name: patternSearchToolName, source: CanvasToolSource.aiSymbolRequest }));

      const coord = { x: 906.8932885381269, y: 3998.8774218347644 };
      calculate.getPatternCoordsFromCanvasCoords = jest.fn().mockReturnValue(coord);

      patternSearchTool.onMouseUp({ button: 1 });

      const patternSearchArea: PatternSearchArea = {
        patternWidth: 44.139926967601895,
        patternHeight: 82.16144821692168,
        patternX: 906.8932885381269,
        patternY: 3998.8774218347644,
        points: [],
        secondarySearchArea: undefined,
        source: CanvasToolSource.aiSymbolRequest,
      };
      expect(autocountApi.defineAISymbolRequest).toHaveBeenCalledExactlyOnceWith(patternSearchArea);
    });
  });
});
