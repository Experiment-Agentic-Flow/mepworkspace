import { TestBed } from '@angular/core/testing';
import ActiveCanvas from '../+state/active-canvas';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import CallbackHandler from '../core/callback-handler';
import { ContextProcessor } from './context.processor';
import { CursorEventsProcessor } from './cursor-events.processor';

describe('CursorEventsProcessor', () => {
  let processor: CursorEventsProcessor;
  let mouseEvent: MouseEvent;
  let target;

  beforeEach(() => {
    mouseEvent = {
      which: 1,
      offsetX: 444,
      offsetY: 555,
    } as MouseEvent;

    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();

    spyOn(CallbackHandler, 'invoke');

    processor = TestBed.configureTestingModule({
      providers: [
        {
          provide: ContextProcessor,
          useValue: {},
        },
      ],
    }).inject(CursorEventsProcessor);
  });

  describe('on mouse:down', () => {
    it_shouldRegisterMostRecentMouseEvent(() => {
      processor.onMouseDown(mouseEvent, target);
    });
  });

  describe('on mouse:up', () => {
    it_shouldRegisterMostRecentMouseEvent(() => {
      processor.onMouseUp(mouseEvent);
    });
  });

  describe('on mouse:over', () => {
    it_shouldRegisterMostRecentMouseEvent(() => {
      processor.onMouseOver(mouseEvent, target);
    });
  });

  describe('on mouse:move', () => {
    it_shouldRegisterMostRecentMouseEvent(() => {
      processor.onMouseMove(mouseEvent);
    });
  });

  describe('getLastCanvasPointer()', () => {
    it('should return the last canvas pointer after mouse down', () => {
      shouldGetLastCanvasPointer(() => {
        processor.onMouseDown(mouseEvent, target);
      });
    });

    it('should return the last canvas pointer after mouse up', () => {
      shouldGetLastCanvasPointer(() => {
        processor.onMouseUp(mouseEvent);
      });
    });

    it('should return the last canvas pointer after mouse over', () => {
      shouldGetLastCanvasPointer(() => {
        processor.onMouseOver(mouseEvent, target);
      });
    });

    it('should return the last canvas pointer after mouse move', () => {
      shouldGetLastCanvasPointer(() => {
        processor.onMouseMove(mouseEvent);
      });
    });

    it('should return the center canvas pointer after mouse out', () => {
      shouldGetCenterCanvasPointer(() => {
        processor.onMouseDown(mouseEvent, target);
        processor.onMouseOut();
      });

      shouldGetCenterCanvasPointer(() => {
        processor.onMouseUp(mouseEvent);
        processor.onMouseOut();
      });

      shouldGetCenterCanvasPointer(() => {
        processor.onMouseOver(mouseEvent, target);
        processor.onMouseOut();
      });

      shouldGetCenterCanvasPointer(() => {
        processor.onMouseMove(mouseEvent);
        processor.onMouseOut();
      });
    });
  });

  function it_shouldRegisterMostRecentMouseEvent(callback: Function) {
    it('should register most recent mouse event', () => {
      callback();

      processor.getLastCanvasPointer();

      expect(ActiveCanvas.canvas.getPointer).toHaveBeenCalledWith(mouseEvent);
    });
  }

  function shouldGetLastCanvasPointer(callback: Function) {
    (ActiveCanvas.canvas.getPointer as jasmine.Spy).and.callFake(() => ({ x: 56, y: 78 }));
  
    callback();

    const lastPoint = processor.getLastCanvasPointer();

    expect(ActiveCanvas.canvas.getPointer).toHaveBeenCalledWith(mouseEvent);
    expect(lastPoint.x).toBe(56);
    expect(lastPoint.y).toBe(78);

    expect(ActiveCanvas.canvas.getVpCenter).not.toHaveBeenCalled();
  }

  function shouldGetCenterCanvasPointer(callback: Function) {
    (ActiveCanvas.canvas.getVpCenter as jasmine.Spy).and.callFake(() => ({ x: 12, y: 34 }));

    callback();

    const canvasPointer = processor.getLastCanvasPointer();

    expect(ActiveCanvas.canvas.getPointer).not.toHaveBeenCalled();
    expect(ActiveCanvas.canvas.getVpCenter).toHaveBeenCalled();
    expect(canvasPointer.x).toEqual(12);
    expect(canvasPointer.y).toEqual(34);
  }
});
