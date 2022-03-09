import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveTool from '../+state/active-tool';
import CanvasMocks from '../../../test/mocks/canvas-mocks.spec';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import { MODES } from '../config/constants';
import Calculate from '../core/calculate';
import CallbackHandler from '../core/callback-handler';
import DataSerializer from '../core/data-serializer';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { PolarUtils } from '../core/utilities.polar';
import WorkspaceUtil from '../core/utilities.workspace';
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

  let dataSerializer: DataSerializer;
  let utilities: Utilities;
  let workspaceUtil: WorkspaceUtil;

  beforeEach(() => {
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.foregroundCanvas = FabricCanvasMock.getCanvas();
    ActiveMode.mode.name = MODES.select;
    ActiveTool.tool.name = 'connectedPolygon';

    dataSerializer = MockService(DataSerializer);
    spyOnAllFunctions(dataSerializer);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    workspaceUtil = MockService(WorkspaceUtil);

    PolygonTool.bindTool(dataSerializer, utilities, workspaceUtil);

    addedPolygonOnCanvas = null;
  });

  let spyResults;

  beforeEach(() => {
    spyResults = {
      PolarUtils: {
        isPolarActive: false,
      },
      Calculate: {
        calculatePolarAngle: { x2: 1, y2: 1 },
      },
    };

    CallbackHandler.invoke = () => {};
    spyOn(CallbackHandler, 'invoke');
    spyOn(PolarUtils, 'isPolarActive').and.callFake(() => spyResults.PolarUtils.isPolarActive);

    spyOn(Calculate, 'calculatePolarAngle').and.callFake(() => spyResults.Calculate.calculatePolarAngle);
    spyOn(Calculate, 'setAndRenderPolygonPerimeter');
    spyOn(Calculate, 'setAndRenderPolygonArea');

    (ActiveCanvas.foregroundCanvas.getPointer as jasmine.Spy).and.callFake(
      () => spyResults.ActiveCanvas.foregroundCanvas.getPointer
    );

    FabricExtensionsPolyVertex.initialize();
    spyOn(ObjectFactory, 'buildLine').and.callThrough();
    spyOn(ObjectFactory, 'buildPolygon').and.callThrough();
    spyOn(ObjectFactory, 'buildPolyVertex').and.callThrough();

    spyOn(Utilities, 'resetActiveTool');
    spyOn(workspaceUtil, 'getDetailScale').and.returnValue({} as any);
  });

  describe(' Events ', () => {
    ['key:down-Enter', 'custom:endRun'].forEach(function (eventName) {
      const isKeyDownEnter = eventName === 'key:down-Enter';

      describe(`valid ${eventName}`, () => {
        beforeEach(() => {
          //draw points and lines of polygon
          CanvasMocks.drawCanvasLines(ActiveCanvas.foregroundCanvas, points);
        });

        it(`should build connectedPolygon`, function (done) {
          (dataSerializer.saveObjects as jasmine.Spy).and.callFake((polygons) => {
            addedPolygonOnCanvas = (ActiveCanvas.foregroundCanvas.add as jasmine.Spy).calls.mostRecent().args[0];
            expect(addedPolygonOnCanvas).toEqual(polygons[0]);
            done();
          });

          // create polygon
          isKeyDownEnter
            ? CanvasMocks.fireKeyDownEnter(ActiveCanvas.foregroundCanvas)
            : CanvasMocks.fireEndRun(ActiveCanvas.foregroundCanvas);

          expect(Calculate.setAndRenderPolygonPerimeter).toHaveBeenCalledWith(addedPolygonOnCanvas);
          expect(Calculate.setAndRenderPolygonArea).toHaveBeenCalledWith(addedPolygonOnCanvas);

          expect(ActiveCanvas.foregroundCanvas.remove).toHaveBeenCalled();
          expect(Utilities.resetActiveTool).toHaveBeenCalled();
        });

        it('should build connectedPolygon without transparency override', () => {
          isKeyDownEnter
            ? CanvasMocks.fireKeyDownEnter(ActiveCanvas.foregroundCanvas)
            : CanvasMocks.fireEndRun(ActiveCanvas.foregroundCanvas);

          expect(ObjectFactory.buildPolygon).toHaveBeenCalled();
          const options = (ObjectFactory.buildPolygon as jasmine.Spy).calls.mostRecent().args[0];
          expect(options.opacity).not.toBeDefined();
        });
      });

      describe(`invalid ${eventName}`, () => {
        [0, 1, 2].forEach((numberOfVertices) =>
          it(`should not end run if only ${numberOfVertices} vertices were drawn`, () => {
            const pointsToDraw = points.slice(0, numberOfVertices);
            CanvasMocks.drawCanvasLines(ActiveCanvas.foregroundCanvas, pointsToDraw, true);

            // create polygon
            isKeyDownEnter
              ? CanvasMocks.fireKeyDownEnter(ActiveCanvas.foregroundCanvas)
              : CanvasMocks.fireEndRun(ActiveCanvas.foregroundCanvas);

            expect(dataSerializer.saveObjects).not.toHaveBeenCalled();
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
            CanvasMocks.fireMouseUp(ActiveCanvas.foregroundCanvas, points[0]);

            const vertex = (ActiveCanvas.foregroundCanvas.add as jasmine.Spy).calls.all()[0].args[0];
            const line = (ActiveCanvas.foregroundCanvas.add as jasmine.Spy).calls.all()[1].args[0];

            isKeyDownEscape
              ? CanvasMocks.fireKeyDownEscape(ActiveCanvas.foregroundCanvas)
              : CanvasMocks.fireCancelRun(ActiveCanvas.foregroundCanvas, { isExternal });

            const removed = (
              (ActiveCanvas.foregroundCanvas.remove as jasmine.Spy).calls.all().map((x) => x.args) as any
            ).flat();
            expect(removed[0]).toEqual(vertex);
            expect(removed[1]).toEqual(line);
            expect(removed[2]).toEqual(ActiveCanvas.line1Text);

            expect(Utilities.resetActiveTool).toHaveBeenCalled();

            expect(CallbackHandler.invoke).toHaveBeenCalled();
            const external = (CallbackHandler.invoke as jasmine.Spy).calls.mostRecent().args[0].data.isExternal;
            if (isKeyDownEscape) {
              expect(external).toEqual(undefined);
            } else {
              expect(external).toEqual(isExternal);
            }
          });
        });
      });
    });

    describe('mouse:up', () => {
      it('should create the polyVertex and line controls', () => {
        CanvasMocks.fireMouseUp(ActiveCanvas.foregroundCanvas, points[0]);

        const vertex = (ActiveCanvas.foregroundCanvas.add as jasmine.Spy).calls.all()[0].args[0];
        const line = (ActiveCanvas.foregroundCanvas.add as jasmine.Spy).calls.all()[1].args[0];

        expect(vertex).not.toBeNull();
        expect(line).not.toBeNull();

        expect(vertex.type).toEqual('polyVertex');
        expect(line.type).toEqual('line');
      });

      it('should create the polyVertex and line controls on polar mode', () => {
        spyResults.PolarUtils.isPolarActive = true;

        // draw the first point and line
        const firstPoint = { x: 12, y: 45 };
        CanvasMocks.fireMouseUp(ActiveCanvas.foregroundCanvas, firstPoint);

        // move to new point and set polar point
        const polarPoint = { x2: 112, y2: 245 };
        const movedPoint = { x: 212, y: 345 };
        spyResults.Calculate.calculatePolarAngle = polarPoint;
        CanvasMocks.fireMouseMove(ActiveCanvas.foregroundCanvas, movedPoint);

        // fire mouseUp event in other point
        const mouseUpPoint = { x: 123, y: 456 };
        CanvasMocks.fireMouseUp(ActiveCanvas.foregroundCanvas, mouseUpPoint);

        const addCanvasCallCount = (ActiveCanvas.foregroundCanvas.add as jasmine.Spy).calls.count();

        const latestVertex = (ActiveCanvas.foregroundCanvas.add as jasmine.Spy).calls.all()[addCanvasCallCount - 2]
          .args[0];
        const latestLine = (ActiveCanvas.foregroundCanvas.add as jasmine.Spy).calls.all()[addCanvasCallCount - 1]
          .args[0];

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
        CanvasMocks.fireMouseUp(ActiveCanvas.foregroundCanvas, points[0]);

        expect(ObjectFactory.buildLine).toHaveBeenCalled();
        const options = (ObjectFactory.buildLine as jasmine.Spy).calls.mostRecent().args[0];
        expect(options.opacity).not.toBeDefined();
      });

      it('should build polyVertex without opacity override', () => {
        CanvasMocks.fireMouseUp(ActiveCanvas.foregroundCanvas, points[0]);

        expect(ObjectFactory.buildPolyVertex).toHaveBeenCalled();
        const options = (ObjectFactory.buildPolyVertex as jasmine.Spy).calls.mostRecent().args[0];
        expect(options.opacity).not.toBeDefined();
      });
      it('should do nothing when panMode is active', () => {
        ActiveMode.mode.name = MODES.pan;
        const pointer = { button: 2 };
        CanvasMocks.fireMouseUp(ActiveCanvas.foregroundCanvas, pointer);
        const options = ObjectFactory.buildPolyVertex as jasmine.Spy;
        expect(options).not.toHaveBeenCalled();
      });
    });

    describe('mouse:move', () => {
      it('should set coords x2, y2 for line', () => {
        const firstPoint = points[0];
        CanvasMocks.fireMouseUp(ActiveCanvas.foregroundCanvas, firstPoint);
        const line = (ActiveCanvas.foregroundCanvas.add as jasmine.Spy).calls.all()[1].args[0];

        expect(line.x1).toBe(firstPoint.x);
        expect(line.x2).toBe(firstPoint.x);
        expect(line.y1).toBe(firstPoint.y);
        expect(line.y2).toBe(firstPoint.y);

        // move mouse to second point
        const secondPoint = points[1];
        CanvasMocks.fireMouseMove(ActiveCanvas.foregroundCanvas, secondPoint);

        expect(line.x2).toBe(secondPoint.x);
        expect(line.y2).toBe(secondPoint.y);

        expect(ActiveCanvas.foregroundCanvas.requestRenderAll).toHaveBeenCalled();
      });

      it('should set coords x2, y2 for line on polar mode', () => {
        spyResults.PolarUtils.isPolarActive = true;
        const polarPoint = { x2: 123, y2: 456 };
        spyResults.Calculate.calculatePolarAngle = polarPoint;

        const firstPoint = points[0];
        CanvasMocks.fireMouseUp(ActiveCanvas.foregroundCanvas, firstPoint);
        const line = (ActiveCanvas.foregroundCanvas.add as jasmine.Spy).calls.all()[1].args[0];

        expect(line.x1).toBe(firstPoint.x);
        expect(line.x2).toBe(firstPoint.x);
        expect(line.y1).toBe(firstPoint.y);
        expect(line.y2).toBe(firstPoint.y);

        // move mouse to second point
        const secondPoint = points[1];
        CanvasMocks.fireMouseMove(ActiveCanvas.foregroundCanvas, secondPoint);

        expect(line.x2).toBe(polarPoint.x2);
        expect(line.y2).toBe(polarPoint.y2);

        expect(ActiveCanvas.foregroundCanvas.requestRenderAll).toHaveBeenCalled();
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
