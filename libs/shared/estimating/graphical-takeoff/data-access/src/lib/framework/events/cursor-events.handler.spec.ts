import { TestBed } from '@angular/core/testing';
import { FabricObject } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock.spec';
import CursorEventsHandler from './cursor-events.handler';
import { CursorEventsProcessor } from './cursor-events.processor';

describe('CursorEventsHandler', () => {
  let handler: CursorEventsHandler;
  let processor: CursorEventsProcessor;
  let fabricEvent: fabric.IEvent;

  beforeEach(() => {
    processor = MockService(CursorEventsProcessor);
    spyOnAllFunctions(processor);

    fabricEvent = {
      e: { type: 'testMouseEvent' } as MouseEvent,
      target: { id: 'targetObjectId' } as any,
    } as fabric.IEvent;

    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.foregroundCanvas = FabricCanvasMock.getCanvas();

    handler = TestBed.configureTestingModule({
      providers: [
        {
          provide: CursorEventsProcessor,
          useValue: processor,
        },
      ],
    }).inject(CursorEventsHandler);
  });

  describe('bindCursorEvents', () => {
    describe('on upper-canvas contextmenu', () => {
      it('should prevent default', (done) => {
        spyOn(document, 'getElementsByClassName').and.callFake((className) => [{ className }] as any);
        spyOn(fabric.util, 'addListener').and.callFake((el, type, callback) => {
          if (el?.className !== 'upper-canvas' || type !== 'contextmenu') {
            return;
          }

          const preventDefault = jasmine.createSpy('preventDefault');
          callback({ preventDefault });
          expect(preventDefault).toHaveBeenCalled();

          done();
        });
        handler.bindCursorEvents();
      });
    });

    it('should bind mouse:down', () => {
      handler.bindCursorEvents();

      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('mouse:down', jasmine.anything());
      expect(ActiveCanvas.foregroundCanvas.on).toHaveBeenCalledWith('mouse:down', jasmine.anything());
      const callback = (ActiveCanvas.canvas.on as jasmine.Spy).calls.all().find((call) => call.args[0] === 'mouse:down')
        .args[1];
      expect(callback).toBeDefined();

      callback(fabricEvent);

      expect(processor.onMouseDown).toHaveBeenCalledWith(
        fabricEvent.e as MouseEvent,
        fabricEvent.target as FabricObject
      );
    });

    it('should bind mouse:up', () => {
      handler.bindCursorEvents();

      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('mouse:up', jasmine.anything());
      expect(ActiveCanvas.foregroundCanvas.on).toHaveBeenCalledWith('mouse:up', jasmine.anything());
      const callback = (ActiveCanvas.canvas.on as jasmine.Spy).calls.all().find((call) => call.args[0] === 'mouse:up')
        .args[1];
      expect(callback).toBeDefined();

      callback(fabricEvent);

      expect(processor.onMouseUp).toHaveBeenCalledWith(fabricEvent.e as MouseEvent);
    });

    it('should bind mouse:over', () => {
      handler.bindCursorEvents();

      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('mouse:over', jasmine.anything());
      expect(ActiveCanvas.foregroundCanvas.on).toHaveBeenCalledWith('mouse:over', jasmine.anything());
      const callback = (ActiveCanvas.canvas.on as jasmine.Spy).calls.all().find((call) => call.args[0] === 'mouse:over')
        .args[1];
      expect(callback).toBeDefined();

      callback(fabricEvent);

      expect(processor.onMouseOver).toHaveBeenCalledWith(fabricEvent.e as MouseEvent, fabricEvent.target);
    });

    it('should bind mouse:move', () => {
      handler.bindCursorEvents();

      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('mouse:move', jasmine.anything());
      expect(ActiveCanvas.foregroundCanvas.on).toHaveBeenCalledWith('mouse:move', jasmine.anything());
      const callback = (ActiveCanvas.canvas.on as jasmine.Spy).calls.all().find((call) => call.args[0] === 'mouse:move')
        .args[1];
      expect(callback).toBeDefined();

      callback(fabricEvent);

      expect(processor.onMouseMove).toHaveBeenCalledWith(fabricEvent.e as MouseEvent);
    });

    it('should bind mouse:out', () => {
      handler.bindCursorEvents();

      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('mouse:out', jasmine.anything());
      expect(ActiveCanvas.foregroundCanvas.on).toHaveBeenCalledWith('mouse:out', jasmine.anything());
      const callback = (ActiveCanvas.canvas.on as jasmine.Spy).calls.all().find((call) => call.args[0] === 'mouse:out')
        .args[1];
      expect(callback).toBeDefined();

      callback(fabricEvent);

      expect(processor.onMouseOut).toHaveBeenCalledWith();
    });
  });
});
