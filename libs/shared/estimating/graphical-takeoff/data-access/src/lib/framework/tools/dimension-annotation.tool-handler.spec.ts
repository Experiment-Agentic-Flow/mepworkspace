import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { CanvasTool, DecorationSpecialTypes, MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Canvas } from 'fabric/fabric-impl';
import { MockService } from 'ng-mocks';
import ActiveMode from '../+state/active-mode';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import Constants from '../config/constants';
import Calculate from '../core/calculate';
import CallbackInvoker from '../core/callback-invoker';
import Connection from '../core/connection';
import DataSerializer from '../core/data-serializer';
import Decoration from '../core/decoration';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { PolarUtils } from '../core/utilities.polar';
import WorkspaceUtil from '../core/utilities.workspace';
import { DimensionAnnotationToolHandler } from './dimension-annotation.tool-handler';

describe('DimensionAnnotationToolHandler', () => {
  let subject: DimensionAnnotationToolHandler;
  let connection: Connection;
  let decoration: Decoration;
  let workspaceUtil: WorkspaceUtil;
  let canvas: Canvas;
  let dataSerializer: DataSerializer;
  let objectFactory: ObjectFactory;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let utilities: Utilities;

  let spyResults;

  beforeEach(() => {
    connection = MockService(Connection);
    spyOnAllFunctions(connection);

    dataSerializer = MockService(DataSerializer);
    spyOnAllFunctions(dataSerializer);

    objectFactory = MockService(ObjectFactory);
    spyOnAllFunctions(objectFactory);
    (objectFactory.buildAmorphousVertex as jasmine.Spy).and.callFake(() =>
      Object.assign({}, spyResults.ObjectFactory.buildAmorphousVertex)
    );
    (objectFactory.buildLine as jasmine.Spy).and.callFake(() => Object.assign({}, spyResults.ObjectFactory.buildLine));

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasMode() {
        return signal(MODES.select);
      },
      get canvasTool() {
        return signal({ name: AnnotationGroupType.dimension } as CanvasTool);
      },
      get loadedDrawingScaleMultiplier() {
        return signal(1);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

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
          x1: 1,
          x2: 2,
          y1: 3,
          y2: 4,
          setCoords: () => undefined,
        },
      },
      PolarUtils: {
        getPointerOrPolarCoords: { x: 23, y: 76 },
      },
    };

    canvas = {
      add: jasmine.createSpy('canvas.add'),
      remove: jasmine.createSpy('canvas.remove'),
      getPointer: jasmine.createSpy('canvas.getPointer').and.callFake(() => spyResults.canvas.getPointer),
      requestRenderAll: jasmine.createSpy('canvas.requestRenderAll'),
    } as any;

    workspaceUtil = MockService(WorkspaceUtil);

    decoration = MockService(Decoration);
    spyOnAllFunctions(decoration);
    (decoration.drawLengthText as jasmine.Spy).and.callFake((text: string, options: any) =>
      Object.assign(
        { specialType: DecorationSpecialTypes.lengthDecoration, text: text, set: jasmine.createSpy('decoration.set') },
        options
      )
    );

    CallbackInvoker.invoke = () => {};
    spyOnAllFunctions(CallbackInvoker);

    spyOn(PolarUtils, 'getPointerOrPolarCoords').and.callFake(() => spyResults.PolarUtils.getPointerOrPolarCoords);

    spyOn(Calculate, 'lineAngle');

    spyOn(workspaceUtil, 'getDetailScale').and.returnValue({} as any);

    ActiveMode.isPanning = false;

    subject = TestBed.configureTestingModule({
      providers: [
        { provide: Connection, useValue: connection },
        { provide: DataSerializer, useValue: dataSerializer },
        { provide: Decoration, useValue: decoration },
        { provide: ObjectFactory, useValue: objectFactory },
        { provide: WorkspaceUtil, useValue: workspaceUtil },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: Utilities, useValue: utilities },
      ],
    }).inject(DimensionAnnotationToolHandler);
    subject.initialize(canvas);
  });

  describe('start run (mouse:up)', () => {
    it('should build line at pointer', () => {
      subject.onMouseUp({ e: new MouseEvent('test') });

      expect(objectFactory.buildLine).toHaveBeenCalled();

      const pCoords = spyResults.canvas.getPointer;
      const buildLineCoords = (objectFactory.buildLine as jasmine.Spy).calls.mostRecent().args[1];
      expect(buildLineCoords).toEqual([pCoords.x, pCoords.y, pCoords.x, pCoords.y]);
    });

    it('should call connect function after canvas', () => {
      subject.onMouseUp({ e: new MouseEvent('test') });

      expect(canvas.add).toHaveBeenCalledTimes(3);
      const connect = connection.connect as jasmine.Spy;
      expect(canvas.add).toHaveBeenCalledBefore(connect);
    });
  });

  describe('mouse:move', () => {
    describe('if run started', () => {
      it('should set line x2 and y2 at pointer/polar coords', () => {
        subject.onMouseUp({ e: new MouseEvent('test') });
        const line = (canvas.add as jasmine.Spy).calls.all()[0].args[0];
        spyOn(line, 'set');

        subject.onMouseMove({ e: new MouseEvent('test') });

        expect(PolarUtils.getPointerOrPolarCoords).toHaveBeenCalled();
        const pCoords = spyResults.PolarUtils.getPointerOrPolarCoords;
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
      expect(subject.cancelRun).toHaveBeenCalledWith({});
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
        const line = canvasAddCalls[1].args[0];
        const startVertex = canvasAddCalls[0].args[0];
        const endVertex = canvasAddCalls[2].args[0];

        const result = subject.cancelRun({ isExternal });

        const canvasRemoveCalls = (canvas.remove as jasmine.Spy).calls.all();
        expect(canvasRemoveCalls[0].args[0]).toBe(line);
        expect(canvasRemoveCalls[1].args[0]).toBe(startVertex);
        expect(canvasRemoveCalls[2].args[0]).toBe(endVertex);

        expect(sharedGraphicalTakeoffFacade.resetActiveTool).toHaveBeenCalled();

        expect(result.isExternal).toBe(isExternal);
      });
    });
  });
});
