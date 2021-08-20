import { TestBed } from '@angular/core/testing';
import { fabric } from 'fabric';
import ActiveCanvas from '../+state/active-canvas';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import CursorEventsHandler from './cursor-events.handler';
import { CursorEventsProcessor } from './cursor-events.processor';
import { MockService } from 'ng-mocks';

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
    it('should bind mouse:down', () => {
      handler.bindCursorEvents();

      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('mouse:down', jasmine.anything());
      const callback = (ActiveCanvas.canvas.on as jasmine.Spy).calls.all().find((call) => call.args[0] === 'mouse:down')
        .args[1];
      expect(callback).toBeDefined();

      callback(fabricEvent);

      expect(processor.onMouseDown).toHaveBeenCalledWith(fabricEvent.e, fabricEvent.target);
    });

    it('should bind mouse:up', () => {
      handler.bindCursorEvents();

      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('mouse:up', jasmine.anything());
      const callback = (ActiveCanvas.canvas.on as jasmine.Spy).calls.all().find((call) => call.args[0] === 'mouse:up')
        .args[1];
      expect(callback).toBeDefined();

      callback(fabricEvent);

      expect(processor.onMouseUp).toHaveBeenCalledWith(fabricEvent.e);
    });

    it('should bind mouse:over', () => {
      handler.bindCursorEvents();

      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('mouse:over', jasmine.anything());
      const callback = (ActiveCanvas.canvas.on as jasmine.Spy).calls.all().find((call) => call.args[0] === 'mouse:over')
        .args[1];
      expect(callback).toBeDefined();

      callback(fabricEvent);

      expect(processor.onMouseOver).toHaveBeenCalledWith(fabricEvent.e, fabricEvent.target);
    });

    it('should bind mouse:move', () => {
      handler.bindCursorEvents();

      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('mouse:move', jasmine.anything());
      const callback = (ActiveCanvas.canvas.on as jasmine.Spy).calls.all().find((call) => call.args[0] === 'mouse:move')
        .args[1];
      expect(callback).toBeDefined();

      callback(fabricEvent);

      expect(processor.onMouseMove).toHaveBeenCalledWith(fabricEvent.e);
    });

    it('should bind mouse:out', () => {
      handler.bindCursorEvents();

      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('mouse:out', jasmine.anything());
      const callback = (ActiveCanvas.canvas.on as jasmine.Spy).calls.all().find((call) => call.args[0] === 'mouse:out')
        .args[1];
      expect(callback).toBeDefined();

      callback(fabricEvent);

      expect(processor.onMouseOut).toHaveBeenCalledWith();
    });
  });
});
