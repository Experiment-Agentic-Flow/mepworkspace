import { AnnotationsConstants } from '@hcworkspace/shared/annotations/util';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import ActiveMode from '../+state/active-mode';
import ActiveTool from '../+state/active-tool';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import Constants, { MODES } from '../config/constants';
import Calculate from '../core/calculate';
import CallbackInvoker from '../core/callback-invoker';
import Connection, { ObjectConnection } from '../core/connection';
import DataSerializer from '../core/data-serializer';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import ArrowLineTool from './arrow-line';


describe('ArrowLineTool', () => {
  let arrowLineTool: ArrowLineTool;
  let dataSerializer: DataSerializer;
  let connection: Connection;
  let canvas: fabric.Canvas;

  beforeEach(() => {
    dataSerializer = MockService(DataSerializer);
    spyOnAllFunctions(dataSerializer);

    connection = MockService(Connection);
    spyOnAllFunctions(connection);

    spyOn(ObjectFactory, 'buildLine').and.callFake((options, points) =>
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
    spyOn(ObjectFactory, 'buildTriangle').and.callFake((options, angle, width, top) =>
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
    spyOn(ObjectFactory, 'buildCircle').and.callFake((options, left, top) =>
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

    spyOn(Utilities, 'resetActiveTool');

    spyOn(Calculate, 'lineAngle');

    spyOn(CallbackInvoker, 'invoke');
    spyOn(CallbackInvoker, 'invokeCancelRunCallback');

    canvas = FabricCanvasMock.getCanvas();
    (canvas.getPointer as jasmine.Spy).and.callFake((e: MouseEvent) => ({
      x: e.clientX,
      y: e.clientY,
    }));

    arrowLineTool = new ArrowLineTool(connection, dataSerializer);
    arrowLineTool.initialize(canvas);

    ActiveMode.mode.name = MODES.select;
    ActiveTool.tool.name = AnnotationsConstants.GROUP_TYPE.arrow;
    ActiveMode.isPanning = false;

  });

  describe('isActive', () => {
    it('should return false if tool name is not arrowLine', () => {
      ActiveTool.tool.name = '';
      const result = arrowLineTool.isActive();

      expect(result).toEqual(false);
    });

    it('should return false if ActiveMode.mode.name has value MODES.pan', () => {
      ActiveMode.mode.name = MODES.pan;
      const result = arrowLineTool.isActive();

      expect(result).toEqual(false);
    });

    it('should return true if tool name is arrowLine and mode is select', () => {
      ActiveTool.tool.name = AnnotationsConstants.GROUP_TYPE.arrow;
      ActiveMode.mode.name = MODES.select;
      const result = arrowLineTool.isActive();

      expect(result).toEqual(true);
    });

    it('should return false if ActiveMode.IsPanning is true', () => {
      ActiveMode.isPanning = true;
      const result = arrowLineTool.isActive();

      expect(result).toEqual(false);
    });
  });

  describe('onMouseUp', () => {
    it('should add line, circle and triangle to canvas', () => {
      arrowLineTool.onMouseUp({ e: new MouseEvent('test', { clientX: 100, clientY: 400 }) });

      const line = (canvas.add as jasmine.Spy).calls.argsFor(0)[0];
      const circle = (canvas.add as jasmine.Spy).calls.argsFor(1)[0];
      const triangle = (canvas.add as jasmine.Spy).calls.argsFor(2)[0];

      expect(canvas.add).toHaveBeenCalledWith(line);
      expect(canvas.add).toHaveBeenCalledWith(triangle);
      expect(canvas.add).toHaveBeenCalledWith(circle);
    });

    it('should connect line to circle and triangle', () => {
      arrowLineTool.onMouseUp({ e: new MouseEvent('test', { clientX: 100, clientY: 400 }) });

      const line = (canvas.add as jasmine.Spy).calls.argsFor(0)[0];
      const circle = (canvas.add as jasmine.Spy).calls.argsFor(1)[0];
      const triangle = (canvas.add as jasmine.Spy).calls.argsFor(2)[0];

      const connectionStart: ObjectConnection[] = [{ attach: 'start', line: line, mirrorObj: triangle }];
      const connectionEnd: ObjectConnection[] = [{ attach: 'end', line: line, mirrorObj: circle }];

      expect(connection.connect).toHaveBeenCalledWith(circle, connectionStart);
      expect(connection.connect).toHaveBeenCalledWith(triangle, connectionEnd);
    });

    it('should set ordinal correctly', () => {
      arrowLineTool.onMouseUp({ e: new MouseEvent('test', { clientX: 100, clientY: 400 }) });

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
      const spyResetToolState = spyOn<any>(arrowLineTool, 'resetToolState');

      arrowLineTool.onMouseUp({ e: new MouseEvent('test', { clientX: 100, clientY: 400 }) });
      arrowLineTool.onMouseUp({ e: new MouseEvent('test', { clientX: 100, clientY: 400 }) });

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
      arrowLineTool.onMouseUp({ e: new MouseEvent('test', { clientX: 100, clientY: 400 }) });
      arrowLineTool.onMouseMove({ e: new MouseEvent('test', { clientX: 200, clientY: 300 }) });
      arrowLineTool.onMouseUp({ e: new MouseEvent('test', { clientX: 100, clientY: 400 }) });
    });
  });

  describe('onMouseMove', () => {
    it('should do nothing if onMouseUp is not called', () => {
      arrowLineTool.onMouseMove({ e: new MouseEvent('test', { clientX: 200, clientY: 300 }) });

      expect(canvas.getPointer).not.toHaveBeenCalled();
      expect(canvas.requestRenderAll).not.toHaveBeenCalled();
      expect(Calculate.lineAngle).not.toHaveBeenCalled();
    });

    it('should adjust line and triangle depending on mouse move coords', () => {
      (Calculate.lineAngle as jasmine.Spy).and.returnValue(33);

      arrowLineTool.onMouseUp({ e: new MouseEvent('test', { clientX: 100, clientY: 400 }) });
      arrowLineTool.onMouseMove({ e: new MouseEvent('test', { clientX: 200, clientY: 300 }) });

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
      spyOn(arrowLineTool, 'cancelRun');
    });

    it('should cancel run if key is escape', () => {
      arrowLineTool.onKeyDown({ which: Constants.KEY_CODES.Escape });
      expect(arrowLineTool.cancelRun).toHaveBeenCalledWith({ isExternal: true });
    });

    it('should do nothing for other keys than escape', () => {
      arrowLineTool.onKeyDown({});
      expect(arrowLineTool.cancelRun).not.toHaveBeenCalled();
    });
  });

  describe('cancelRun', () => {
    it('should cancel run', () => {
      const spyResetToolState = spyOn<any>(arrowLineTool, 'resetToolState');

      arrowLineTool.onMouseUp({ e: new MouseEvent('test', { clientX: 100, clientY: 400 }) });
      const result = arrowLineTool.cancelRun({ isExternal: true });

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
