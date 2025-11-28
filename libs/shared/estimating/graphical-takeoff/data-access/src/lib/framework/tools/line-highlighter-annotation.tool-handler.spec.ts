import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationStylesApi } from '@hcworkspace/shared/estimating/annotation-styles/api';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { ActionType, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { CanvasTool, MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { Canvas } from 'fabric/fabric-impl';
import { MockService } from 'ng-mocks';
import ActiveMode from '../+state/active-mode';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import Constants from '../config/constants';
import { StyleConstants } from '../config/style-constants';
import AnnotationSaveProcessor from '../core/annotation-save-processor';
import Connection from '../core/connection';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { DisconnectUtils } from '../core/utilities.disconnect';
import { ObjectUtils } from '../core/utilities.object';
import { PolarUtils } from '../core/utilities.polar';
import { FabricAnnotationUtils } from '../utils/fabric-annotation-utils';
import { LineHighlighterAnnotationToolHandler } from './line-highlighter-annotation.tool-handler';

describe('LineHighlighterAnnotationToolHandler', () => {
  let tool: LineHighlighterAnnotationToolHandler;

  let annotationSaveProcessor: AnnotationSaveProcessor;
  let annotationStylesApi: AnnotationStylesApi;
  let canvas: Canvas;
  let connection: Connection;
  let fabricAnnotationUtils: FabricAnnotationUtils;
  let objectFactory: ObjectFactory;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let utilities: Utilities;

  beforeEach(() => {
    annotationStylesApi = MockService(AnnotationStylesApi, {
      get activeStyle() {
        return signal({} as Style);
      },
    });

    connection = MockService(Connection);
    spyOnAllFunctions(connection);

    annotationSaveProcessor = MockService(AnnotationSaveProcessor, {
      saveAnnotationObjects: jest
        .fn()
        .mockName('annotationSaveProcessor.saveAnnotationObjects')
        .mockImplementation((objects) => objects),
    });

    fabricAnnotationUtils = MockService(FabricAnnotationUtils, {
      setCurrentAnnotationGroup: jest.fn(),
    });

    objectFactory = MockService(ObjectFactory);
    spyOnAllFunctions(objectFactory);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasMode() {
        return signal(MODES.select);
      },
      get canvasTool() {
        return signal({ name: AnnotationGroupType.lineHighlighter } as CanvasTool);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    canvas = {
      add: jest.fn().mockName('canvas.add'),
      remove: jest.fn().mockName('canvas.remove'),
      getPointer: jest
        .fn()
        .mockName('canvas.requestRenderAll')
        .mockImplementation(() => ({ x: 37, y: 240 })),
      requestRenderAll: jest.fn().mockName('canvas.requestRenderAll'),
    } as any;

    connection.connect = jest.fn().mockImplementation((obj) => {
      obj.removeConnection = jest.fn().mockName('obj.removeConnection');
    });

    jest.spyOn(DisconnectUtils, 'isDisconnectActive').mockReturnValue(false);

    objectFactory.buildCircle = jest.fn().mockImplementation((options, left, top) =>
      Object.assign(
        {
          type: 'circle',
          left,
          top,
        },
        options
      )
    );
    jest.spyOn(objectFactory, 'buildLine').mockImplementation((options, [x1, y1, x2, y2]) =>
      Object.assign(
        {
          type: 'line',
          x1,
          y1,
          x2,
          y2,
          set: function (props) {
            return Object.assign(this, props);
          },
          setCoords: jest.fn().mockName('line.setCoords'),
        },
        options
      )
    );

    jest.spyOn(PolarUtils, 'isPolarActive').mockReturnValue(false);
    jest.spyOn(PolarUtils, 'getPointerOrPolarCoords').mockImplementation(() => ({ x: 137, y: 1240 }));

    jest.spyOn(ObjectUtils, 'generateGuid');

    ActiveMode.isPanning = false;

    tool = TestBed.configureTestingModule({
      providers: [
        { provide: AnnotationSaveProcessor, useValue: annotationSaveProcessor },
        { provide: AnnotationStylesApi, useValue: annotationStylesApi },
        { provide: Connection, useValue: connection },
        { provide: FabricAnnotationUtils, useValue: fabricAnnotationUtils },
        { provide: ObjectFactory, useValue: objectFactory },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: Utilities, useValue: utilities },
      ],
    }).inject(LineHighlighterAnnotationToolHandler);
    tool.initialize(canvas);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('onMouseUp', () => {
    let e: MouseEvent;

    describe('if main button (left click) was pressed', () => {
      beforeEach(() => {
        e = new MouseEvent('test');
      });

      it('if starting run, should build connected circle and line', () => {
        jest.spyOn(annotationStylesApi, 'activeStyle').mockReturnValue({
          highlighterWidth: 96,
          highlighterColor: 'pink',
        } as Style);
        ObjectUtils.generateGuid = jest.fn().mockReturnValue('newTestGuid');

        tool.onMouseUp({ e });

        const addedObjects = (canvas.add as jest.Mock).mock.calls.map((call) => call[0]);
        const circle1 = addedObjects[0];
        const line1 = addedObjects[1];

        expect(circle1).toEqual(
          expect.objectContaining({
            type: 'circle',
            left: 37,
            top: 240,
            groupId: 'newTestGuid',
            groupType: 'highlighterLine',
            lockScalingX: false,
            lockScalingY: false,
            ordinal: 1,
            circleStyle: 'circle',
            opacity: 0.01,
            strokeDashArray: null,
            detailScaleMultiplier: null,
            counted: false,
          })
        );
        expect(line1).toEqual(
          expect.objectContaining({
            type: 'line',
            x1: 37,
            y1: 240,
            x2: 37,
            y2: 240,
            groupId: 'newTestGuid',
            groupType: 'highlighterLine',
            lockScalingX: false,
            lockScalingY: false,
            ordinal: 2,
            circleStyle: 'circle',
            opacity: StyleConstants.STYLE_OPTIONS.highlighterOpacity,
            stroke: 'pink',
            strokeWidth: 96,
            strokeDashArray: null,
            detailScaleMultiplier: null,
            baseStroke: 'pink',
          })
        );
        expect(connection.connect).toHaveBeenCalledWith(circle1, [{ attach: 'start', line: line1 }]);
        expect(fabricAnnotationUtils.setCurrentAnnotationGroup).toHaveBeenCalledWith([]);
        expect(canvas.requestRenderAll).toHaveBeenCalled();

        (fabricAnnotationUtils.setCurrentAnnotationGroup as jest.Mock).mockClear();
        tool.onMouseUp({ e });

        const circle2 = (canvas.add as jest.Mock).mock.calls.map((call) => call[0])[2];
        expect(fabricAnnotationUtils.setCurrentAnnotationGroup).toHaveBeenCalledWith([circle1, line1, circle2]);
      });

      it(`should make use of ActiveTool.properties' strokeWidth and baseStroke if highlighter equivalents are not defined`, () => {
        jest.spyOn(annotationStylesApi, 'activeStyle').mockImplementation(
          signal({
            highlighterWidth: undefined,
            highlighterColor: undefined,
            strokeWidth: 77,
            lineColor: 'lavenderblush',
          } as Style)
        );

        tool.onMouseUp({ e });

        const addedObjects = (canvas.add as jest.Mock).mock.calls.map((call) => call[0]);
        const line = addedObjects[1];

        expect(line).toEqual(
          expect.objectContaining({
            stroke: 'lavenderblush',
            strokeWidth: 77,
            baseStroke: 'lavenderblush',
          })
        );
      });

      it('if run already started, should connect circle on end as well as start', () => {
        tool.onMouseUp({ e });
        tool.onMouseUp({ e });

        const addedObjects = (canvas.add as jest.Mock).mock.calls.map((call) => call[0]);
        const line1 = addedObjects[1];
        const circle2 = addedObjects[2];
        const line2 = addedObjects[3];

        expect(connection.connect).toHaveBeenCalledWith(circle2, [
          { attach: 'start', line: line2 },
          { attach: 'end', line: line1 },
        ]);
      });
    });

    describe('if secondary button (right click) was pressed', () => {
      beforeEach(() => {
        e = new MouseEvent('test', { button: 2 });
      });

      it('should do nothing', () => {
        tool.onMouseUp({ e });

        expect(ObjectUtils.generateGuid).not.toHaveBeenCalled();
        expect(objectFactory.buildCircle).not.toHaveBeenCalled();
        expect(objectFactory.buildLine).not.toHaveBeenCalled();
        expect(canvas.requestRenderAll).not.toHaveBeenCalled();
      });
    });
  });

  describe('onMouseMove', () => {
    describe('if run already started', () => {
      it('should set line x2 and y2 to pointer or polar coords', () => {
        const moveArg = { e: new MouseEvent('moveTest') };
        canvas.getPointer = jest.fn().mockReturnValue({ x: 66, y: 55 });
        PolarUtils.getPointerOrPolarCoords = jest.fn().mockReturnValue({ x: 11, y: 22 });

        tool.onMouseUp({ e: new MouseEvent('upTest') });
        tool.onMouseMove(moveArg);

        expect(PolarUtils.getPointerOrPolarCoords).toHaveBeenCalledWith(moveArg as any, 66, 55);

        const addedObjects = (canvas.add as jest.Mock).mock.calls.map((call) => call[0]);
        const line = addedObjects[1];

        expect(line).toEqual(
          expect.objectContaining({
            x2: 11,
            y2: 22,
          })
        );
        expect(line.setCoords).toHaveBeenCalled();

        expect(canvas.requestRenderAll).toHaveBeenCalled();
      });

      it('should hide line if disconnected', () => {
        DisconnectUtils.isDisconnectActive = jest.fn().mockReturnValue(true);

        tool.onMouseUp({ e: new MouseEvent('') });
        tool.onMouseMove({});

        const addedObjects = (canvas.add as jest.Mock).mock.calls.map((call) => call[0]);
        const line = addedObjects[1];

        expect(line).toEqual(
          expect.objectContaining({
            counted: false,
            length: 0,
            opacity: 0,
          })
        );
      });

      it('should count line if not disconnected', () => {
        DisconnectUtils.isDisconnectActive = jest.fn().mockReturnValue(false);

        tool.onMouseUp({ e: new MouseEvent('') });
        tool.onMouseMove({});

        const addedObjects = (canvas.add as jest.Mock).mock.calls.map((call) => call[0]);
        const line = addedObjects[1];

        expect(line).toEqual(
          expect.objectContaining({
            counted: true,
            opacity: StyleConstants.STYLE_OPTIONS.highlighterOpacity,
          })
        );
      });
    });

    it('if run did not already start, it should do nothing', () => {
      tool.onMouseMove({});

      expect(canvas.getPointer).not.toHaveBeenCalled();
      expect(canvas.requestRenderAll).not.toHaveBeenCalled();
    });
  });

  describe('onKeyDown', () => {
    beforeEach(() => {
      jest.spyOn(tool, 'cancelRun');
      jest.spyOn(tool, 'endRun');
    });

    it('should cancel run if key is escape', () => {
      tool.onKeyDown({ which: Constants.KEY_CODES.Escape });
      expect(tool.cancelRun).toHaveBeenCalledWith({ isExternal: true });
    });

    it('should end run if key is enter', () => {
      tool.onKeyDown({ which: Constants.KEY_CODES.Enter });
      expect(tool.endRun).toHaveBeenCalledWith();
    });

    it('should do nothing for other keys', () => {
      tool.onKeyDown({ which: 'unknown' });
      expect(tool.cancelRun).not.toHaveBeenCalled();
      expect(tool.endRun).not.toHaveBeenCalled();
    });
  });

  describe('endRun', () => {
    it('should save a valid run', () => {
      tool.onMouseUp({ e: new MouseEvent('upTest') });
      tool.onMouseUp({ e: new MouseEvent('upTest') });

      tool.endRun();

      const saveCall = (annotationSaveProcessor.saveAnnotationObjects as jest.Mock).mock.calls[0];
      const savedObjects = saveCall[0];
      const saveOptions = saveCall[1];

      expect(savedObjects.length).toBeGreaterThanOrEqual(3);
      const types = savedObjects.map((o) => o.type);
      expect(types.filter((t) => t === 'circle').length).toBeGreaterThanOrEqual(1);
      expect(types.filter((t) => t === 'line').length).toBeGreaterThanOrEqual(1);
      const groupIds = Array.from(new Set(savedObjects.map((o) => o.groupId)));
      expect(groupIds.length).toBe(1);
      savedObjects.forEach((o) => expect(o.groupType).toBe(AnnotationGroupType.lineHighlighter));
      expect(saveOptions).toEqual(
        expect.objectContaining({ isNew: true, notify: false, actionType: ActionType.createGroup })
      );
    });

    it('should not save if less than 2 points were placed', () => {
      tool.endRun();
      expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();

      tool.onMouseUp({ e: new MouseEvent('upTest') });
      tool.endRun();
      expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();
    });
  });

  describe('cancelRun', () => {
    it('should remove any added objects', () => {
      tool.onMouseUp({ e: new MouseEvent('upTest') });
      tool.onMouseUp({ e: new MouseEvent('upTest') });
      tool.onMouseUp({ e: new MouseEvent('upTest') });
      const addedObjects = (canvas.add as jest.Mock).mock.calls.map((call) => call[0]);

      tool.cancelRun({});

      expect(canvas.remove).toHaveBeenCalledWith(...addedObjects);
    });

    it('should reset current run', () => {
      // draw something so there is something to reset
      tool.onMouseUp({ e: new MouseEvent('upTest') });

      tool.cancelRun({});

      tool.onMouseUp({ e: new MouseEvent('upTest') });
      const connections = (connection.connect as jest.Mock).mock.lastCall[1];
      // if there is only one connection that means the run was correctly reset (previously drawn line was reset)
      expect(connections.length).toBe(1);
    });

    it('should reset active tool', () => {
      tool.cancelRun({});
      expect(sharedGraphicalTakeoffFacade.resetActiveTool).toHaveBeenCalled();
    });

    it(`should return cancel run callback data`, () => {
      const result = tool.cancelRun({ isExternal: true });
      expect(result).toEqual({ isExternal: true });
    });
  });

  describe('isActive', () => {
    it('should return true if active tool is highlighter line', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(
        signal({
          name: AnnotationGroupType.lineHighlighter,
        })
      );
      const result = tool.isActive();
      expect(result).toBe(true);
    });

    it('should return false if active tool is NOT highlighter line', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(signal(undefined));
      const result = tool.isActive();
      expect(result).toBe(false);
    });
  });
});
