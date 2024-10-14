import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationStylesApi } from '@hcworkspace/shared/estimating/annotation-styles/api';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { CanvasTool, MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Canvas } from 'fabric/fabric-impl';
import { MockService } from 'ng-mocks';
import ActiveMode from '../+state/active-mode';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import Constants from '../config/constants';
import { StyleConstants } from '../config/style-constants';
import CallbackInvoker from '../core/callback-invoker';
import Connection from '../core/connection';
import DataSerializer from '../core/data-serializer';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { DisconnectUtils } from '../core/utilities.disconnect';
import { ObjectUtils } from '../core/utilities.object';
import { PolarUtils } from '../core/utilities.polar';
import { LineHighlighterAnnotationToolHandler } from './line-highlighter-annotation.tool-handler';

describe('LineHighlighterAnnotationToolHandler', () => {
  let tool: LineHighlighterAnnotationToolHandler;

  let annotationStylesApi: AnnotationStylesApi;
  let connection: Connection;
  let canvas: Canvas;
  let dataSerializer: DataSerializer;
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

    dataSerializer = MockService(DataSerializer);
    spyOnAllFunctions(dataSerializer);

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
      add: jasmine.createSpy('canvas.add'),
      remove: jasmine.createSpy('canvas.remove'),
      getPointer: jasmine.createSpy('canvas.requestRenderAll').and.callFake(() => ({ x: 37, y: 240 })),
      requestRenderAll: jasmine.createSpy('canvas.requestRenderAll'),
    } as any;

    CallbackInvoker.invoke = () => {};
    spyOn(CallbackInvoker, 'invoke');
    spyOn(CallbackInvoker, 'invokeCancelRunCallback');

    (connection.connect as jasmine.Spy).and.callFake((obj) => {
      obj.removeConnection = jasmine.createSpy('obj.removeConnection');
    });

    spyOn(DisconnectUtils, 'isDisconnectActive').and.returnValue(false);

    (objectFactory.buildCircle as jasmine.Spy).and.callFake((options, left, top) =>
      Object.assign(
        {
          type: 'circle',
          left,
          top,
        },
        options
      )
    );
    (objectFactory.buildLine as jasmine.Spy).and.callFake((options, [x1, y1, x2, y2]) =>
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
          setCoords: jasmine.createSpy('line.setCoords'),
        },
        options
      )
    );

    spyOn(PolarUtils, 'isPolarActive').and.returnValue(false);
    spyOn(PolarUtils, 'getPointerOrPolarCoords').and.callFake(() => ({ x: 137, y: 1240 }));

    spyOn(ObjectUtils, 'generateGuid');

    ActiveMode.isPanning = false;

    tool = TestBed.configureTestingModule({
      providers: [
        { provide: AnnotationStylesApi, useValue: annotationStylesApi },
        { provide: Connection, useValue: connection },
        { provide: DataSerializer, useValue: dataSerializer },
        { provide: ObjectFactory, useValue: objectFactory },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: Utilities, useValue: utilities },
      ],
    }).inject(LineHighlighterAnnotationToolHandler);
    tool.initialize(canvas);
  });

  describe('onMouseUp', () => {
    let e: MouseEvent;

    describe('if main button (left click) was pressed', () => {
      beforeEach(() => {
        e = new MouseEvent('test');
      });

      it('if starting run, should build connected circle and line', () => {
        spyOnProperty(annotationStylesApi, 'activeStyle').and.returnValue(
          signal({
            highlighterWidth: 96,
            highlighterColor: 'pink',
          } as Style)
        );
        (ObjectUtils.generateGuid as jasmine.Spy).and.returnValue('newTestGuid');

        tool.onMouseUp({ e });

        const addedObjects = (canvas.add as jasmine.Spy).calls.all().map((call) => call.args[0]);
        const circle = addedObjects[0];
        const line = addedObjects[1];

        expect(circle).toEqual(
          jasmine.objectContaining({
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
        expect(line).toEqual(
          jasmine.objectContaining({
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
        expect(connection.connect).toHaveBeenCalledWith(circle, [{ attach: 'start', line }]);

        expect(canvas.requestRenderAll).toHaveBeenCalled();
      });

      it(`should make use of ActiveTool.properties' strokeWidth and baseStroke if highlighter equivalents are not defined`, () => {
        spyOnProperty(annotationStylesApi, 'activeStyle').and.returnValue(
          signal({
            highlighterWidth: undefined,
            highlighterColor: undefined,
            strokeWidth: 77,
            lineColor: 'lavenderblush',
          } as Style)
        );

        tool.onMouseUp({ e });

        const addedObjects = (canvas.add as jasmine.Spy).calls.all().map((call) => call.args[0]);
        const line = addedObjects[1];

        expect(line).toEqual(
          jasmine.objectContaining({
            stroke: 'lavenderblush',
            strokeWidth: 77,
            baseStroke: 'lavenderblush',
          })
        );
      });

      it('if run already started, should connect circle on end as well as start', () => {
        tool.onMouseUp({ e });
        tool.onMouseUp({ e });

        const addedObjects = (canvas.add as jasmine.Spy).calls.all().map((call) => call.args[0]);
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
        (canvas.getPointer as jasmine.Spy).and.returnValue({ x: 66, y: 55 });
        (PolarUtils.getPointerOrPolarCoords as jasmine.Spy).and.returnValue({ x: 11, y: 22 });

        tool.onMouseUp({ e: new MouseEvent('upTest') });
        tool.onMouseMove(moveArg);

        expect(PolarUtils.getPointerOrPolarCoords).toHaveBeenCalledWith(moveArg as any, 66, 55);

        const addedObjects = (canvas.add as jasmine.Spy).calls.all().map((call) => call.args[0]);
        const line = addedObjects[1];

        expect(line).toEqual(
          jasmine.objectContaining({
            x2: 11,
            y2: 22,
          })
        );
        expect(line.setCoords).toHaveBeenCalled();

        expect(canvas.requestRenderAll).toHaveBeenCalled();
      });

      it('should hide line if disconnected', () => {
        (DisconnectUtils.isDisconnectActive as jasmine.Spy).and.returnValue(true);

        tool.onMouseUp({ e: new MouseEvent('') });
        tool.onMouseMove({});

        const addedObjects = (canvas.add as jasmine.Spy).calls.all().map((call) => call.args[0]);
        const line = addedObjects[1];

        expect(line).toEqual(
          jasmine.objectContaining({
            counted: false,
            length: 0,
            opacity: 0,
          })
        );
      });

      it('should count line if not disconnected', () => {
        (DisconnectUtils.isDisconnectActive as jasmine.Spy).and.returnValue(false);

        tool.onMouseUp({ e: new MouseEvent('') });
        tool.onMouseMove({});

        const addedObjects = (canvas.add as jasmine.Spy).calls.all().map((call) => call.args[0]);
        const line = addedObjects[1];

        expect(line).toEqual(
          jasmine.objectContaining({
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
      spyOn(tool, 'cancelRun');
      spyOn(tool, 'endRun');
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
      const addedObjects = (canvas.add as jasmine.Spy).calls.all().map((call) => call.args[0]);

      tool.endRun();

      expect(dataSerializer.saveObjects).toHaveBeenCalledWith(addedObjects.slice(0, addedObjects.length - 1), {
        isNew: true,
        unCount: false,
        notify: false,
      });
    });

    it('should not save if less than 2 points were placed', () => {
      tool.endRun();
      expect(dataSerializer.saveObjects).not.toHaveBeenCalled();

      tool.onMouseUp({ e: new MouseEvent('upTest') });
      tool.endRun();
      expect(dataSerializer.saveObjects).not.toHaveBeenCalled();
    });
  });

  describe('cancelRun', () => {
    it('should remove any added objects', () => {
      tool.onMouseUp({ e: new MouseEvent('upTest') });
      tool.onMouseUp({ e: new MouseEvent('upTest') });
      tool.onMouseUp({ e: new MouseEvent('upTest') });
      const addedObjects = (canvas.add as jasmine.Spy).calls.all().map((call) => call.args[0]);

      tool.cancelRun({});

      expect(canvas.remove).toHaveBeenCalledWith(...addedObjects);
    });

    it('should reset current run', () => {
      // draw something so there is something to reset
      tool.onMouseUp({ e: new MouseEvent('upTest') });

      tool.cancelRun({});

      tool.onMouseUp({ e: new MouseEvent('upTest') });
      const connections = (connection.connect as jasmine.Spy).calls.mostRecent().args[1];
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
      spyOnProperty(sharedGraphicalTakeoffFacade, 'canvasTool', 'get').and.returnValue(
        signal({
          name: AnnotationGroupType.lineHighlighter,
        })
      );
      const result = tool.isActive();
      expect(result).toBe(true);
    });

    it('should return false if active tool is NOT highlighter line', () => {
      spyOnProperty(sharedGraphicalTakeoffFacade, 'canvasTool', 'get').and.returnValue(signal(undefined));
      const result = tool.isActive();
      expect(result).toBe(false);
    });
  });
});
