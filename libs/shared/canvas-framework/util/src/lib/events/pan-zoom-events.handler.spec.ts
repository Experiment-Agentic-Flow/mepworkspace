import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import PanZoomEventsHandler from './pan-zoom-events.handler';
import PanZoomEventsProcessor from './pan-zoom-events.processor';

describe('PanZoomEventsHandler', () => {
  let handler: PanZoomEventsHandler;
  let processor: PanZoomEventsProcessor;
  let fabricEvent: fabric.IEvent;

  beforeEach(() => {
    processor = MockService(PanZoomEventsProcessor);
    spyOnAllFunctions(processor);

    fabricEvent = {
      e: { type: 'testMouseEvent' } as any,
      target: { id: 'targetObjectId' } as any,
    } as fabric.IEvent;

    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.foregroundCanvas = FabricCanvasMock.getCanvas();

    handler = TestBed.configureTestingModule({
      providers: [
        {
          provide: PanZoomEventsProcessor,
          useValue: processor,
        },
      ],
    }).inject(PanZoomEventsHandler);
  });

  describe('bindPanZoomEvents', () => {
    it('should bind mouse:down:before', () => {
      handler.bindPanZoomEvents();

      const eventName = 'mouse:down:before';

      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith(eventName, jasmine.anything());
      expect(ActiveCanvas.foregroundCanvas.on).toHaveBeenCalledWith(eventName, jasmine.anything());
      const callback = (ActiveCanvas.canvas.on as jasmine.Spy).calls.all().find((call) => call.args[0] === eventName)
        .args[1];
      expect(callback).toBeDefined();

      callback(fabricEvent);

      expect(processor.onMouseDownBefore).toHaveBeenCalledWith(fabricEvent.e as MouseEvent);
    });

    it('should call onMouseUpAfter after mouse:up event', fakeAsync(() => {
      handler.bindPanZoomEvents();

      const eventName = 'mouse:up';

      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith(eventName, jasmine.anything());
      expect(ActiveCanvas.foregroundCanvas.on).toHaveBeenCalledWith(eventName, jasmine.anything());
      const callback = (ActiveCanvas.canvas.on as jasmine.Spy).calls.all().find((call) => call.args[0] === eventName)
        .args[1];
      expect(callback).toBeDefined();

      const mouseEvent = new MouseEvent('testMouseEvent')
      callback(mouseEvent);

      expect(processor.onMouseUp).toHaveBeenCalledWith(fabricEvent.e as MouseEvent);
      expect(processor.onMouseUpAfter).not.toHaveBeenCalled();
      tick();
      expect(processor.onMouseUpAfter).toHaveBeenCalled();
      
    }));
  });
});
