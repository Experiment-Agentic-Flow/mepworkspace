import { Canvas } from 'fabric/fabric-impl';
import Constants from '../config/constants';
import Calculate from '../core/calculate';
import CallbackHandler from '../core/callback-handler';
import ObjectFactory from '../core/object-factory';
import Utilities from '../core/utilities';
import { PolarUtilties } from '../core/utilities.polar';
import DimensionLineTool from './dimension-line';

describe('DimensionLineTool', () => {
  let subject: DimensionLineTool;
  let canvas: Canvas;
  let spyResults;
  beforeEach(() => {
    spyResults = {
      canvas: {
        getPointer: { x: 37, y: 240 },
      },
      ObjectFactory: {
        buildAmorphousVertex: {
          type: 'amorphousVertex',
          set: function () {
            return this;
          },
          setCoords: () => undefined,
        },
        buildLine: {
          type: 'line',
          set: function () {
            return this;
          },
          setCoords: () => undefined,
        },
      },
      PolarUtilties: {
        getPointerOrPolarCoords: { x: 23, y: 76 },
      },
    };

    canvas = {
      add: jasmine.createSpy('canvas.add'),
      remove: jasmine.createSpy('canvas.remove'),
      getPointer: jasmine.createSpy('canvas.getPointer').and.callFake(() => spyResults.canvas.getPointer),
      requestRenderAll: jasmine.createSpy('canvas.requestRenderAll'),
    } as any;

    spyOnAllFunctions(CallbackHandler);

    spyOn(PolarUtilties, 'getPointerOrPolarCoords').and.callFake(
      () => spyResults.PolarUtilties.getPointerOrPolarCoords
    );

    spyOn(Calculate, 'lineAngle');

    spyOn(ObjectFactory, 'buildAmorphousVertex').and.callFake(() =>
      Object.assign({}, spyResults.ObjectFactory.buildAmorphousVertex)
    );
    spyOn(ObjectFactory, 'buildLine').and.callFake(() => Object.assign({}, spyResults.ObjectFactory.buildLine));

    spyOn(Utilities, 'getDetailScale').and.callFake(() => ({} as any));
    spyOn(Utilities, 'resetActiveTool');

    subject = new DimensionLineTool();
    subject.initialize(canvas);
  });

  describe('start run (mouse:up)', () => {
    it('should build line at pointer', () => {
      subject.onMouseUp({ e: new MouseEvent('test') });

      expect(ObjectFactory.buildLine).toHaveBeenCalled();

      const pCoords = spyResults.canvas.getPointer;
      const buildLineCoords = (ObjectFactory.buildLine as jasmine.Spy).calls.mostRecent().args[1];
      expect(buildLineCoords).toEqual([pCoords.x, pCoords.y, pCoords.x, pCoords.y]);
    });
  });

  describe('mouse:move', () => {
    describe('if run started', () => {
      it('should set line x2 and y2 at pointer/polar coords', () => {
        subject.onMouseUp({ e: new MouseEvent('') });
        const line = (canvas.add as jasmine.Spy).calls.first().args[0];
        spyOn(line, 'set');

        subject.onMouseMove({ e: new MouseEvent('test') });

        expect(PolarUtilties.getPointerOrPolarCoords).toHaveBeenCalled();
        const pCoords = spyResults.PolarUtilties.getPointerOrPolarCoords;
        expect(line.set).toHaveBeenCalledWith({ x2: pCoords.x, y2: pCoords.y, scaleX: 1, scaleY: 1 });
      });
    });
  });

  describe('onKeyDown', () => {
    beforeEach(() => {
      spyOn(subject, 'cancelRun');
    });

    it('should cancel run if key is escape', () => {
      subject.onKeyDown({ which: Constants.KEY_CODES.Escape });
      expect(subject.cancelRun).toHaveBeenCalledWith();
    });

    it('should do nothing for other keys', () => {
      subject.onKeyDown({ which: 'unknown' });
      expect(subject.cancelRun).not.toHaveBeenCalled();
    });
  });

  describe('cancelRun', () => {
    [true, false].forEach((isExternal) => {
      it(`happy (isExternal = ${isExternal})`, () => {
        subject.onMouseUp({ e: new MouseEvent('test') });
        subject.onMouseMove({ e: new MouseEvent('test') });

        const canvasAddCalls = (canvas.add as jasmine.Spy).calls.all();
        const line = canvasAddCalls[0].args[0];
        const startVertex = canvasAddCalls[1].args[0];
        const endVertex = canvasAddCalls[2].args[0];

        subject.cancelRun(isExternal);

        const canvasRemoveCalls = (canvas.remove as jasmine.Spy).calls.all();
        expect(canvasRemoveCalls[0].args[0]).toBe(line);
        expect(canvasRemoveCalls[1].args[0]).toBe(startVertex);
        expect(canvasRemoveCalls[2].args[0]).toBe(endVertex);

        expect(Utilities.resetActiveTool).toHaveBeenCalled();

        expect(CallbackHandler.invoke).toHaveBeenCalled();
        const external = (CallbackHandler.invoke as jasmine.Spy).calls.mostRecent().args[0].data.external;
        expect(external).toEqual(isExternal);
      });
    });
  });
});
