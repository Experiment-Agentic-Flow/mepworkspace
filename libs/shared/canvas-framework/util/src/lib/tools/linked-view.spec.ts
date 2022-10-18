import { fakeAsync, flush } from '@angular/core/testing';
import { AnnotationsConstants, ObjectUtils } from '@hcworkspace/shared/estimating/annotations/util';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/canvas-framework/model';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import { MODES } from '../config/constants';
import CallbackInvoker from '../core/callback-invoker';
import DataSerializer from '../core/data-serializer';
import Decoration from '../core/decoration';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import LinkedViewTool from './linked-view';

describe('LinkedViewTool', () => {
  let dataSerializer: DataSerializer;
  let decoration: Decoration;
  let linkedViewTool: LinkedViewTool;
  let toolPrototype;

  beforeEach(() => {
    dataSerializer = MockService(DataSerializer);
    spyOn(dataSerializer, 'serializeObject').and.returnValue(<any>{ id: '12345' });

    decoration = MockService(Decoration);
    spyOnAllFunctions(decoration);

    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.backgroundCanvas = FabricCanvasMock.getCanvas();
    linkedViewTool = new LinkedViewTool(dataSerializer);
    linkedViewTool.initialize(ActiveCanvas.canvas);
    toolPrototype = Object.getPrototypeOf(linkedViewTool);
    spyOn(toolPrototype, 'resetToolState');

    ActiveTool.setDefaultTool();
    ActiveMode.mode.name = MODES.select;
    ActiveMode.isPanning = false;
    ActiveTool.tool.name = AnnotationsConstants.GROUP_TYPE.linkedView;
    ActiveTool.tool.paused = false;
    spyOn(CallbackInvoker, 'invoke');
    spyOn(Utilities, 'resetActiveTool').and.returnValue();
  });

  afterEach(() => {
    ActiveTool.setDefaultTool();
    ActiveRun.run = [];
  });

  describe('onMouseUp', () => {
    describe('if anything but left mouse clicked', () => {
      it('should do nothing', () => {
        const event = new MouseEvent('test', { button: 2 });

        spyOn(linkedViewTool, 'addLink');
        linkedViewTool.onMouseUp({ e: event });
        expect(linkedViewTool.addLink).not.toHaveBeenCalled();
      });
    });

    describe('if main button (left click) was pressed', () => {
      it('should do nothing if in pan mode', () => {
        ActiveMode.mode.name = MODES.pan;
        const event = { e: { button: 0 } };
        spyOn(linkedViewTool, 'addLink');

        linkedViewTool.onMouseUp({ e: event });

        expect(linkedViewTool.addLink).not.toHaveBeenCalled();
      });

      it('should reset options if active tool is paused', () => {
        ActiveTool.tool.paused = true;
        spyOn(linkedViewTool, 'resetOptions');
        const event = new MouseEvent('test', { button: 0 });

        linkedViewTool.onMouseUp({ e: event });

        expect(linkedViewTool.resetOptions).toHaveBeenCalled();
      });

      it('should call addLink if active is not paused ', () => {
        const event = { e: { button: 0 } };

        spyOn(linkedViewTool, 'addLink').and.returnValue();

        linkedViewTool.onMouseUp(event);

        expect(linkedViewTool.addLink).toHaveBeenCalledWith(event);
      });
    });
  });

  describe('isActive', () => {
    it('should return true if active tool name is linkedView', () => {
      ActiveTool.tool.name = 'linkedView';

      const isActive = linkedViewTool.isActive();

      expect(isActive).toBe(true);
    });

    it('should return false if active tool name is not linkedView', () => {
      ActiveTool.tool.name = 'test';

      const isActive = linkedViewTool.isActive();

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
      spyOn(ObjectFactory, 'buildLinkedView').and.returnValue(<any>{ id: 'test' });

      linkedViewTool.addLink(event);

      expect(dataSerializer.serializeObject).toHaveBeenCalledWith(<any>{ id: 'test' });
      expect(ObjectFactory.buildLinkedView).toHaveBeenCalledWith(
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
      expect(CallbackInvoker.invoke).toHaveBeenCalledWith({
        name: CANVAS_CALLBACK_NAME.linkedViewPointPlaced,
        type: 'notify',
        data: {
          linkData: [{ id: '12345' }],
          viewport: { zoomValue: 123, absolutePanX: 456, absolutePanY: 789 },
        },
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
      spyOn(linkedViewTool, 'resetLinkAnnotations');
      spyOn(ObjectFactory, 'buildLinkedView').and.returnValue(<any>{ id: 'test' });
      spyOn(ObjectUtils, 'destroy');
      linkedViewTool.addLink(event);

      linkedViewTool.cancelRun({ isExternal: null });

      expect(ObjectUtils.destroy).toHaveBeenCalledTimes(1);
      expect(toolPrototype.resetToolState).toHaveBeenCalled();
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(linkedViewTool.resetLinkAnnotations).toHaveBeenCalled();
    });

    it('should not call destroy if there are no linked annotations to destroy ', () => {
      spyOn(linkedViewTool, 'resetLinkAnnotations');
      spyOn(ObjectUtils, 'destroy');

      linkedViewTool.cancelRun({ isExternal: null });

      expect(toolPrototype.resetToolState).toHaveBeenCalled();
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
      expect(linkedViewTool.resetLinkAnnotations).toHaveBeenCalled();
      expect(ObjectUtils.destroy).not.toHaveBeenCalled();
    });
  });

  describe('endRun', () => {
    it('should reset the tool state and clear the stored values for linked view annotations', () => {
      spyOn(linkedViewTool, 'resetLinkAnnotations');

      linkedViewTool.endRun();

      expect(toolPrototype.resetToolState).toHaveBeenCalled();
      expect(linkedViewTool.resetLinkAnnotations).toHaveBeenCalled();
    });
  });

  describe('resetLinkAnnotations', () => {
    it('should reset the stored linked view annotations', () => {
      linkedViewTool.resetLinkAnnotations();

      expect(linkedViewTool['currentLinkAnnotations'].length).toBe(0);
    });
  });
});
