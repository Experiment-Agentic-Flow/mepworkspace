import ActiveCanvas from '../+state/active-canvas';
import CanvasMocks from '../../../test/mocks/canvas-mocks.spec';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import CallbackHandler from '../core/callback-handler';
import CursorEvents from './cursor';

describe('CursorEvents', () => {
  let pointer: { x: number; y: number }, centerCanvasPointer: { x: number; y: number };

  beforeEach(() => {
    pointer = { x: 444, y: 555 };
    centerCanvasPointer = { x: 12, y: 34 };

    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();

    CursorEvents.bindCursorEvents();

    spyOn(CallbackHandler, 'invoke');

    (ActiveCanvas.canvas.getVpCenter as jasmine.Spy).and.callFake(() => centerCanvasPointer);
  });

  describe('on mouse:down', () => {
    it_shouldRegisterMostRecentMouseEvent(() => {
      CanvasMocks.fireMouseDown(ActiveCanvas.canvas, pointer);
    });
  });

  describe('on mouse:up', () => {
    it_shouldRegisterMostRecentMouseEvent(() => {
      CanvasMocks.fireMouseUp(ActiveCanvas.canvas, pointer);
    });
  });

  describe('on mouse:over', () => {
    it_shouldRegisterMostRecentMouseEvent(() => {
      CanvasMocks.fireMouseOver(ActiveCanvas.canvas, pointer);
    });
  });

  describe('on mouse:move', () => {
    it_shouldRegisterMostRecentMouseEvent(() => {
      CanvasMocks.fireMouseMove(ActiveCanvas.canvas, pointer);
    });
  });

  describe('getLastCanvasPointer()', () => {
    it('should get the last canvas pointer', () => {
      shouldGetLastCanvasPointer(() => {
        CanvasMocks.fireMouseDown(ActiveCanvas.canvas, pointer);
      });

      shouldGetLastCanvasPointer(() => {
        CanvasMocks.fireMouseUp(ActiveCanvas.canvas, pointer);
      });

      shouldGetLastCanvasPointer(() => {
        CanvasMocks.fireMouseOver(ActiveCanvas.canvas, pointer);
      });

      shouldGetLastCanvasPointer(() => {
        CanvasMocks.fireMouseMove(ActiveCanvas.canvas, pointer);
      });
    });

    it('should get the center canvas pointer', () => {
      shouldGetCenterCanvasPointer(() => {
        CanvasMocks.fireMouseDown(ActiveCanvas.canvas, pointer);
        CanvasMocks.fireMouseOut(ActiveCanvas.canvas);
      });

      shouldGetCenterCanvasPointer(() => {
        CanvasMocks.fireMouseUp(ActiveCanvas.canvas, pointer);
        CanvasMocks.fireMouseOut(ActiveCanvas.canvas);
      });

      shouldGetCenterCanvasPointer(() => {
        CanvasMocks.fireMouseOver(ActiveCanvas.canvas, pointer);
        CanvasMocks.fireMouseOut(ActiveCanvas.canvas);
      });

      shouldGetCenterCanvasPointer(() => {
        CanvasMocks.fireMouseMove(ActiveCanvas.canvas, pointer);
        CanvasMocks.fireMouseOut(ActiveCanvas.canvas);
      });
    });
  });
  
  function it_shouldRegisterMostRecentMouseEvent(callback: Function) {
    it('should register most recent mouse event', () => {
      callback();

      CursorEvents.getLastCanvasPointer();

      expect(ActiveCanvas.canvas.getPointer).toHaveBeenCalledWith(pointer);
    });
  }

  function shouldGetLastCanvasPointer(callback: Function) {
    callback();

    const lastPoint = CursorEvents.getLastCanvasPointer();

    expect(ActiveCanvas.canvas.getPointer).toHaveBeenCalledWith(pointer);
    expect(pointer.x).toEqual(lastPoint.x);
    expect(pointer.y).toEqual(lastPoint.y);

    expect(ActiveCanvas.canvas.getVpCenter).not.toHaveBeenCalled();
  }

  function shouldGetCenterCanvasPointer(callback: Function) {
    callback();

    const canvasPointer = CursorEvents.getLastCanvasPointer();

    expect(ActiveCanvas.canvas.getPointer).not.toHaveBeenCalled();
    expect(ActiveCanvas.canvas.getVpCenter).toHaveBeenCalled();

    expect(centerCanvasPointer.x).toEqual(canvasPointer.x);
    expect(centerCanvasPointer.y).toEqual(canvasPointer.y);
  }
});
