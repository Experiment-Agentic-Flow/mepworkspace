import { TestBed } from '@angular/core/testing';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import { CURSORS, MODES, MOUSE_EVENT_BUTTONS } from '../config/constants';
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

    spyOn(Utilities, 'resetCursorForActiveMode');
    spyOn(Utilities, 'setCursors');

    panZoomEventsProcessor = TestBed.inject(PanZoomEventsProcessor);
  });

  describe('onPanCancelled', () => {
    it('should reset cursor for active mode', () => {
      panZoomEventsProcessor.onPanCancelled();
      expect(Utilities.resetCursorForActiveMode).toHaveBeenCalled();
    });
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

  describe('onMouseDownBefore', () => {
    it('should request render all when use mouse wheel', () => {
      const e = new MouseEvent('click', {
        button: MOUSE_EVENT_BUTTONS.middle,
      });
      ActiveMode.mode.name = MODES.select;

      panZoomEventsProcessor.onMouseDownBefore(e);

      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should request render all when use pan mode', () => {
      let e: MouseEvent;
      ActiveMode.mode.name = MODES.pan;

      panZoomEventsProcessor.onMouseDownBefore(e);

      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
    });

    it(`should not request render all when don't use mouse wheel or pan mode`, () => {
      let e: MouseEvent;
      ActiveMode.mode.name = MODES.select;

      panZoomEventsProcessor.onMouseDownBefore(e);

      expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();
    });
  });

  describe('onMouseUp', () => {
    it('should set cursors to panning when right click if mouse is held down', () => {
      const e = new MouseEvent('click', {
        button: MOUSE_EVENT_BUTTONS.right,
      });
      ActiveMode.mode.name = MODES.pan;

      panZoomEventsProcessor.onMouseDownBefore(e);
      panZoomEventsProcessor.onMouseUp(e);

      expect(Utilities.setCursors).toHaveBeenCalledWith(CURSORS.panning, CURSORS.panning);
    });

    it(`should reset cursors to default when don't right clicking if mouse held down in pan mode`, () => {
      const e = new MouseEvent('click', {
        button: MOUSE_EVENT_BUTTONS.left,
      });
      ActiveMode.mode.name = MODES.pan;

      panZoomEventsProcessor.onMouseDownBefore(e);
      panZoomEventsProcessor.onMouseUp(e);

      expect(Utilities.resetCursorForActiveMode).toHaveBeenCalled();
    });

    it(`should reset cursors to default when don't right clicking if middle mouse button held down`, () => {
      const e = new MouseEvent('click', {
        button: MOUSE_EVENT_BUTTONS.middle,
      });
      ActiveMode.mode.name = MODES.select;

      panZoomEventsProcessor.onMouseDownBefore(e);
      panZoomEventsProcessor.onMouseUp(e);

      expect(Utilities.resetCursorForActiveMode).toHaveBeenCalled();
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

  describe('onMouseMove', () => {
    it('should pan when middle mouse button is held', () => {
      const e = new MouseEvent('click', {
        button: MOUSE_EVENT_BUTTONS.middle,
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
        button: MOUSE_EVENT_BUTTONS.left,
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
        button: MOUSE_EVENT_BUTTONS.middle,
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
      const e = ({
        offsetX: 2,
        offsetY: 3,
        preventDefault: jasmine.createSpy(),
        stopPropagation: jasmine.createSpy(),
      } as any) as WheelEvent;
      (ActiveCanvas.backgroundCanvas.getZoom as jasmine.Spy).and.returnValue(3);

      panZoomEventsProcessor.onMouseWheel(e);

      expect(ActiveCanvas.zoomToPoint).not.toHaveBeenCalled();
    });

    it('should zoom to point if wheelDelta is not defined, but detail is defined', () => {
      const e = ({
        offsetX: 2,
        offsetY: 3,
        detail: 2,
        preventDefault: jasmine.createSpy(),
        stopPropagation: jasmine.createSpy(),
      } as any) as WheelEvent;
      (ActiveCanvas.backgroundCanvas.getZoom as jasmine.Spy).and.returnValue(3);

      panZoomEventsProcessor.onMouseWheel(e);

      expect(ActiveCanvas.zoomToPoint).toHaveBeenCalledWith(new fabric.Point(2, 3), 2.98);
    });

    it('should zoom to point if wheelDelta is defined', () => {
      const e = ({
        offsetX: 2,
        offsetY: 3,
        wheelDelta: -120,
        preventDefault: jasmine.createSpy(),
        stopPropagation: jasmine.createSpy(),
      } as any) as WheelEvent;
      (ActiveCanvas.backgroundCanvas.getZoom as jasmine.Spy).and.returnValue(3);

      panZoomEventsProcessor.onMouseWheel(e);

      expect(ActiveCanvas.zoomToPoint).toHaveBeenCalledWith(new fabric.Point(2, 3), 2.88);
    });
  });
});
