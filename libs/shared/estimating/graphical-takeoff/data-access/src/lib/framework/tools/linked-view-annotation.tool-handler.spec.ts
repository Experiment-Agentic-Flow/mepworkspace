import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { CANVAS_CALLBACK_NAME, CanvasTool, MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock.spec';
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

  beforeEach(() => {
    dataSerializer = MockService(DataSerializer);
    spyOn(dataSerializer, 'serializeObject').and.returnValue(<any>{ id: '12345' });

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

    tool = TestBed.configureTestingModule({
      providers: [
        { provide: DataSerializer, useValue: dataSerializer },
        { provide: ObjectFactory, useValue: objectFactory },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: Utilities, useValue: utilities },
      ],
    }).inject(LinkedViewAnnotationToolHandler);
    tool.initialize(ActiveCanvas.canvas);
    toolPrototype = Object.getPrototypeOf(tool);
    spyOn(toolPrototype, 'resetToolState');

    ActiveMode.isPanning = false;
    spyOn(CallbackInvoker, 'invoke');
    spyOn(CallbackInvoker, 'invokeNotify');
  });

  afterEach(() => {
    ActiveRun.run = [];
  });

  describe('onMouseUp', () => {
    describe('if anything but left mouse clicked', () => {
      it('should do nothing', () => {
        const event = new MouseEvent('test', { button: 2 });

        spyOn(tool, 'addLink');
        tool.onMouseUp({ e: event });
        expect(tool.addLink).not.toHaveBeenCalled();
      });
    });

    describe('if main button (left click) was pressed', () => {
      it('should do nothing if in pan mode', () => {
        spyOnProperty(sharedGraphicalTakeoffFacade, 'canvasMode', 'get').and.returnValue(signal<MODES>(MODES.pan));
        const event = { e: { button: 0 } };
        spyOn(tool, 'addLink');

        tool.onMouseUp({ e: event });

        expect(tool.addLink).not.toHaveBeenCalled();
      });

      it('should reset options if active tool is paused', () => {
        spyOnProperty(sharedGraphicalTakeoffFacade, 'canvasTool', 'get').and.returnValue(
          signal({
            name: AnnotationGroupType.linkedView,
            paused: true,
          })
        );
        spyOn(tool, 'resetOptions');
        const event = new MouseEvent('test', { button: 0 });

        tool.onMouseUp({ e: event });

        expect(tool.resetOptions).toHaveBeenCalled();
      });

      it('should call addLink if active is not paused ', () => {
        const event = { e: { button: 0 } };

        spyOn(tool, 'addLink').and.returnValue();

        tool.onMouseUp(event);

        expect(tool.addLink).toHaveBeenCalledWith(event);
      });
    });
  });

  describe('isActive', () => {
    it('should return true if active tool name is linkedView', () => {
      spyOnProperty(sharedGraphicalTakeoffFacade, 'canvasTool', 'get').and.returnValue(
        signal({
          name: AnnotationGroupType.linkedView,
          paused: false,
        })
      );

      const isActive = tool.isActive();

      expect(isActive).toBe(true);
    });

    it('should return false if active tool name is not linkedView', () => {
      spyOnProperty(sharedGraphicalTakeoffFacade, 'canvasTool', 'get').and.returnValue(signal(undefined));

      const isActive = tool.isActive();

      expect(isActive).toBe(false);
    });
  });

  describe('addLink', () => {
    it('should load play2 SVG Icon and render the canvas', () => {
      const event = { e: { id: 'call_test' } };
      (ActiveCanvas.canvas.getPointer as jasmine.Spy).and.returnValue({ x: 120, y: 450 });
      (dataSerializer.serializeObject as jasmine.Spy).and.returnValue({ id: '12345' });
      spyOn(ObjectUtils, 'generateGuid').and.returnValue('group_test_id');
      spyOn(ActiveCanvas.backgroundCanvas, 'getCanvasPanZoom').and.returnValue({
        zoomValue: 123,
        absolutePanX: 456,
        absolutePanY: 789,
      });
      (objectFactory.buildLinkedView as jasmine.Spy).and.returnValue(<any>{ id: 'test' });

      tool.addLink(event);

      expect(dataSerializer.serializeObject).toHaveBeenCalledWith(<any>{ id: 'test' });
      expect(objectFactory.buildLinkedView).toHaveBeenCalledWith(
        jasmine.objectContaining({
          ordinal: 1,
          groupId: 'group_test_id',
          left: 120,
          top: 450,
        })
      );
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(ObjectUtils.generateGuid).toHaveBeenCalled();
      expect((ActiveCanvas.canvas.getPointer as jasmine.Spy).calls.argsFor(0)).toEqual([event.e]);
      expect(ActiveCanvas.backgroundCanvas.getCanvasPanZoom).toHaveBeenCalled();
      expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.linkedViewPointPlaced, {
        linkData: [{ id: '12345' }],
        viewport: { zoomValue: 123, absolutePanX: 456, absolutePanY: 789 },
      });
    });
  });

  describe('cancelRun', () => {
    it('should remove the unsaved linked view annotations from the canvas and reset the tool state ', () => {
      const event = { e: { button: 0 } };
      (ActiveCanvas.canvas.getPointer as jasmine.Spy).and.returnValue({ x: 120, y: 450 });
      spyOn(ActiveCanvas.backgroundCanvas, 'getCanvasPanZoom').and.returnValue({
        zoomValue: 123,
        absolutePanX: 456,
        absolutePanY: 789,
      });
      spyOn(tool, 'resetLinkAnnotations');
      (objectFactory.buildLinkedView as jasmine.Spy).and.returnValue(<any>{ id: 'test' });
      spyOn(ObjectUtils, 'destroy');
      tool.addLink(event);

      tool.cancelRun({ isExternal: null });

      expect(ObjectUtils.destroy).toHaveBeenCalledTimes(1);
      expect(toolPrototype.resetToolState).toHaveBeenCalled();
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(tool.resetLinkAnnotations).toHaveBeenCalled();
    });

    it('should not call destroy if there are no linked annotations to destroy ', () => {
      spyOn(tool, 'resetLinkAnnotations');
      spyOn(ObjectUtils, 'destroy');

      tool.cancelRun({ isExternal: null });

      expect(toolPrototype.resetToolState).toHaveBeenCalled();
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(tool.resetLinkAnnotations).toHaveBeenCalled();
      expect(ObjectUtils.destroy).not.toHaveBeenCalled();
    });
  });

  describe('endRun', () => {
    it('should reset the tool state and clear the stored values for linked view annotations', () => {
      spyOn(tool, 'resetLinkAnnotations');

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
