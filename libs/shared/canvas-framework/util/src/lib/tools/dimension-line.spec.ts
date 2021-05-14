import ActiveCanvas from '../+state/active-canvas';
import ActiveTool from '../+state/active-tool';
import CanvasMocks from '../../../test/mocks/canvas-mocks.spec';
import Calculate from '../core/calculate';
import CallbackHandler from '../core/callback-handler';
import ObjectFactory from '../core/object-factory';
import Utilities from '../core/utilities';
import { PolarUtilties } from '../core/utilities.polar';
import DimensionLineTool from './dimension-line';

describe('DimensionLineTool', () => {
  beforeEach(() => {
    ActiveCanvas.canvas = new fabric.Canvas('');
    spyOn(ActiveCanvas.canvas, 'requestRenderAll');
    ActiveTool.tool.name = 'dimensionLine';

    DimensionLineTool.bindToolDimensionLine();
  });

  let spyResults;
  beforeEach(() => {
    spyResults = {
      ActiveCanvas: {
        canvas: {
          getPointer: { x: 37, y: 240 },
        },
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

    spyOnAllFunctions(CallbackHandler);

    spyOn(PolarUtilties, 'getPointerOrPolarCoords').and.callFake(
      () => spyResults.PolarUtilties.getPointerOrPolarCoords
    );

    spyOn(Calculate, 'lineAngle');

    spyOn(ActiveCanvas.canvas, 'add');
    spyOn(ActiveCanvas.canvas, 'remove');
    spyOn(ActiveCanvas.canvas, 'getPointer').and.callFake(() => spyResults.ActiveCanvas.canvas.getPointer);

    spyOn(ObjectFactory, 'buildAmorphousVertex').and.callFake(() =>
      Object.assign({}, spyResults.ObjectFactory.buildAmorphousVertex)
    );
    spyOn(ObjectFactory, 'buildLine').and.callFake(() => Object.assign({}, spyResults.ObjectFactory.buildLine));

    spyOn(Utilities, 'resetActiveTool');
  });

  function fireMouseUp() {
    CanvasMocks.fireMouseUp(ActiveCanvas.canvas, spyResults.ActiveCanvas.canvas.getPointer);
  }

  function fireMouseMove() {
    CanvasMocks.fireMouseMove(ActiveCanvas.canvas, spyResults.ActiveCanvas.canvas.getPointer);
  }

  function fireKeyDownEscape() {
    CanvasMocks.fireKeyDownEscape(ActiveCanvas.canvas);
  }

  function fireCustomCancelRun(isExternal) {
    CanvasMocks.fireCancelRun(ActiveCanvas.canvas, isExternal);
  }

  describe('start run (mouse:up)', () => {
    it('should build line at pointer', () => {
      fireMouseUp();

      expect(ObjectFactory.buildLine).toHaveBeenCalled();

      const pCoords = spyResults.ActiveCanvas.canvas.getPointer;
      const buildLineCoords = (ObjectFactory.buildLine as jasmine.Spy).calls.mostRecent().args[1];
      expect(buildLineCoords).toEqual([pCoords.x, pCoords.y, pCoords.x, pCoords.y]);
    });
  });

  describe('mouse:move', () => {
    describe('if run started', () => {
      it('should set line x2 and y2 at pointer/polar coords', () => {
        fireMouseUp();
        const line = (ActiveCanvas.canvas.add as jasmine.Spy).calls.first().args[0];
        spyOn(line, 'set');

        fireMouseMove();

        expect(PolarUtilties.getPointerOrPolarCoords).toHaveBeenCalled();
        const pCoords = spyResults.PolarUtilties.getPointerOrPolarCoords;
        expect(line.set).toHaveBeenCalledWith({ x2: pCoords.x, y2: pCoords.y, scaleX: 1, scaleY: 1 });
      });
    });
  });

  ['key:down-Escape', 'custom:cancelRun'].forEach((eventName) => {
    let isKeyDownEscape = eventName === 'key:down-Escape';

    describe(eventName, () => {
      [true, false].forEach((isExternal) => {
        it(`should cancel run with isExternal = ${isExternal}`, () => {
          fireMouseUp();
          fireMouseMove();

          let line = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all()[0].args[0];
          let startVertex = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all()[1].args[0];
          let endVertex = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all()[2].args[0];

          isKeyDownEscape ? fireKeyDownEscape() : fireCustomCancelRun(isExternal);

          expect((ActiveCanvas.canvas.remove as jasmine.Spy).calls.all()[0].args[0]).toBe(line);
          expect((ActiveCanvas.canvas.remove as jasmine.Spy).calls.all()[1].args[0]).toBe(startVertex);
          expect((ActiveCanvas.canvas.remove as jasmine.Spy).calls.all()[2].args[0]).toBe(endVertex);

          expect(Utilities.resetActiveTool).toHaveBeenCalled();

          expect(CallbackHandler.invoke).toHaveBeenCalled();
          const external = (CallbackHandler.invoke as jasmine.Spy).calls.mostRecent().args[0].data.external;
          if (isKeyDownEscape) {
            expect(external).toEqual(false);
          } else {
            expect(external).toEqual(isExternal);
          }
        });
      });
    });
  });
});
