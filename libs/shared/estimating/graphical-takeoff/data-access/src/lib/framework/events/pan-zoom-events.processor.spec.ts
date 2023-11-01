import { fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock.spec';
import { MODES, MOUSE_EVENT_BUTTON, MOUSE_EVENT_BUTTONS } from '../config/constants';
import Utilities from '../core/utilities';
import PanZoomEventsProcessor from './pan-zoom-events.processor';

describe('PanZoomEventsProcessor', () => {
  let panZoomEventsProcessor: PanZoomEventsProcessor;

  beforeEach(() => {
    ActiveCanvas.backgroundCanvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();

    spyOn(ActiveCanvas, 'relativePan');
    spyOn(ActiveCanvas, 'zoomToPoint');
    spyOn(ActiveCanvas, 'requestRenderAll');
    spyOn(ActiveCanvas, 'fitToViewport');

    spyOn(Utilities, 'resetCursorForActiveMode');
    spyOn(Utilities, 'setCursors');

    panZoomEventsProcessor = TestBed.inject(PanZoomEventsProcessor);
  });

  describe('onKeyDown', () => {
    it('should pan left on ctrl + right arrow', () => {
      (ActiveCanvas.backgroundCanvas.getZoom as jasmine.Spy).and.returnValue(3);
      const key = { keyCode: 39, ctrlKey: true } as KeyboardEvent;

      panZoomEventsProcessor.onKeyDown(key);

      expect(ActiveCanvas.relativePan).toHaveBeenCalledWith(new fabric.Point(-75, 0));
    });

    it('should pan up on ctrl + down arrow', () => {
      (ActiveCanvas.backgroundCanvas.getZoom as jasmine.Spy).and.returnValue(3);
      const key = { keyCode: 40, ctrlKey: true } as KeyboardEvent;

      panZoomEventsProcessor.onKeyDown(key);

      expect(ActiveCanvas.relativePan).toHaveBeenCalledWith(new fabric.Point(0, -75));
    });

    it('should pan right on ctrl + left arrow', () => {
      (ActiveCanvas.backgroundCanvas.getZoom as jasmine.Spy).and.returnValue(3);
      const key = { keyCode: 37, ctrlKey: true } as KeyboardEvent;

      panZoomEventsProcessor.onKeyDown(key);

      expect(ActiveCanvas.relativePan).toHaveBeenCalledWith(new fabric.Point(75, 0));
    });

    it('should pan down on ctrl + up arrow', () => {
      (ActiveCanvas.backgroundCanvas.getZoom as jasmine.Spy).and.returnValue(3);
      const key = { keyCode: 38, ctrlKey: true } as KeyboardEvent;

      panZoomEventsProcessor.onKeyDown(key);

      expect(ActiveCanvas.relativePan).toHaveBeenCalledWith(new fabric.Point(0, 75));
    });

    it('if we have another keyCode than the predefined ones', () => {
      const key = { keyCode: 20 } as KeyboardEvent;

      panZoomEventsProcessor.onKeyDown(key);

      expect(ActiveCanvas.relativePan).not.toHaveBeenCalled();
    });
  });

  describe('onMouseDown', () => {
    it('should disable group selector when left click and right click are simultaneously pressed', () => {
      const e = new MouseEvent('click', {
        buttons: MOUSE_EVENT_BUTTONS.leftAndRight,
      });
      ActiveMode.mode.name = MODES.select;

      panZoomEventsProcessor.onMouseDownBefore(e);
      panZoomEventsProcessor.onMouseDown(e);

      expect(ActiveCanvas.canvas.cancelSelection).toHaveBeenCalled();
    });

    it('should disable group selector when use mouse wheel', () => {
      const e = new MouseEvent('click', {
        button: MOUSE_EVENT_BUTTON.middle,
      });
      ActiveMode.mode.name = MODES.select;

      panZoomEventsProcessor.onMouseDownBefore(e);
      panZoomEventsProcessor.onMouseDown(e);

      expect(ActiveCanvas.canvas.cancelSelection).toHaveBeenCalled();
    });

    it('should disable group selector when use pan mode', () => {
      let e: MouseEvent;
      ActiveMode.mode.name = MODES.pan;

      panZoomEventsProcessor.onMouseDownBefore(e);
      panZoomEventsProcessor.onMouseDown(e);

      expect(ActiveCanvas.canvas.cancelSelection).toHaveBeenCalled();
    });

    it('should not disable group selector when left click and right click are not simultaneously pressed', () => {
      const e = new MouseEvent('click', {
        button: MOUSE_EVENT_BUTTON.left,
      });
      ActiveMode.mode.name = MODES.select;

      panZoomEventsProcessor.onMouseDownBefore(e);
      panZoomEventsProcessor.onMouseDown(e);

      expect(ActiveCanvas.canvas.cancelSelection).not.toHaveBeenCalled();
    });
  });

  describe('onMouseDownBefore', () => {
    it('should request render all when use mouse wheel', () => {
      const e = new MouseEvent('click', {
        button: MOUSE_EVENT_BUTTON.middle,
      });
      ActiveMode.mode.name = MODES.select;

      panZoomEventsProcessor.onMouseDownBefore(e);

      expect(ActiveMode.isPanning).toBe(true);
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should request render all when use pan mode', () => {
      let e: MouseEvent;
      ActiveMode.mode.name = MODES.pan;

      panZoomEventsProcessor.onMouseDownBefore(e);

      expect(ActiveMode.isPanning).toBe(true);
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should request render all when use left click and right click are simultaneously pressed', () => {
      const e = new MouseEvent('click', {
        buttons: MOUSE_EVENT_BUTTONS.leftAndRight,
      });
      ActiveMode.mode.name = MODES.select;

      panZoomEventsProcessor.onMouseDownBefore(e);

      expect(ActiveMode.isPanning).toBe(true);
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
    });

    it(`should not request render all when don't use mouse wheel, pan mode or left click and right click simultaneously`, () => {
      let e: MouseEvent;
      ActiveMode.mode.name = MODES.select;

      panZoomEventsProcessor.onMouseDownBefore(e);

      expect(ActiveMode.isPanning).toBe(false);
      expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();
    });

    it(`should not fit to window if mouse middle not pressed`, () => {
      const e = new MouseEvent('click', {
        button: MOUSE_EVENT_BUTTON.left,
      });

      panZoomEventsProcessor.onMouseDownBefore(e);

      expect(ActiveCanvas.fitToViewport).not.toHaveBeenCalled();
    });

    it(`should not fit to window if mouse middle was pressed once`, () => {
      const e = new MouseEvent('click', {
        button: MOUSE_EVENT_BUTTON.middle,
      });

      panZoomEventsProcessor.onMouseDownBefore(e);

      expect(ActiveCanvas.fitToViewport).not.toHaveBeenCalled();
    });

    it(`should fit to window if mouse middle was pressed two times in the range of 300 milliseconds`, fakeAsync(() => {
      const e = new MouseEvent('click', {
        button: MOUSE_EVENT_BUTTON.middle,
      });

      panZoomEventsProcessor.onMouseDownBefore(e);
      expect(ActiveCanvas.fitToViewport).not.toHaveBeenCalled();

      tick(200);

      panZoomEventsProcessor.onMouseDownBefore(e);
      expect(ActiveCanvas.fitToViewport).toHaveBeenCalled();

      flush();
    }));

    it(`should not fit to window if mouse middle was pressed two times in more than 300 milliseconds`, fakeAsync(() => {
      const e = new MouseEvent('click', {
        button: MOUSE_EVENT_BUTTON.middle,
      });

      panZoomEventsProcessor.onMouseDownBefore(e);
      expect(ActiveCanvas.fitToViewport).not.toHaveBeenCalled();

      tick(300);

      panZoomEventsProcessor.onMouseDownBefore(e);
      expect(ActiveCanvas.fitToViewport).not.toHaveBeenCalled();

      flush();
    }));
  });

  describe('onMouseUp', () => {
    it(`should reset cursors to default when don't right clicking if mouse held down in pan mode`, () => {
      const e = new MouseEvent('click', {
        button: MOUSE_EVENT_BUTTON.left,
      });
      ActiveMode.mode.name = MODES.pan;

      panZoomEventsProcessor.onMouseDownBefore(e);
      panZoomEventsProcessor.onMouseUp(e);

      expect(Utilities.resetCursorForActiveMode).toHaveBeenCalled();
    });

    it(`should reset cursors to default when don't right clicking if middle mouse button held down`, () => {
      const e = new MouseEvent('click', {
        button: MOUSE_EVENT_BUTTON.middle,
      });
      ActiveMode.mode.name = MODES.select;

      panZoomEventsProcessor.onMouseDownBefore(e);
      panZoomEventsProcessor.onMouseUp(e);

      expect(Utilities.resetCursorForActiveMode).toHaveBeenCalled();
    });

    it('should reset cursors to default when left click and right click mouse buttons are held', () => {
      const e = new MouseEvent('click', {
        buttons: MOUSE_EVENT_BUTTONS.leftAndRight,
      });
      ActiveMode.mode.name = MODES.select;

      panZoomEventsProcessor.onMouseDownBefore(e);
      panZoomEventsProcessor.onMouseUp(e);

      expect(Utilities.resetCursorForActiveMode).toHaveBeenCalledTimes(1);
    });

    it(`should not reset or set cursors when is not held down`, () => {
      let e: MouseEvent;
      ActiveMode.mode.name = MODES.select;

      panZoomEventsProcessor.onMouseDownBefore(e);
      panZoomEventsProcessor.onMouseUp(e);

      expect(Utilities.setCursors).not.toHaveBeenCalled();
      expect(Utilities.resetCursorForActiveMode).not.toHaveBeenCalled();
    });

    it(`should not reset or set cursors when onMouseDownBefore was not called`, () => {
      let e: MouseEvent;

      panZoomEventsProcessor.onMouseUp(e);

      expect(Utilities.setCursors).not.toHaveBeenCalled();
      expect(Utilities.resetCursorForActiveMode).not.toHaveBeenCalled();
    });
  });

  describe('onMouseUpAfter', () => {
    it('should set ActiveMode.isPanning to false', () => {
      panZoomEventsProcessor.onMouseUpAfter();

      expect(ActiveMode.isPanning).toBe(false);
    });
  });

  describe('onMouseMove', () => {
    it('should pan when middle mouse button is held', () => {
      const e = new MouseEvent('click', {
        button: MOUSE_EVENT_BUTTON.middle,
        movementX: 2,
        movementY: 3,
      });
      ActiveMode.mode.name = MODES.select;

      panZoomEventsProcessor.onMouseDownBefore(e);
      panZoomEventsProcessor.onMouseMove(e);

      expect(ActiveCanvas.relativePan).toHaveBeenCalledWith(new fabric.Point(2, 3));
    });

    it('should pan when left click and right click mouse buttons are held', () => {
      const e = new MouseEvent('click', {
        buttons: MOUSE_EVENT_BUTTONS.leftAndRight,
        movementX: 2,
        movementY: 3,
      });
      ActiveMode.mode.name = MODES.select;

      panZoomEventsProcessor.onMouseDownBefore(e);
      panZoomEventsProcessor.onMouseMove(e);

      expect(ActiveCanvas.relativePan).toHaveBeenCalledWith(new fabric.Point(2, 3));
    });

    it('should pan if mouse is held down in pan mode', () => {
      const e = new MouseEvent('click', {
        movementX: 2,
        movementY: 3,
      });
      ActiveMode.mode.name = MODES.pan;

      panZoomEventsProcessor.onMouseDownBefore(e);
      panZoomEventsProcessor.onMouseMove(e);

      expect(ActiveCanvas.relativePan).toHaveBeenCalledWith(new fabric.Point(2, 3));
    });

    it('should not pan when mouse is released', () => {
      const e = new MouseEvent('click', {
        button: MOUSE_EVENT_BUTTON.left,
        movementX: 2,
        movementY: 3,
      });
      ActiveMode.mode.name = MODES.pan;

      panZoomEventsProcessor.onMouseDownBefore(e);
      panZoomEventsProcessor.onMouseUp(e);
      panZoomEventsProcessor.onMouseMove(e);

      expect(ActiveCanvas.relativePan).not.toHaveBeenCalledWith(new fabric.Point(2, 3));
    });

    it('should not pan when middle mouse button was released', () => {
      const e = new MouseEvent('click', {
        button: MOUSE_EVENT_BUTTON.middle,
        movementX: 2,
        movementY: 3,
      });
      ActiveMode.mode.name = MODES.select;

      panZoomEventsProcessor.onMouseDownBefore(e);
      panZoomEventsProcessor.onMouseUp(e);
      panZoomEventsProcessor.onMouseMove(e);

      expect(ActiveCanvas.relativePan).not.toHaveBeenCalled();
    });

    it('should not pan when left click and right click mouse buttons were released', () => {
      const e = new MouseEvent('click', {
        button: MOUSE_EVENT_BUTTONS.leftAndRight,
        movementX: 2,
        movementY: 3,
      });
      ActiveMode.mode.name = MODES.select;

      panZoomEventsProcessor.onMouseDownBefore(e);
      panZoomEventsProcessor.onMouseUp(e);
      panZoomEventsProcessor.onMouseMove(e);

      expect(ActiveCanvas.relativePan).not.toHaveBeenCalled();
    });

    it(`should not pan when is not held down`, () => {
      const e = new MouseEvent('click', {
        movementX: 2,
        movementY: 3,
      });
      ActiveMode.mode.name = MODES.select;

      panZoomEventsProcessor.onMouseDownBefore(e);
      panZoomEventsProcessor.onMouseMove(e);

      expect(ActiveCanvas.relativePan).not.toHaveBeenCalled();
    });

    it('should not pan when onMouseDownBefore was not called', () => {
      const e = new MouseEvent('click', {
        movementX: 2,
        movementY: 3,
      });
      ActiveMode.mode.name = MODES.select;

      panZoomEventsProcessor.onMouseMove(e);

      expect(ActiveCanvas.relativePan).not.toHaveBeenCalled();
    });
  });

  describe('onMouseWheel', () => {
    it('should not zoom to point if delta is not defined', () => {
      const e = {
        offsetX: 2,
        offsetY: 3,
        preventDefault: jasmine.createSpy(),
        stopPropagation: jasmine.createSpy(),
      } as any as WheelEvent;
      (ActiveCanvas.backgroundCanvas.getZoom as jasmine.Spy).and.returnValue(3);

      panZoomEventsProcessor.onMouseWheel(e);

      expect(ActiveCanvas.zoomToPoint).not.toHaveBeenCalled();
    });

    it('should zoom to point if wheelDelta is not defined, but detail is defined', () => {
      const e = {
        offsetX: 2,
        offsetY: 3,
        detail: 2,
        preventDefault: jasmine.createSpy(),
        stopPropagation: jasmine.createSpy(),
      } as any as WheelEvent;
      (ActiveCanvas.backgroundCanvas.getZoom as jasmine.Spy).and.returnValue(3);

      panZoomEventsProcessor.onMouseWheel(e);

      expect(ActiveCanvas.zoomToPoint).toHaveBeenCalledWith(new fabric.Point(2, 3), 2.98);
    });

    it('should zoom to point if wheelDelta is defined', () => {
      const e = {
        offsetX: 2,
        offsetY: 3,
        wheelDelta: -120,
        preventDefault: jasmine.createSpy(),
        stopPropagation: jasmine.createSpy(),
      } as any as WheelEvent;
      (ActiveCanvas.backgroundCanvas.getZoom as jasmine.Spy).and.returnValue(3);

      panZoomEventsProcessor.onMouseWheel(e);

      expect(ActiveCanvas.zoomToPoint).toHaveBeenCalledWith(new fabric.Point(2, 3), 2.88);
    });
  });
});
