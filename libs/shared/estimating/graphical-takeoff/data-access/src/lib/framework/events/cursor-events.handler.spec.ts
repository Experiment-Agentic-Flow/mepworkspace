import { TestBed } from '@angular/core/testing';
import { FabricObject } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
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
        jest.spyOn(document, 'getElementsByClassName').mockImplementation((className) => [{ className }] as any);
        jest.spyOn(fabric.util, 'addListener').mockImplementation((el, type, callback) => {
          if (el?.className !== 'upper-canvas' || type !== 'contextmenu') {
            return;
          }

          const preventDefault = jest.fn().mockName('preventDefault');
          callback({ preventDefault });
          expect(preventDefault).toHaveBeenCalled();

          done();
        });
        handler.bindCursorEvents();
      });
    });

    it('should bind mouse:down', () => {
      handler.bindCursorEvents();

      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('mouse:down', expect.anything());
      expect(ActiveCanvas.foregroundCanvas.on).toHaveBeenCalledWith('mouse:down', expect.anything());
      const callback = jest.spyOn(ActiveCanvas.canvas, 'on').mock.calls.find((call) => call[0] === 'mouse:down')[1];
      expect(callback).toBeDefined();

      callback(fabricEvent);

      expect(processor.onMouseDown).toHaveBeenCalledWith(
        fabricEvent.e as MouseEvent,
        fabricEvent.target as FabricObject
      );
    });

    it('should bind mouse:up', () => {
      handler.bindCursorEvents();

      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('mouse:up', expect.anything());
      expect(ActiveCanvas.foregroundCanvas.on).toHaveBeenCalledWith('mouse:up', expect.anything());
      const callback = jest.spyOn(ActiveCanvas.canvas, 'on').mock.calls.find((call) => call[0] === 'mouse:up')[1];
      expect(callback).toBeDefined();

      callback(fabricEvent);

      expect(processor.onMouseUp).toHaveBeenCalledWith(fabricEvent.e as MouseEvent, fabricEvent.target as FabricObject);
    });

    it('should bind mouse:over', () => {
      handler.bindCursorEvents();

      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('mouse:over', expect.anything());
      expect(ActiveCanvas.foregroundCanvas.on).toHaveBeenCalledWith('mouse:over', expect.anything());
      const callback = jest.spyOn(ActiveCanvas.canvas, 'on').mock.calls.find((call) => call[0] === 'mouse:over')[1];
      expect(callback).toBeDefined();

      callback(fabricEvent);

      expect(processor.onMouseOver).toHaveBeenCalledWith(
        fabricEvent.e as MouseEvent,
        fabricEvent.target as FabricObject
      );
    });

    it('should bind mouse:move', () => {
      handler.bindCursorEvents();

      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('mouse:move', expect.anything());
      expect(ActiveCanvas.foregroundCanvas.on).toHaveBeenCalledWith('mouse:move', expect.anything());
      const callback = jest.spyOn(ActiveCanvas.canvas, 'on').mock.calls.find((call) => call[0] === 'mouse:move')[1];
      expect(callback).toBeDefined();

      callback(fabricEvent);

      expect(processor.onMouseMove).toHaveBeenCalledWith(fabricEvent.e as MouseEvent);
    });

    it('should bind mouse:out', () => {
      handler.bindCursorEvents();

      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('mouse:out', expect.anything());
      expect(ActiveCanvas.foregroundCanvas.on).toHaveBeenCalledWith('mouse:out', expect.anything());
      const callback = jest.spyOn(ActiveCanvas.canvas, 'on').mock.calls.find((call) => call[0] === 'mouse:out')[1];
      expect(callback).toBeDefined();

      callback(fabricEvent);

      expect(processor.onMouseOut).toHaveBeenCalledWith();
    });
  });
});
