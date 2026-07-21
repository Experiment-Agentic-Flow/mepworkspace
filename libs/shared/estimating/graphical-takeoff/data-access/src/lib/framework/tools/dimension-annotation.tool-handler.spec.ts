import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { CanvasTool, DecorationSpecialTypes, MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { Canvas } from 'fabric/fabric-impl';
import { MockService } from 'ng-mocks';
import ActiveMode from '../+state/active-mode';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import Constants from '../config/constants';
import { AnnotationSaveProcessor } from '../core/annotation-save-processor';
import Calculate from '../core/calculate';
import Connection from '../core/connection';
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
  let annotationSaveProcessor: AnnotationSaveProcessor;
  let objectFactory: ObjectFactory;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let utilities: Utilities;

  let spyResults;

  beforeEach(() => {
    connection = MockService(Connection);
    spyOnAllFunctions(connection);

    annotationSaveProcessor = MockService(AnnotationSaveProcessor);
    spyOnAllFunctions(annotationSaveProcessor);

    objectFactory = MockService(ObjectFactory);
    spyOnAllFunctions(objectFactory);
    jest
      .spyOn(objectFactory, 'buildAmorphousVertex')
      .mockImplementation((options: any) =>
        Object.assign({}, spyResults.ObjectFactory.buildAmorphousVertex, { groupType: options.groupType })
      );
    jest
      .spyOn(objectFactory, 'buildLine')
      .mockImplementation((options: any) =>
        Object.assign({}, spyResults.ObjectFactory.buildLine, { groupType: options.groupType })
      );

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
      add: jest.fn().mockName('canvas.add'),
      remove: jest.fn().mockName('canvas.remove'),
      getPointer: jest
        .fn()
        .mockName('canvas.getPointer')
        .mockImplementation(() => spyResults.canvas.getPointer),
      requestRenderAll: jest.fn().mockName('canvas.requestRenderAll'),
    } as any;

    workspaceUtil = MockService(WorkspaceUtil);

    decoration = MockService(Decoration);
    spyOnAllFunctions(decoration);
    decoration.drawLengthText = jest.fn().mockImplementation((text: string, options: any) =>
      Object.assign(
        {
          specialType: DecorationSpecialTypes.lengthDecoration,
          text: text,
          set: jest.fn().mockName('decoration.set'),
        },
        options
      )
    );

    jest
      .spyOn(PolarUtils, 'getPointerOrPolarCoords')
      .mockImplementation(() => spyResults.PolarUtils.getPointerOrPolarCoords);

    jest.spyOn(Calculate, 'lineAngle');

    // Provide concrete detail scale values so saved annotations have defined properties
    jest
      .spyOn(workspaceUtil, 'getDetailScale')
      .mockReturnValue({ detailScaleMultiplier: 1.25, workspaceId: 'workspace-123' } as any);

    ActiveMode.isPanning = false;

    subject = TestBed.configureTestingModule({
      providers: [
        { provide: Connection, useValue: connection },
        { provide: AnnotationSaveProcessor, useValue: annotationSaveProcessor },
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
      expect(decoration.setSessionOverrides).toHaveBeenCalledWith({ showSegmentLengths: 'always' });

      const pCoords = spyResults.canvas.getPointer;
      const buildLineCoords = jest.spyOn(objectFactory, 'buildLine').mock.lastCall[1];
      expect(buildLineCoords).toEqual([pCoords.x, pCoords.y, pCoords.x, pCoords.y]);
    });

    it('should call connect function after canvas', () => {
      subject.onMouseUp({ e: new MouseEvent('test') });

      expect(canvas.add).toHaveBeenCalledTimes(3);
      const connect = connection.connect as jest.Mock;
      expect(canvas.add).toHaveBeenCalledBefore(connect);
    });

    it('should save the annotation objects', () => {
      subject.onMouseUp({ e: new MouseEvent('test') });
      expect(annotationSaveProcessor.saveAnnotationObjects).not.toHaveBeenCalled();

      let capturedAnnotations = [];
      let capturedOptions;
      (annotationSaveProcessor.saveAnnotationObjects as jest.Mock).mockImplementation((ann, opts) => {
        capturedAnnotations = [...ann];
        capturedOptions = { ...opts };
      });
      subject.onMouseUp({ e: new MouseEvent('test') });

      expect(utilities.moveObjectsToMainCanvas).toHaveBeenCalledTimes(1);
      expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalledTimes(1);
      expect(capturedAnnotations).toHaveLength(3);

      const canvasAddCalls = jest.spyOn(canvas, 'add').mock.calls;
      const startVertex = canvasAddCalls[1][0];
      const line = canvasAddCalls[0][0];
      const endVertex = canvasAddCalls[2][0];

      expect(capturedAnnotations[0]).toBe(startVertex);
      expect(capturedAnnotations[1]).toBe(line);
      expect(capturedAnnotations[2]).toBe(endVertex);

      expect(startVertex.type).toBe('amorphousVertex');
      expect(line.type).toBe('line');
      expect(endVertex.type).toBe('amorphousVertex');

      capturedAnnotations.forEach((obj) => {
        expect(obj).toEqual(
          expect.objectContaining({
            groupType: AnnotationGroupType.dimension,
            workspaceId: 'workspace-123',
            detailScaleMultiplier: 1.25,
          })
        );
      });

      expect(decoration.clearSessionOverrides).toHaveBeenCalled();
    });
  });

  describe('mouse:move', () => {
    describe('if run started', () => {
      it('should set line x2 and y2 at pointer/polar coords', () => {
        subject.onMouseUp({ e: new MouseEvent('test') });
        const line = jest.spyOn(canvas, 'add').mock.calls[0][0];
        jest.spyOn(line, 'set');

        subject.onMouseMove({ e: new MouseEvent('test') });

        expect(PolarUtils.getPointerOrPolarCoords).toHaveBeenCalled();
        const pCoords = spyResults.PolarUtils.getPointerOrPolarCoords;
        expect(line.set).toHaveBeenCalledWith({ x2: pCoords.x, y2: pCoords.y, scaleX: 1, scaleY: 1 });
      });
    });
  });

  describe('onKeyDown', () => {
    beforeEach(() => {
      jest.spyOn(subject, 'cancelRun');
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

        const canvasAddCalls = jest.spyOn(canvas, 'add').mock.calls;
        const line = canvasAddCalls[1][0];
        const startVertex = canvasAddCalls[0][0];
        const endVertex = canvasAddCalls[2][0];

        const result = subject.cancelRun({ isExternal });

        const canvasRemoveCalls = jest.spyOn(canvas, 'remove').mock.calls;
        expect(canvasRemoveCalls[0][0]).toBe(line);
        expect(canvasRemoveCalls[1][0]).toBe(startVertex);
        expect(canvasRemoveCalls[2][0]).toBe(endVertex);

        expect(sharedGraphicalTakeoffFacade.resetActiveTool).toHaveBeenCalled();
        expect(decoration.clearSessionOverrides).toHaveBeenCalled();

        expect(result.isExternal).toBe(isExternal);
      });
    });
  });
});
