import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { CanvasTool, MODES, ObjectConnection } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import ActiveMode from '../+state/active-mode';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock.spec';
import Constants from '../config/constants';
import Calculate from '../core/calculate';
import CallbackInvoker from '../core/callback-invoker';
import Connection from '../core/connection';
import DataSerializer from '../core/data-serializer';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { ArrowAnnotationToolHandler } from './arrow-annotation.tool-handler';

describe('ArrowLineTool', () => {
  let tool: ArrowAnnotationToolHandler;
  let dataSerializer: DataSerializer;
  let connection: Connection;
  let objectFactory: ObjectFactory;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let utilities: Utilities;
  let canvas: fabric.Canvas;

  beforeEach(() => {
    dataSerializer = MockService(DataSerializer);
    spyOnAllFunctions(dataSerializer);

    connection = MockService(Connection);
    spyOnAllFunctions(connection);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasMode() {
        return signal(MODES.select);
      },
      get canvasTool() {
        return signal({ name: AnnotationGroupType.arrow } as CanvasTool);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    objectFactory = MockService(ObjectFactory);
    spyOnAllFunctions(objectFactory);
    (objectFactory.buildLine as jasmine.Spy).and.callFake((options, points) =>
      Object.assign(
        {
          set: jasmine.createSpy('obj.set').and.callFake(function (props) {
            return Object.assign(this, props);
          }),
          setCoords: jasmine.createSpy('obj.setCoords'),
        },
        options,
        {
          x1: points[0],
          y1: points[1],
          x2: points[2],
          y2: points[3],
        }
      )
    );
    (objectFactory.buildTriangle as jasmine.Spy).and.callFake((options, angle, width, top) =>
      Object.assign(
        {
          set: jasmine.createSpy('obj.set').and.callFake(function (props) {
            return Object.assign(this, props);
          }),
          setCoords: jasmine.createSpy('obj.setCoords'),
        },
        options,
        { angle, width, top }
      )
    );
    (objectFactory.buildCircle as jasmine.Spy).and.callFake((options, left, top) =>
      Object.assign(
        {
          set: jasmine.createSpy('obj.set').and.callFake(function (props) {
            return Object.assign(this, props);
          }),
          setCoords: jasmine.createSpy('obj.setCoords'),
        },
        options,
        { left, top }
      )
    );

    spyOn(Calculate, 'lineAngle');

    spyOn(CallbackInvoker, 'invoke');
    spyOn(CallbackInvoker, 'invokeCancelRunCallback');

    canvas = FabricCanvasMock.getCanvas();
    (canvas.getPointer as jasmine.Spy).and.callFake((e: MouseEvent) => ({
      x: e.clientX,
      y: e.clientY,
    }));

    tool = TestBed.configureTestingModule({
      providers: [
        { provide: Connection, useValue: connection },
        { provide: DataSerializer, useValue: dataSerializer },
        { provide: ObjectFactory, useValue: objectFactory },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: Utilities, useValue: utilities },
      ],
    }).inject(ArrowAnnotationToolHandler);
    tool.initialize(canvas);

    ActiveMode.isPanning = false;
  });

  describe('isActive', () => {
    it('should return false if tool name is not arrowLine', () => {
      spyOnProperty(sharedGraphicalTakeoffFacade, 'canvasTool', 'get').and.returnValue(signal(undefined));
      const result = tool.isActive();

      expect(result).toEqual(false);
    });

    it('should return false if ActiveMode.mode.name has value MODES.pan', () => {
      spyOnProperty(sharedGraphicalTakeoffFacade, 'canvasMode', 'get').and.returnValue(signal<MODES>(MODES.pan));
      const result = tool.isActive();

      expect(result).toEqual(false);
    });

    it('should return true if tool name is arrowLine and mode is select', () => {
      spyOnProperty(sharedGraphicalTakeoffFacade, 'canvasTool', 'get').and.returnValue(
        signal({ name: AnnotationGroupType.arrow })
      );
      const result = tool.isActive();

      expect(result).toEqual(true);
    });

    it('should return false if ActiveMode.IsPanning is true', () => {
      ActiveMode.isPanning = true;
      const result = tool.isActive();

      expect(result).toEqual(false);
    });
  });

  describe('onMouseUp', () => {
    it('should add line, circle and triangle to canvas', () => {
      tool.onMouseUp({ e: new MouseEvent('test', { clientX: 100, clientY: 400 }) });

      const line = (canvas.add as jasmine.Spy).calls.argsFor(0)[0];
      const circle = (canvas.add as jasmine.Spy).calls.argsFor(1)[0];
      const triangle = (canvas.add as jasmine.Spy).calls.argsFor(2)[0];

      expect(canvas.add).toHaveBeenCalledWith(line);
      expect(canvas.add).toHaveBeenCalledWith(triangle);
      expect(canvas.add).toHaveBeenCalledWith(circle);
    });

    it('should connect line to circle and triangle', () => {
      tool.onMouseUp({ e: new MouseEvent('test', { clientX: 100, clientY: 400 }) });

      const line = (canvas.add as jasmine.Spy).calls.argsFor(0)[0];
      const circle = (canvas.add as jasmine.Spy).calls.argsFor(1)[0];
      const triangle = (canvas.add as jasmine.Spy).calls.argsFor(2)[0];

      const connectionStart: ObjectConnection[] = [{ attach: 'start', line: line, mirrorObj: triangle }];
      const connectionEnd: ObjectConnection[] = [{ attach: 'end', line: line, mirrorObj: circle }];

      expect(connection.connect).toHaveBeenCalledWith(circle, connectionStart);
      expect(connection.connect).toHaveBeenCalledWith(triangle, connectionEnd);
    });

    it('should set ordinal correctly', () => {
      tool.onMouseUp({ e: new MouseEvent('test', { clientX: 100, clientY: 400 }) });

      const line = (canvas.add as jasmine.Spy).calls.argsFor(0)[0];
      const circle = (canvas.add as jasmine.Spy).calls.argsFor(1)[0];
      const triangle = (canvas.add as jasmine.Spy).calls.argsFor(2)[0];

      expect(line.ordinal).toEqual(2);
      expect(triangle.ordinal).toEqual(3);
      expect(circle.ordinal).toEqual(1);
    });

    it('should save objects on the second mouse up', (done) => {
      (dataSerializer.saveObjects as jasmine.Spy).and.callFake((_objectsToSave, args) => {
        const line = (canvas.add as jasmine.Spy).calls.argsFor(0)[0];
        const circle = (canvas.add as jasmine.Spy).calls.argsFor(1)[0];
        const triangle = (canvas.add as jasmine.Spy).calls.argsFor(2)[0];

        const objectsToSave = [triangle, circle, line];

        expect(_objectsToSave).toEqual(objectsToSave);
        expect(args).toEqual({
          isNew: true,
          unCount: false,
          notify: false,
          context: null,
        });
        done();
      });
      const spyResetToolState = spyOn<any>(tool, 'resetToolState');

      tool.onMouseUp({ e: new MouseEvent('test', { clientX: 100, clientY: 400 }) });
      tool.onMouseUp({ e: new MouseEvent('test', { clientX: 100, clientY: 400 }) });

      expect(spyResetToolState).toHaveBeenCalled();
    });

    it('should save objects even we move', (done) => {
      (dataSerializer.saveObjects as jasmine.Spy).and.callFake((_objectsToSave, args) => {
        const line = (canvas.add as jasmine.Spy).calls.argsFor(0)[0];
        const circle = (canvas.add as jasmine.Spy).calls.argsFor(1)[0];
        const triangle = (canvas.add as jasmine.Spy).calls.argsFor(2)[0];

        const objectsToSave = [triangle, circle, line];

        expect(_objectsToSave).toEqual(objectsToSave);
        expect(args).toEqual({
          isNew: true,
          unCount: false,
          notify: false,
          context: null,
        });
        done();
      });
      tool.onMouseUp({ e: new MouseEvent('test', { clientX: 100, clientY: 400 }) });
      tool.onMouseMove({ e: new MouseEvent('test', { clientX: 200, clientY: 300 }) });
      tool.onMouseUp({ e: new MouseEvent('test', { clientX: 100, clientY: 400 }) });
    });
  });

  describe('onMouseMove', () => {
    it('should do nothing if onMouseUp is not called', () => {
      tool.onMouseMove({ e: new MouseEvent('test', { clientX: 200, clientY: 300 }) });

      expect(canvas.getPointer).not.toHaveBeenCalled();
      expect(canvas.requestRenderAll).not.toHaveBeenCalled();
      expect(Calculate.lineAngle).not.toHaveBeenCalled();
    });

    it('should adjust line and triangle depending on mouse move coords', () => {
      (Calculate.lineAngle as jasmine.Spy).and.returnValue(33);

      tool.onMouseUp({ e: new MouseEvent('test', { clientX: 100, clientY: 400 }) });
      tool.onMouseMove({ e: new MouseEvent('test', { clientX: 200, clientY: 300 }) });

      const line = (canvas.add as jasmine.Spy).calls.argsFor(0)[0];
      const triangle = (canvas.add as jasmine.Spy).calls.argsFor(2)[0];

      expect(line.set).toHaveBeenCalledWith({
        x2: 200,
        y2: 300,
        scaleX: 1,
        scaleY: 1,
      });
      expect(triangle.set).toHaveBeenCalledWith({
        left: 200,
        top: 300,
        scaleX: 1,
        scaleY: 1,
      });
      expect(triangle.angle).toEqual(123);
      expect(line.setCoords).toHaveBeenCalled();
      expect(triangle.setCoords).toHaveBeenCalled();
      expect(canvas.getPointer).toHaveBeenCalled();
      expect(canvas.requestRenderAll).toHaveBeenCalled();
    });
  });

  describe('onKeyDown', () => {
    beforeEach(() => {
      spyOn(tool, 'cancelRun');
    });

    it('should cancel run if key is escape', () => {
      tool.onKeyDown({ which: Constants.KEY_CODES.Escape });
      expect(tool.cancelRun).toHaveBeenCalledWith({ isExternal: true });
    });

    it('should do nothing for other keys than escape', () => {
      tool.onKeyDown({});
      expect(tool.cancelRun).not.toHaveBeenCalled();
    });
  });

  describe('cancelRun', () => {
    it('should cancel run', () => {
      const spyResetToolState = spyOn<any>(tool, 'resetToolState');

      tool.onMouseUp({ e: new MouseEvent('test', { clientX: 100, clientY: 400 }) });
      const result = tool.cancelRun({ isExternal: true });

      const line = (canvas.add as jasmine.Spy).calls.argsFor(0)[0];
      const circle = (canvas.add as jasmine.Spy).calls.argsFor(1)[0];
      const triangle = (canvas.add as jasmine.Spy).calls.argsFor(2)[0];

      expect(spyResetToolState).toHaveBeenCalled();
      expect(canvas.remove).toHaveBeenCalledWith(line);
      expect(canvas.remove).toHaveBeenCalledWith(circle);
      expect(canvas.remove).toHaveBeenCalledWith(triangle);
      expect(canvas.requestRenderAll).toHaveBeenCalled();
      expect(result).toEqual({ isExternal: true });
    });
  });
});
