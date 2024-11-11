import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CalibrationKnownLength } from '@hcworkspace/shared/estimating/annotations/model';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import {
  CanvasTool,
  MODES,
  ObjectConnection,
  scaleCalibrationToolName,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import Calculate from '../core/calculate';
import CallbackInvoker from '../core/callback-invoker';
import Connection from '../core/connection';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { PolarUtils } from '../core/utilities.polar';
import { ScaleCalibrationToolHandler } from './scale-calibration.tool-handler';

describe('CalibrateScaleTool', () => {
  let tool: ScaleCalibrationToolHandler;
  let connection: Connection;
  let objectFactory: ObjectFactory;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let utilities: Utilities;
  let canvas: fabric.Canvas;

  beforeEach(() => {
    connection = MockService(Connection);
    spyOnAllFunctions(connection);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasMode() {
        return signal(MODES.select);
      },
      get canvasTool() {
        return signal({ name: scaleCalibrationToolName } as CanvasTool);
      },
      get dpi() {
        return signal(96);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    objectFactory = MockService(ObjectFactory);
    spyOnAllFunctions(objectFactory);
    jest.spyOn(objectFactory, 'buildLine').mockImplementation((options, points) =>
      Object.assign(
        {
          set: jest
            .fn()
            .mockName('obj.set')
            .mockImplementation(function (props) {
              return Object.assign(this, props);
            }),
          setCoords: jest.fn().mockName('obj.setCoords'),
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
    objectFactory.buildCircle = jest.fn().mockImplementation((options, left, top) =>
      Object.assign(
        {
          set: jest
            .fn()
            .mockName('obj.set')
            .mockImplementation(function (props) {
              return Object.assign(this, props);
            }),
          setCoords: jest.fn().mockName('obj.setCoords'),
        },
        options,
        { left, top }
      )
    );

    jest.spyOn(PolarUtils, 'getPointerOrPolarCoords').mockImplementation();
    jest.spyOn(Calculate, 'getLineLength').mockImplementation();

    jest.spyOn(CallbackInvoker, 'invoke').mockImplementation();
    jest.spyOn(CallbackInvoker, 'invokeNotify').mockImplementation();
    jest.spyOn(CallbackInvoker, 'invokePresentCalibratedScaleCallBack').mockImplementation();

    canvas = FabricCanvasMock.getCanvas();
    canvas.getPointer = jest.fn().mockImplementation((e: MouseEvent) => ({
      x: e.clientX,
      y: e.clientY,
    }));

    tool = TestBed.configureTestingModule({
      providers: [
        { provide: Connection, useValue: connection },
        { provide: ObjectFactory, useValue: objectFactory },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: Utilities, useValue: utilities },
      ],
    }).inject(ScaleCalibrationToolHandler);
    tool.initialize(canvas);

    ActiveMode.isPanning = false;
    ActiveCanvas.knownLength = { value: 0, uom: { isMetric: false } } as CalibrationKnownLength;
  });

  describe('isActive', () => {
    it('should return true if isPanning is false, mode is different then pan and canvas tool is scale calibration', () => {
      const result = tool.isActive();

      expect(result).toEqual(true);
    });

    it('should return false if canvas tool is not scale calibration', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(signal(undefined));
      const result = tool.isActive();

      expect(result).toEqual(false);
    });

    it('should return false if isPanning is true', () => {
      ActiveMode.isPanning = true;
      const result = tool.isActive();

      expect(result).toEqual(false);
    });

    it('should return false if mode is pan', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockReturnValue(MODES.pan);
      const result = tool.isActive();

      expect(result).toEqual(false);
    });
  });

  describe('onMouseUp', () => {
    it('should do nothing if pressing right click', () => {
      tool.onMouseUp({ e: new MouseEvent('test', { button: 2, clientX: 100, clientY: 400 }) });

      expect(canvas.add).not.toHaveBeenCalled();
    });

    it('should add line and two circles after two left clicks', () => {
      tool.onMouseUp({ e: new MouseEvent('test', { button: 0, clientX: 100, clientY: 400 }) });

      const circle1 = jest.spyOn(canvas, 'add').mock.calls[0][0];
      const line = jest.spyOn(canvas, 'add').mock.calls[1][0];

      tool.onMouseUp({ e: new MouseEvent('test', { button: 0, clientX: 100, clientY: 400 }) });

      const circle2 = jest.spyOn(canvas, 'add').mock.calls[2][0];

      expect(canvas.add).toHaveBeenCalledWith(line);
      expect(canvas.add).toHaveBeenCalledWith(circle1);
      expect(canvas.add).toHaveBeenCalledWith(circle2);
    });

    it('should connect line to two circles after two left clicks', () => {
      tool.onMouseUp({ e: new MouseEvent('test', { button: 0, clientX: 100, clientY: 400 }) });

      const circle1 = jest.spyOn(canvas, 'add').mock.calls[0][0];
      const line = jest.spyOn(canvas, 'add').mock.calls[1][0] as any;
      const connectionStart: ObjectConnection[] = [{ attach: 'start', line: line }];

      expect(connection.connect).toHaveBeenCalledWith(circle1, connectionStart, true);

      tool.onMouseUp({ e: new MouseEvent('test', { button: 0, clientX: 100, clientY: 400 }) });

      const circle2 = jest.spyOn(canvas, 'add').mock.calls[2][0];
      const connectionEnd: ObjectConnection[] = [{ attach: 'end', line: line }];

      expect(connection.connect).toHaveBeenCalledWith(circle2, connectionEnd, true);
    });

    it('should set scaleX and scaleY on line', () => {
      tool.onMouseUp({ e: new MouseEvent('test', { button: 0, clientX: 100, clientY: 400 }) });
      const line = jest.spyOn(canvas, 'add').mock.calls[1][0];
      tool.onMouseUp({ e: new MouseEvent('test', { button: 0, clientX: 100, clientY: 400 }) });

      expect(line.set).toHaveBeenCalledWith({ scaleX: 1, scaleY: 1 });
      expect(canvas.requestRenderAll).toHaveBeenCalled();
    });
  });

  describe('onMouseMove', () => {
    it('should do nothing if left click was not pressed', () => {
      tool.onMouseMove({ e: new MouseEvent('test', { clientX: 200, clientY: 300 }) });

      expect(canvas.requestRenderAll).not.toHaveBeenCalled();
      expect(PolarUtils.getPointerOrPolarCoords).not.toHaveBeenCalled();
      expect(Calculate.getLineLength).not.toHaveBeenCalled();
    });

    it('should change line coords when mouse move after one left click', () => {
      PolarUtils.getPointerOrPolarCoords = jest.fn().mockReturnValue({ x: 2, y: 3 });
      Calculate.getLineLength = jest.fn().mockReturnValue(4);

      tool.onMouseUp({ e: new MouseEvent('test', { button: 0, clientX: 100, clientY: 400 }) });
      const line = jest.spyOn(canvas, 'add').mock.calls[1][0] as any;
      tool.onMouseMove({ e: new MouseEvent('test', { clientX: 200, clientY: 300 }) });

      expect(line.set).toHaveBeenCalledWith({ x2: 2, y2: 3 });
      expect(line.rawLength).toBe(4);
      expect(line.setCoords).toHaveBeenCalled();
      expect(canvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should do nothing if run did not started', () => {
      PolarUtils.getPointerOrPolarCoords = jest.fn().mockReturnValue({ x: 2, y: 3 });
      Calculate.getLineLength = jest.fn().mockReturnValue(4);

      tool.onMouseUp({ e: new MouseEvent('test', { button: 0, clientX: 100, clientY: 400 }) });
      tool.onMouseMove({ e: new MouseEvent('test', { clientX: 200, clientY: 300 }) });

      tool.cleanupCalibration();

      expect(() => {
        tool.onMouseMove({ e: new MouseEvent('test', { clientX: 200, clientY: 300 }) });
      }).not.toThrow();
    });
  });

  describe('onObjectModified', () => {
    it('should recalculate the line when object is modified', () => {
      PolarUtils.getPointerOrPolarCoords = jest.fn().mockReturnValue({ x: 2, y: 3 });
      Calculate.getLineLength = jest.fn().mockReturnValue(4);

      tool.onMouseUp({ e: new MouseEvent('test', { button: 0, clientX: 100, clientY: 400 }) });
      const line = jest.spyOn(canvas, 'add').mock.calls[1][0] as any;

      tool.onMouseMove({ e: new MouseEvent('test', { clientX: 200, clientY: 300 }) });
      tool.onMouseUp({ e: new MouseEvent('test', { button: 0, clientX: 400, clientY: 500 }) });

      Calculate.getLineLength = jest.fn().mockReturnValue(5);
      tool.onObjectModified();

      expect(line.rawLength).toBe(5);
    });
  });

  describe('cleanupCalibration', () => {
    it('should clean up the elements from the canvas and invoke with calibrationCompleteCallBack name', () => {
      PolarUtils.getPointerOrPolarCoords = jest.fn().mockReturnValue({ x: 2, y: 3 });
      Calculate.getLineLength = jest.fn().mockReturnValue(4);

      tool.onMouseUp({ e: new MouseEvent('test', { button: 0, clientX: 400, clientY: 500 }) });
      const circle1 = jest.spyOn(canvas, 'add').mock.calls[0][0];
      const line = jest.spyOn(canvas, 'add').mock.calls[1][0];

      tool.onMouseMove({ e: new MouseEvent('test', { clientX: 450, clientY: 550 }) });

      tool.onMouseUp({ e: new MouseEvent('test', { button: 0, clientX: 600, clientY: 700 }) });
      const circle2 = jest.spyOn(canvas, 'add').mock.calls[2][0];

      tool.cleanupCalibration();

      expect(canvas.remove).toHaveBeenCalledWith(circle1);
      expect(canvas.remove).toHaveBeenCalledWith(circle2);
      expect(canvas.remove).toHaveBeenCalledWith(line);
      expect(canvas.remove).toHaveBeenCalledTimes(3);

      expect(canvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should create a new line after cleaning up calibration', () => {
      tool.onMouseUp({ e: new MouseEvent('test', { button: 0, clientX: 400, clientY: 500 }) });
      tool.cleanupCalibration();

      jest.spyOn(objectFactory, 'buildCircle').mockImplementation();
      jest.spyOn(objectFactory, 'buildLine').mockClear();

      tool.onMouseUp({ e: new MouseEvent('test', { button: 0, clientX: 400, clientY: 500 }) });

      expect(objectFactory.buildLine).toHaveBeenCalledTimes(1);
    });
  });

  describe('calculate', () => {
    it('should call invokePresentCalibratedScaleCallBack with null if have undefined knownLength', () => {
      PolarUtils.getPointerOrPolarCoords = jest.fn().mockReturnValue({ x: 2, y: 3 });
      Calculate.getLineLength = jest.fn().mockReturnValue(4);

      ActiveCanvas.knownLength = undefined;

      tool.onMouseUp({ e: new MouseEvent('test', { button: 0, clientX: 400, clientY: 500 }) });
      tool.onMouseMove({ e: new MouseEvent('test', { clientX: 200, clientY: 300 }) });
      tool.onMouseUp({ e: new MouseEvent('test', { button: 0, clientX: 700, clientY: 800 }) });

      expect(CallbackInvoker.invokePresentCalibratedScaleCallBack).toHaveBeenCalledWith(null);
    });

    it('should call invokePresentCalibratedScaleCallBack with null if have null knownLength', () => {
      PolarUtils.getPointerOrPolarCoords = jest.fn().mockReturnValue({ x: 2, y: 3 });
      Calculate.getLineLength = jest.fn().mockReturnValue(4);

      ActiveCanvas.knownLength = null;

      tool.onMouseUp({ e: new MouseEvent('test', { button: 0, clientX: 400, clientY: 500 }) });
      tool.onMouseMove({ e: new MouseEvent('test', { clientX: 200, clientY: 300 }) });
      tool.onMouseUp({ e: new MouseEvent('test', { button: 0, clientX: 700, clientY: 800 }) });

      expect(CallbackInvoker.invokePresentCalibratedScaleCallBack).toHaveBeenCalledWith(null);
    });

    it('should call invokePresentCalibratedScaleCallBack with null if knownLength value is not entered', () => {
      PolarUtils.getPointerOrPolarCoords = jest.fn().mockReturnValue({ x: 2, y: 3 });
      Calculate.getLineLength = jest.fn().mockReturnValue(4);

      ActiveCanvas.knownLength.uom = {
        abbreviation: 'ft',
        id: '57868145abcf3357ba547073',
        isMetric: true,
        name: 'Feet',
      };
      ActiveCanvas.knownLength.value = undefined;

      tool.onMouseUp({ e: new MouseEvent('test', { button: 0, clientX: 400, clientY: 500 }) });
      tool.onMouseMove({ e: new MouseEvent('test', { clientX: 200, clientY: 300 }) });
      tool.onMouseUp({ e: new MouseEvent('test', { button: 0, clientX: 700, clientY: 800 }) });

      expect(CallbackInvoker.invokePresentCalibratedScaleCallBack).toHaveBeenCalledWith(null);
    });

    it('should call invokePresentCalibratedScaleCallBack with null if nothing was drawn', () => {
      ActiveCanvas.knownLength.uom = {
        abbreviation: 'ft',
        id: '57868145abcf3357ba547073',
        isMetric: false,
        name: 'Feet',
      };
      ActiveCanvas.knownLength.value = 4;

      tool.calculateCalibration();

      expect(CallbackInvoker.invokePresentCalibratedScaleCallBack).toHaveBeenCalledWith(null);
    });

    it('should call invokePresentCalibratedScaleCallBack with a non null value', () => {
      PolarUtils.getPointerOrPolarCoords = jest.fn().mockReturnValue({ x: 2, y: 3 });
      Calculate.getLineLength = jest.fn().mockReturnValue(4);

      ActiveCanvas.knownLength.uom = {
        abbreviation: 'ft',
        id: '57868145abcf3357ba547073',
        isMetric: false,
        name: 'Feet',
      };
      ActiveCanvas.knownLength.value = 4;
      let simplifiedScaleLength = 0.6;

      tool.onMouseUp({ e: new MouseEvent('test', { button: 0, clientX: 400, clientY: 500 }) });
      tool.onMouseMove({ e: new MouseEvent('test', { clientX: 200, clientY: 300 }) });
      tool.onMouseUp({ e: new MouseEvent('test', { button: 0, clientX: 700, clientY: 800 }) });

      const calculatedScale = {
        screenLength: 1,
        screenUoM: ActiveCanvas.knownLength.uom,
        drawingLength: simplifiedScaleLength,
        drawingUoM: ActiveCanvas.knownLength.uom,
        scaleType: ScaleType.Calibrated,
      };

      expect(CallbackInvoker.invokePresentCalibratedScaleCallBack).toHaveBeenCalledWith(calculatedScale);
    });

    it('should multiply the line with the value for cm', () => {
      PolarUtils.getPointerOrPolarCoords = jest.fn().mockReturnValue({ x: 2, y: 3 });
      Calculate.getLineLength = jest.fn().mockReturnValue(4);

      ActiveCanvas.knownLength.uom = {
        abbreviation: 'ft',
        id: '57868145abcf3357ba547073',
        isMetric: true,
        name: 'Feet',
      };
      ActiveCanvas.knownLength.value = 4;
      let simplifiedScaleLength = 0.24;

      tool.onMouseUp({ e: new MouseEvent('test', { button: 0, clientX: 400, clientY: 500 }) });
      tool.onMouseMove({ e: new MouseEvent('test', { clientX: 200, clientY: 300 }) });
      tool.onMouseUp({ e: new MouseEvent('test', { button: 0, clientX: 700, clientY: 800 }) });

      const calculatedScale = {
        screenLength: 1,
        screenUoM: ActiveCanvas.knownLength.uom,
        drawingLength: simplifiedScaleLength,
        drawingUoM: ActiveCanvas.knownLength.uom,
        scaleType: ScaleType.Calibrated,
      };

      expect(CallbackInvoker.invokePresentCalibratedScaleCallBack).toHaveBeenCalledWith(calculatedScale);
    });
  });
});
