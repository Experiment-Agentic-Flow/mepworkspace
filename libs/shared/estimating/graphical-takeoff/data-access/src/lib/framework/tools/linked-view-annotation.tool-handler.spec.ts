import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroup, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationSerializer } from '@hcworkspace/shared/estimating/annotations/util';
import { LinkedViewStep } from '@hcworkspace/shared/estimating/drawing-views/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SubJob } from '@hcworkspace/shared/estimating/estimates/model';
import { CanvasTool, MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import { LinkedViewService } from '../../services/linked-view.service';
import CallbackInvoker from '../core/callback-invoker';
import DataSerializer from '../core/data-serializer';
import Decoration from '../core/decoration';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import { LinkedViewAnnotationToolHandler } from './linked-view-annotation.tool-handler';

describe('LinkedViewAnnotationToolHandler', () => {
  let dataSerializer: DataSerializer;
  let decoration: Decoration;
  let objectFactory: ObjectFactory;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let utilities: Utilities;
  let tool: LinkedViewAnnotationToolHandler;
  let toolPrototype;
  let linkedViewService: LinkedViewService;
  let annotationSerializer: AnnotationSerializer;
  let estimatesApi: EstimatesApi;
  let drawingApi: DrawingsApi;
  let annotationsApi: AnnotationsApi;

  beforeEach(() => {
    dataSerializer = MockService(DataSerializer);
    jest.spyOn(dataSerializer, 'serializeObject').mockReturnValue(<any>{ id: '12345' });

    decoration = MockService(Decoration);
    spyOnAllFunctions(decoration);

    objectFactory = MockService(ObjectFactory);
    spyOnAllFunctions(objectFactory);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasMode() {
        return signal(MODES.select);
      },
      get canvasTool() {
        return signal({ name: AnnotationGroupType.linkedView, paused: false } as CanvasTool);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.backgroundCanvas = FabricCanvasMock.getCanvas();

    linkedViewService = MockService(LinkedViewService);
    spyOnAllFunctions(linkedViewService);

    annotationSerializer = MockService(AnnotationSerializer);
    spyOnAllFunctions(annotationSerializer);

    estimatesApi = MockService(EstimatesApi, {
      get selectedEstimateId() {
        return signal(null);
      },

      get selectedSubJob() {
        return signal(null);
      },
    });
    spyOnAllFunctions(estimatesApi);

    drawingApi = MockService(DrawingsApi, {
      get selectedDrawing() {
        return signal(null);
      },
    });
    spyOnAllFunctions(drawingApi);

    annotationsApi = MockService(AnnotationsApi, {
      get annotationGroups$() {
        return of([]);
      },
    });

    tool = TestBed.configureTestingModule({
      providers: [
        { provide: DataSerializer, useValue: dataSerializer },
        { provide: ObjectFactory, useValue: objectFactory },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: Utilities, useValue: utilities },
        { provide: AnnotationSerializer, useValue: annotationSerializer },
        { provide: LinkedViewService, useValue: linkedViewService },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: DrawingsApi, useValue: drawingApi },
        { provide: AnnotationsApi, useValue: annotationsApi },
      ],
    }).inject(LinkedViewAnnotationToolHandler);
    tool.initialize(ActiveCanvas.canvas);
    toolPrototype = Object.getPrototypeOf(tool);
    jest.spyOn(toolPrototype, 'resetToolState');

    ActiveMode.isPanning = false;
    jest.spyOn(CallbackInvoker, 'invoke').mockImplementation();
    jest.spyOn(CallbackInvoker, 'invokeNotify').mockImplementation();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('onMouseUp', () => {
    describe('if anything but left mouse clicked', () => {
      it('should do nothing', () => {
        const event = new MouseEvent('test', { button: 2 });

        jest.spyOn(tool, 'addLink');
        tool.onMouseUp({ e: event });
        expect(tool.addLink).not.toHaveBeenCalled();
      });
    });

    describe('if main button (left click) was pressed', () => {
      it('should do nothing if in pan mode', () => {
        jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockReturnValue(MODES.pan);
        const event = { e: { button: 0 } };
        jest.spyOn(tool, 'addLink');

        tool.onMouseUp({ e: event });

        expect(tool.addLink).not.toHaveBeenCalled();
      });

      it('should reset options if active tool is paused', () => {
        jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockReturnValue({
          name: AnnotationGroupType.linkedView,
          currentStep: LinkedViewStep.firstLinkAdded,
          paused: true,
        });
        jest.spyOn(tool, 'resetOptions');
        const event = new MouseEvent('test', { button: 0 });

        tool.onMouseUp({ e: event });

        expect(tool.resetOptions).toHaveBeenCalled();
      });

      it('should call addLink if active is not paused ', () => {
        const event = { e: { button: 0 } };

        jest.spyOn(tool, 'addLink').mockReturnValue();

        tool.onMouseUp(event);

        expect(tool.addLink).toHaveBeenCalledWith(event);
      });
    });
  });

  describe('isActive', () => {
    it('should return true if active tool name is linkedView', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(
        signal({
          name: AnnotationGroupType.linkedView,
          currentStep: LinkedViewStep.firstLinkAdded,
          paused: false,
        })
      );

      const isActive = tool.isActive();

      expect(isActive).toBe(true);
    });

    it('should return false if active tool name is not linkedView', () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(signal(undefined));

      const isActive = tool.isActive();

      expect(isActive).toBe(false);
    });
  });

  describe('addLink', () => {
    it('should load play2 SVG Icon and render the canvas', () => {
      const event = { e: { id: 'call_test' } };
      ActiveCanvas.canvas.getPointer = jest.fn().mockReturnValue({ x: 120, y: 450 });
      dataSerializer.serializeObject = jest.fn().mockReturnValue({ id: '12345' });
      jest.spyOn(ObjectUtils, 'generateGuid').mockReturnValue('group_test_id');
      jest.spyOn(ActiveCanvas.backgroundCanvas, 'getCanvasPanZoom').mockImplementation(() => {
        return { zoomValue: 123, absolutePanX: 456, absolutePanY: 789 };
      });
      jest.spyOn(objectFactory, 'buildLinkedView').mockReturnValue(<any>{ id: 'test' });

      const annotationGroup = {
        id: 'group_123',
        drawingId: 'draw_123',
      } as AnnotationGroup;
      jest.spyOn(annotationSerializer, 'getAnnotationObjectsAsAnnotationGroup').mockReturnValue(annotationGroup);

      const annotationGroups$ = new BehaviorSubject<AnnotationGroup[]>([annotationGroup] as AnnotationGroup[]);
      jest.spyOn(annotationsApi, 'annotationGroups$', 'get').mockReturnValue(annotationGroups$);

      jest.spyOn(linkedViewService, 'linkAdded');

      jest.spyOn(drawingApi, 'selectedDrawing').mockImplementation(signal({ id: 'draw_123' } as Drawing));
      jest.spyOn(estimatesApi, 'selectedEstimateId').mockImplementation(signal('estimate_123'));
      jest.spyOn(estimatesApi, 'selectedSubJob').mockImplementation(signal({ id: 'subjob_123' } as SubJob));

      tool.addLink(event);

      expect(dataSerializer.serializeObject).toHaveBeenCalledWith(<any>{ id: 'test' });
      expect(objectFactory.buildLinkedView).toHaveBeenCalledWith(
        expect.objectContaining({
          ordinal: 1,
          groupId: 'group_test_id',
          left: 120,
          top: 450,
        })
      );
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(ObjectUtils.generateGuid).toHaveBeenCalled();
      expect((ActiveCanvas.canvas.getPointer as jest.Mock).mock.calls[0]).toEqual([event.e]);
      expect(ActiveCanvas.backgroundCanvas.getCanvasPanZoom).toHaveBeenCalled();

      expect(linkedViewService.linkAdded).toHaveBeenCalledWith(
        expect.objectContaining({ drawingId: 'draw_123', id: 'group_123' }),
        { a: 123, b: 0, c: 0, d: 123, tx: 456, ty: 789 }
      );
    });
  });

  describe('cancelRun', () => {
    it('should remove the unsaved linked view annotations from the canvas and reset the tool state ', () => {
      const event = { e: { button: 0 } };
      const zoomPan: {
        zoomValue: number;
        absolutePanX: number;
        absolutePanY: number;
      } = {
        zoomValue: 123,
        absolutePanX: 456,
        absolutePanY: 789,
      };
      ActiveCanvas.canvas.getPointer = jest.fn().mockReturnValue({ x: 120, y: 450 });
      jest.spyOn(ActiveCanvas.canvas, 'getCanvasPanZoom').mockImplementation(() => {
        return zoomPan;
      });
      jest.spyOn(tool, 'resetLinkAnnotations');
      jest.spyOn(objectFactory, 'buildLinkedView').mockReturnValue(<any>{ id: 'test' });
      jest.spyOn(ObjectUtils, 'destroy').mockImplementation();
      tool.addLink(event);

      tool.cancelRun({ isExternal: null });

      expect(ObjectUtils.destroy).toHaveBeenCalledTimes(1);
      expect(toolPrototype.resetToolState).toHaveBeenCalled();
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(tool.resetLinkAnnotations).toHaveBeenCalled();
    });

    it('should not call destroy if there are no linked annotations to destroy ', () => {
      jest.spyOn(tool, 'resetLinkAnnotations').mockImplementation();
      jest.spyOn(ObjectUtils, 'destroy').mockImplementation();

      tool.cancelRun({ isExternal: null });

      expect(toolPrototype.resetToolState).toHaveBeenCalled();
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(tool.resetLinkAnnotations).toHaveBeenCalled();
      expect(ObjectUtils.destroy).not.toHaveBeenCalled();
    });
  });

  describe('endRun', () => {
    it('should reset the tool state and clear the stored values for linked view annotations', () => {
      jest.spyOn(tool, 'resetLinkAnnotations');

      tool.endRun();

      expect(toolPrototype.resetToolState).toHaveBeenCalled();
      expect(tool.resetLinkAnnotations).toHaveBeenCalled();
    });
  });

  describe('resetLinkAnnotations', () => {
    it('should reset the stored linked view annotations', () => {
      tool.resetLinkAnnotations();

      expect(tool['currentLinkAnnotations'].length).toBe(0);
    });
  });
});
