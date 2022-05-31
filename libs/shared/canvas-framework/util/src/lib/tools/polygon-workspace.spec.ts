import { ScaleType } from '@hcworkspace/data-models/estimate-models';
import { AnnotationsConstants, ObjectUtils } from '@hcworkspace/shared/annotations/util';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/canvas-framework/model';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import Config from '../config/config';
import Constants, { MODES } from '../config/constants';
import Calculate from '../core/calculate';
import CallbackHandler from '../core/callback-handler';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { PolarUtils } from '../core/utilities.polar';
import WorkspaceUtil from '../core/utilities.workspace';
import { FabricExtensionsPolyVertex } from '../extensions/fabric.extensions.poly-vertex';
import { PolygonWorkspaceTool } from './polygon-workspace';

describe('PolygonWorkspaceTool', () => {
  let polygonWorkspaceTool: PolygonWorkspaceTool;
  let utilities: Utilities;
  let workspaceUtil: WorkspaceUtil;
  let spyResults: any;
  let event: any;

  const points = [
    { x: 10, y: 10 },
    { x: 5, y: 10 },
    { x: 5, y: 20 },
  ];

  beforeEach(() => {
    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    workspaceUtil = MockService(WorkspaceUtil);
    polygonWorkspaceTool = new PolygonWorkspaceTool(utilities, workspaceUtil);
    const proto = Object.getPrototypeOf(polygonWorkspaceTool);
    spyOn(proto, 'endWorkspaceRun');

    spyResults = {
      ActiveCanvas: {
        canvas: {
          getPointer: {
            x: 2,
            y: 3,
          },
        },
      },
      PolarUtils: {
        isPolarActive: false,
        getPointerOrPolarCoords: { x: 10, y: 20 },
      },
      workspaceUtil: {
        getDetailScale: {},
      },
    };

    event = { e: new MouseEvent('test') };

    FabricExtensionsPolyVertex.initialize();

    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    polygonWorkspaceTool.initialize(ActiveCanvas.canvas);
    
    ActiveTool.setDefaultTool();
    ActiveMode.mode.name = MODES.select;
    ActiveTool.tool.name = AnnotationsConstants.GROUP_TYPE.polygonWorkspace;
    
    (ActiveCanvas.canvas.getPointer as jasmine.Spy).and.callFake(() => spyResults.ActiveCanvas.canvas.getPointer);

    CallbackHandler.invoke = () => {};
    spyOn(CallbackHandler, 'invoke');

    spyOn(Calculate, 'getLineLength').and.returnValue(17.32);
    spyOn(Calculate, 'getLineCenterPoint').and.returnValue({ x: 20, y: 16 });

    spyOn(ObjectFactory, 'buildPolygonWorkspace').and.callFake((options, points) =>
      Object.assign(
        {
          type: AnnotationsConstants.GROUP_TYPE.polygonWorkspace,
          groupType: AnnotationsConstants.GROUP_TYPE.polygonWorkspace,
          points: points,
          setCoords: jasmine.createSpy('obj.setCoords'),
        },
        options
      )
    );

    spyOn(ObjectFactory, 'buildLine').and.callThrough();
    spyOn(ObjectFactory, 'buildPolyVertex').and.callThrough();

    spyOn(ObjectUtils, 'generateGuid').and.returnValue('newTestGuid');
    spyOn(ObjectUtils, 'destroy');

    spyOn(PolarUtils, 'getPointerOrPolarCoords').and.callFake(() => spyResults.PolarUtils.getPointerOrPolarCoords);
    spyOn(PolarUtils, 'isPolarActive').and.callFake(() => spyResults.PolarUtils.isPolarActive);

    spyOn(Utilities, 'resetActiveTool');
    spyOn(workspaceUtil, 'getDetailScale').and.callFake(() => spyResults.workspaceUtil.getDetailScale);
  });

  afterEach(() => {
    Config.DRAWINGSCALE.scaleType = ScaleType.NoScale;
    Config.SCALEMULTIPLIER = 1;
  });
 
  describe('isActive', () => {
    it('should return true if active tool is polygonWorkspace', () => {
      ActiveTool.tool.name = AnnotationsConstants.GROUP_TYPE.polygonWorkspace;
      const result = polygonWorkspaceTool.isActive();
      expect(result).toBe(true);
    });

    it('should return false if active tool is NOT polygonWorkspace', () => {
      ActiveTool.tool.name = 'not_' + AnnotationsConstants.GROUP_TYPE.polygonWorkspace;
      const result = polygonWorkspaceTool.isActive();
      expect(result).toBe(false);
    });
  });

  describe('onMouseUp()', () => {
    it('should create the polyVertex and line controls', () => {
      spyResults.ActiveCanvas.canvas.getPointer = points[0];

      polygonWorkspaceTool.onMouseUp(event);

      const vertex = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all()[0].args[0];
      const line = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all()[1].args[0];

      expect(vertex).not.toBeNull();
      expect(line).not.toBeNull();

      expect(vertex.type).toEqual('polyVertex');
      expect(line.type).toEqual('line');
    });

    it('should create the polyVertex and line controls on polar mode', () => {
      spyResults.PolarUtils.isPolarActive = true;

      // draw the first point and line
      const firstPoint = { x: 12, y: 45 };
      spyResults.ActiveCanvas.canvas.getPointer = firstPoint;
      polygonWorkspaceTool.onMouseUp(event);

      // move to new point and set polar point
      const polarPoint = { x: 112, y: 245 };
      const movedPoint = { x: 212, y: 345 };
      spyResults.PolarUtils.getPointerOrPolarCoords = polarPoint;
      spyResults.ActiveCanvas.canvas.getPointer = movedPoint;

      polygonWorkspaceTool.onMouseMove(event);

      // fire mouseUp event in other point
      const mouseUpPoint = { x: 123, y: 456 };
      spyResults.ActiveCanvas.canvas.getPointer = mouseUpPoint;
      polygonWorkspaceTool.onMouseUp(event);

      const addCanvasCallCount = (ActiveCanvas.canvas.add as jasmine.Spy).calls.count();

      const latestVertex = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all()[addCanvasCallCount - 2].args[0];
      const latestLine = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all()[addCanvasCallCount - 1].args[0];

      expect(latestVertex).not.toBeNull();
      expect(latestLine).not.toBeNull();

      expect(latestVertex.type).toEqual('polyVertex');
      expect(latestLine.type).toEqual('line');

      expect(latestLine.x2).toEqual(polarPoint.x);
      expect(latestLine.y2).toEqual(polarPoint.y);

      expect(latestVertex.left).toEqual(polarPoint.x);
      expect(latestVertex.top).toEqual(polarPoint.y);
    });

    it('should create the polyVertex and line controls with detail scale', () => {
      const mockDetailScale = {
        workspaceId: 'workspaceId',
        detailScaleMultiplier: 4.2,
      };
      spyResults.workspaceUtil.getDetailScale = mockDetailScale;

      polygonWorkspaceTool.onMouseUp(event);

      const vertex = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all()[0].args[0];
      const line = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all()[1].args[0];

      expect(vertex.workspaceId).toEqual(mockDetailScale.workspaceId);
      expect(vertex.detailScaleMultiplier).toEqual(mockDetailScale.detailScaleMultiplier);
      expect(line.workspaceId).toEqual(mockDetailScale.workspaceId);
      expect(line.detailScaleMultiplier).toEqual(mockDetailScale.detailScaleMultiplier);
    });
  
    it('should do nothing when panMode is active', () => {
      event = new MouseEvent('test', { button: 2 });
      ActiveMode.mode.name = MODES.pan
      polygonWorkspaceTool.onMouseUp({ e: event });

      expect(ObjectUtils.generateGuid).not.toHaveBeenCalled();
    });
  });

  describe('onMouseMove()', () => {
    it('if mouse down was not handled before, it should do nothing', () => {
      polygonWorkspaceTool.onMouseMove(event);

      expect(ActiveCanvas.canvas.remove).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.add).not.toHaveBeenCalled();
      expect(PolarUtils.getPointerOrPolarCoords).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();
    });

    it('should set the x2, y2 coords for line on polar mode or not', () => {
      const firstPoint = points[0];
      spyResults.ActiveCanvas.canvas.getPointer = firstPoint;

      polygonWorkspaceTool.onMouseUp(event);

      const line = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all()[1].args[0];

      expect(line.x1).toBe(firstPoint.x);
      expect(line.x2).toBe(firstPoint.x);
      expect(line.y1).toBe(firstPoint.y);
      expect(line.y2).toBe(firstPoint.y);

      // move mouse to second point
      const secondPoint = points[1];
      spyResults.PolarUtils.getPointerOrPolarCoords = secondPoint;
      polygonWorkspaceTool.onMouseMove(event);

      expect(line.x2).toBe(secondPoint.x);
      expect(line.y2).toBe(secondPoint.y);

      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
    });

    it(`should display length decoration without detailScaleMultiplier when drawing scale is not ${ScaleType.NoScale}`, () => {
      Config.DRAWINGSCALE.scaleType = ScaleType.Metric;
      Config.SCALEMULTIPLIER = 1;

      polygonWorkspaceTool.onMouseUp(event);
      polygonWorkspaceTool.onMouseMove(event);

      expect(ActiveCanvas.line1Text).toEqual(
        jasmine.objectContaining({
          left: 20,
          top: 16,
          text: 17.32 + Config.DRAWINGSCALE.drawingUoM.abbreviation,
        })
      );
      expect(ActiveCanvas.canvas.remove).toHaveBeenCalled();
      expect(ActiveCanvas.canvas.add).toHaveBeenCalled();
    });

    it(`should display length decoration with detailScaleMultiplier when drawing scale is not ${ScaleType.NoScale}`, () => {
      Config.DRAWINGSCALE.scaleType = ScaleType.Metric;

      const mockDetailScale = {
        workspaceId: 'workspaceId',
        detailScaleMultiplier: 5.7,
      };
      spyResults.workspaceUtil.getDetailScale = mockDetailScale;

      polygonWorkspaceTool.onMouseUp(event);
      polygonWorkspaceTool.onMouseMove(event);

      expect(ActiveCanvas.line1Text).toEqual(
        jasmine.objectContaining({
          left: 20,
          top: 16,
          text:
            (17.32 * mockDetailScale.detailScaleMultiplier).toFixed(2) + Config.DRAWINGSCALE.drawingUoM.abbreviation,
        })
      );
      expect(ActiveCanvas.canvas.remove).toHaveBeenCalled();
      expect(ActiveCanvas.canvas.add).toHaveBeenCalled();
    });
  });

  describe('onKeyDown()', () => {
    beforeEach(() => {
      spyOn(polygonWorkspaceTool, 'cancelRun');
      spyOn(polygonWorkspaceTool, 'endRun');
    });

    it('should cancel run if key is Escape', () => {
      polygonWorkspaceTool.onKeyDown({ which: Constants.KEY_CODES.Escape });
      expect(polygonWorkspaceTool.cancelRun).toHaveBeenCalledWith({ isExternal: false });
    });

    it('should end run if key is Enter', () => {
      polygonWorkspaceTool.onKeyDown({ which: Constants.KEY_CODES.Enter });
      expect(polygonWorkspaceTool.endRun).toHaveBeenCalledWith();
    });

    it('should do nothing for other keys', () => {
      polygonWorkspaceTool.onKeyDown({ which: 'unknown' });

      expect(polygonWorkspaceTool.endRun).not.toHaveBeenCalled();
      expect(polygonWorkspaceTool.cancelRun).not.toHaveBeenCalled();
    });
  });

  describe('endRun()', () => {
    it('should do nothing if are not minimum 3 point and 2 lines', () => {
      polygonWorkspaceTool.onMouseUp(event);

      polygonWorkspaceTool.endRun();

      expect(ObjectFactory.buildPolygonWorkspace).not.toHaveBeenCalled();
      expect(utilities.setObjectSpecialStyle).not.toHaveBeenCalled();
    });

    it('should build polygon workspace', () => {
      spyResults.ActiveCanvas.canvas.getPointer = points[0];
      polygonWorkspaceTool.onMouseUp(event);

      spyResults.ActiveCanvas.canvas.getPointer = points[1];
      polygonWorkspaceTool.onMouseUp(event);

      spyResults.ActiveCanvas.canvas.getPointer = points[2];
      polygonWorkspaceTool.onMouseUp(event);

      const objectsToRemove = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all().map((call) => call.args[0]);

      polygonWorkspaceTool.endRun();

      expect(utilities.setObjectSpecialStyle).toHaveBeenCalled();

      expect(ObjectFactory.buildPolygonWorkspace).toHaveBeenCalledWith(
        {
          baseFill: '#084a91',
          baseStroke: '#084a91',
          baseVertexStroke: '#084a91',
          detailScaleMultiplier: undefined,
          fontFamily: 'Helvetica',
          fontSize: 20,
          fontWeight: 'normal',
          groupId: 'newTestGuid',
          groupType: AnnotationsConstants.GROUP_TYPE.polygonWorkspace,
          label: 'Polygon Workspace',
          stroke: '#084a91',
          strokeDashArray: [0, 0],
          workspaceId: undefined,
        },
        points
      );

      const polygonWorkspace = (ActiveCanvas.canvas.add as jasmine.Spy).calls.mostRecent().args[0];
      expect(polygonWorkspace).toEqual(
        jasmine.objectContaining({
          type: AnnotationsConstants.GROUP_TYPE.polygonWorkspace,
          groupType: AnnotationsConstants.GROUP_TYPE.polygonWorkspace,
          points: points,

          baseFill: '#084a91',
          baseStroke: '#084a91',
          baseVertexStroke: '#084a91',
          detailScaleMultiplier: undefined,
          fontFamily: 'Helvetica',
          fontSize: 20,
          fontWeight: 'normal',
          groupId: 'newTestGuid',
          label: 'Polygon Workspace',
          stroke: '#084a91',
          strokeDashArray: [0, 0],
          workspaceId: undefined,
        })
      );

      expect(Object.getPrototypeOf(polygonWorkspaceTool).endWorkspaceRun).toHaveBeenCalledWith(polygonWorkspace);
      expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(...objectsToRemove);
    });
  });

  describe('cancelRun()', () => {
    it('should remove pending objects', () => {
      polygonWorkspaceTool.onMouseUp(event);
      polygonWorkspaceTool.onMouseUp(event);

      const objectsToRemove = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all().map((call) => call.args[0]);

      polygonWorkspaceTool.cancelRun({});

      expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(...objectsToRemove);
      expect(ActiveCanvas.canvas.remove).toHaveBeenCalledWith(ActiveCanvas.line1Text);
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();

      expect(ActiveRun.inProgress).toBeFalsy();

      expect(CallbackHandler.invoke).toHaveBeenCalledWith({
        name: CANVAS_CALLBACK_NAME.cancelRunCallBack,
        type: 'notify',
        data: { isExternal: undefined, groupId: 'newTestGuid' },
      });
    });
  });
});
