import ActiveCanvas from '../+state/active-canvas';
import ActiveTool from '../+state/active-tool';
import CanvasMocks from '../../../test/mocks/canvas-mocks.spec';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import Calculate from '../core/calculate';
import CallbackHandler from '../core/callback-handler';
import DataSerializer from '../core/data-serializer';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { PolarUtils } from '../core/utilities.polar';
import { FabricExtensionsPolyVertex } from '../extensions/fabric.extensions.poly-vertex';
import PolygonTool from './polygon';

describe('PolygonTool', () => {
  const points = [
    { x: 10, y: 10 },
    { x: 5, y: 10 },
    { x: 5, y: 20 },
    { x: 25, y: 20 },
  ];

  let addedPolygonOnCanvas;

  beforeEach(() => {
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    ActiveTool.tool.name = 'connectedPolygon';
    PolygonTool.bindTool();

    addedPolygonOnCanvas = null;
  });

  let spyResults, spies;

  beforeEach(() => {
    spyResults = {
      PolarUtils: {
        isPolarActive: false,
      },
      Calculate: {
        calculatePolarAngle: { x2: 1, y2: 1 },
      },
    };

    spyOn(CallbackHandler, 'invoke');
    spyOn(PolarUtils, 'isPolarActive').and.callFake(() => spyResults.PolarUtils.isPolarActive);

    spyOn(Calculate, 'calculatePolarAngle').and.callFake(() => spyResults.Calculate.calculatePolarAngle);
    spyOn(Calculate, 'setAndRenderPolygonPerimeter');
    spyOn(Calculate, 'setAndRenderPolygonArea');

    (ActiveCanvas.canvas.getPointer as jasmine.Spy).and.callFake(() => spyResults.ActiveCanvas.canvas.getPointer);

    FabricExtensionsPolyVertex.initialize();
    spyOn(ObjectFactory, 'buildLine').and.callThrough();
    spyOn(ObjectFactory, 'buildPolygon').and.callThrough();
    spyOn(ObjectFactory, 'buildPolyVertex').and.callThrough();

    spyOn(Utilities, 'resetActiveTool');
    spies = {
      DataSerializer: {
        saveObjects: spyOn(DataSerializer, 'saveObjects'),
      },
    };
  });

  describe(' Events ', () => {
    ['key:down-Enter', 'custom:endRun'].forEach(function (eventName) {
      const isKeyDownEnter = eventName === 'key:down-Enter';

      describe(`valid ${eventName}`, () => {
        beforeEach(() => {
          //draw points and lines of polygon
          CanvasMocks.drawCanvasLines(ActiveCanvas.canvas, points);
        });

        it(`should build connectedPolygon`, function (done) {
          spies.DataSerializer.saveObjects.and.callFake((polygons) => {
            addedPolygonOnCanvas = (ActiveCanvas.canvas.add as jasmine.Spy).calls.mostRecent().args[0];
            expect(addedPolygonOnCanvas).toEqual(polygons[0]);
            done();
          });

          // create polygon
          isKeyDownEnter
            ? CanvasMocks.fireKeyDownEnter(ActiveCanvas.canvas)
            : CanvasMocks.fireEndRun(ActiveCanvas.canvas);

          expect(Calculate.setAndRenderPolygonPerimeter).toHaveBeenCalledWith(addedPolygonOnCanvas);
          expect(Calculate.setAndRenderPolygonArea).toHaveBeenCalledWith(addedPolygonOnCanvas);

          expect(ActiveCanvas.canvas.remove).toHaveBeenCalled();
          expect(Utilities.resetActiveTool).toHaveBeenCalled();
        });

        it('should build connectedPolygon without transparency override', () => {
          isKeyDownEnter
            ? CanvasMocks.fireKeyDownEnter(ActiveCanvas.canvas)
            : CanvasMocks.fireEndRun(ActiveCanvas.canvas);

          expect(ObjectFactory.buildPolygon).toHaveBeenCalled();
          const options = (ObjectFactory.buildPolygon as jasmine.Spy).calls.mostRecent().args[0];
          expect(options.opacity).not.toBeDefined();
        });
      });

      describe(`invalid ${eventName}`, () => {
        [0, 1, 2].forEach((numberOfVertices) =>
          it(`should not end run if only ${numberOfVertices} vertices were drawn`, () => {
            const pointsToDraw = points.slice(0, numberOfVertices);
            CanvasMocks.drawCanvasLines(ActiveCanvas.canvas, pointsToDraw, true);

            // create polygon
            isKeyDownEnter
              ? CanvasMocks.fireKeyDownEnter(ActiveCanvas.canvas)
              : CanvasMocks.fireEndRun(ActiveCanvas.canvas);

            expect(DataSerializer.saveObjects).not.toHaveBeenCalled();
            expect(Calculate.setAndRenderPolygonPerimeter).not.toHaveBeenCalled();
            expect(Calculate.setAndRenderPolygonArea).not.toHaveBeenCalled();
            expect(Utilities.resetActiveTool).not.toHaveBeenCalled();
          })
        );
      });
    });

    ['key:down-Escape', 'custom:cancelRun'].forEach(function (eventName) {
      const isKeyDownEscape = eventName === 'key:down-Escape';

      describe(eventName, () => {
        [true, false].forEach(function (isExternal) {
          it(`should cancel run with isExternal = ${isExternal}`, () => {
            CanvasMocks.fireMouseUp(ActiveCanvas.canvas, points[0]);

            const vertex = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all()[0].args[0];
            const line = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all()[1].args[0];

            isKeyDownEscape
              ? CanvasMocks.fireKeyDownEscape(ActiveCanvas.canvas)
              : CanvasMocks.fireCancelRun(ActiveCanvas.canvas, isExternal);

            const removed = ((ActiveCanvas.canvas.remove as jasmine.Spy).calls.all().map((x) => x.args) as any).flat();
            expect(removed[0]).toEqual(vertex);
            expect(removed[1]).toEqual(line);
            expect(removed[2]).toEqual(ActiveCanvas.line1Text);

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

    describe('mouse:up', () => {
      it('should create the polyVertex and line controls', () => {
        CanvasMocks.fireMouseUp(ActiveCanvas.canvas, points[0]);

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
        CanvasMocks.fireMouseUp(ActiveCanvas.canvas, firstPoint);

        // move to new point and set polar point
        const polarPoint = { x2: 112, y2: 245 };
        const movedPoint = { x: 212, y: 345 };
        spyResults.Calculate.calculatePolarAngle = polarPoint;
        CanvasMocks.fireMouseMove(ActiveCanvas.canvas, movedPoint);

        // fire mouseUp event in other point
        const mouseUpPoint = { x: 123, y: 456 };
        CanvasMocks.fireMouseUp(ActiveCanvas.canvas, mouseUpPoint);

        const addCanvasCallCount = (ActiveCanvas.canvas.add as jasmine.Spy).calls.count();

        const latestVertex = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all()[addCanvasCallCount - 2].args[0];
        const latestLine = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all()[addCanvasCallCount - 1].args[0];

        expect(latestVertex).not.toBeNull();
        expect(latestLine).not.toBeNull();

        expect(latestVertex.type).toEqual('polyVertex');
        expect(latestLine.type).toEqual('line');

        expect(latestLine.x2).toEqual(polarPoint.x2);
        expect(latestLine.y2).toEqual(polarPoint.y2);

        expect(latestVertex.left).toEqual(polarPoint.x2);
        expect(latestVertex.top).toEqual(polarPoint.y2);
      });

      it('should build line without opacity override', () => {
        CanvasMocks.fireMouseUp(ActiveCanvas.canvas, points[0]);

        expect(ObjectFactory.buildLine).toHaveBeenCalled();
        const options = (ObjectFactory.buildLine as jasmine.Spy).calls.mostRecent().args[0];
        expect(options.opacity).not.toBeDefined();
      });

      it('should build polyVertex without opacity override', () => {
        CanvasMocks.fireMouseUp(ActiveCanvas.canvas, points[0]);

        expect(ObjectFactory.buildPolyVertex).toHaveBeenCalled();
        const options = (ObjectFactory.buildPolyVertex as jasmine.Spy).calls.mostRecent().args[0];
        expect(options.opacity).not.toBeDefined();
      });
    });

    describe('mouse:move', () => {
      it('should set coords x2, y2 for line', () => {
        const firstPoint = points[0];
        CanvasMocks.fireMouseUp(ActiveCanvas.canvas, firstPoint);
        const line = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all()[1].args[0];

        expect(line.x1).toBe(firstPoint.x);
        expect(line.x2).toBe(firstPoint.x);
        expect(line.y1).toBe(firstPoint.y);
        expect(line.y2).toBe(firstPoint.y);

        // move mouse to second point
        const secondPoint = points[1];
        CanvasMocks.fireMouseMove(ActiveCanvas.canvas, secondPoint);

        expect(line.x2).toBe(secondPoint.x);
        expect(line.y2).toBe(secondPoint.y);

        expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      });

      it('should set coords x2, y2 for line on polar mode', () => {
        spyResults.PolarUtils.isPolarActive = true;
        const polarPoint = { x2: 123, y2: 456 };
        spyResults.Calculate.calculatePolarAngle = polarPoint;

        const firstPoint = points[0];
        CanvasMocks.fireMouseUp(ActiveCanvas.canvas, firstPoint);
        const line = (ActiveCanvas.canvas.add as jasmine.Spy).calls.all()[1].args[0];

        expect(line.x1).toBe(firstPoint.x);
        expect(line.x2).toBe(firstPoint.x);
        expect(line.y1).toBe(firstPoint.y);
        expect(line.y2).toBe(firstPoint.y);

        // move mouse to second point
        const secondPoint = points[1];
        CanvasMocks.fireMouseMove(ActiveCanvas.canvas, secondPoint);

        expect(line.x2).toBe(polarPoint.x2);
        expect(line.y2).toBe(polarPoint.y2);

        expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
        expect(Calculate.calculatePolarAngle).toHaveBeenCalledWith(
          firstPoint.x,
          firstPoint.y,
          secondPoint.x,
          secondPoint.y
        );
      });
    });
  });
});
