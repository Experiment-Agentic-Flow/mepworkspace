import { signal } from '@angular/core';
import { fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import { MOUSE_EVENT_BUTTON, MOUSE_EVENT_BUTTONS } from '../config/constants';
import Utilities from '../core/utilities';
import PanZoomEventsProcessor from './pan-zoom-events.processor';
import { SelectionRectangleService } from '../../services/selection-rectangle.service';

describe('PanZoomEventsProcessor', () => {
  let panZoomEventsProcessor: PanZoomEventsProcessor;
  let utilities: Utilities;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let selectionRectangleService: SelectionRectangleService;

  beforeEach(() => {
    ActiveCanvas.backgroundCanvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();

    ActiveCanvas.relativePan = jest.fn();
    ActiveCanvas.zoomToPoint = jest.fn();
    ActiveCanvas.requestRenderAll = jest.fn();
    ActiveCanvas.fitToViewport = jest.fn();

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasMode() {
        return signal<MODES>(MODES.select);
      },
    });

    selectionRectangleService = MockService(SelectionRectangleService, {
      selectionRectangle: signal(null)
    });
    spyOnAllFunctions(selectionRectangleService);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);
    Utilities.setCursors = jest.fn();

    panZoomEventsProcessor = TestBed.configureTestingModule({
      providers: [
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: Utilities, useValue: utilities },
        { provide: SelectionRectangleService, useValue: selectionRectangleService}
      ],
    }).inject(PanZoomEventsProcessor);
  });

  describe('onKeyDown', () => {
    it('should pan left on ctrl + right arrow', () => {
      ActiveCanvas.backgroundCanvas.getZoom = jest.fn().mockReturnValue(3);
      const key = { keyCode: 39, ctrlKey: true } as KeyboardEvent;

      panZoomEventsProcessor.onKeyDown(key);

      expect(ActiveCanvas.relativePan).toHaveBeenCalledWith(new fabric.Point(-75, 0));
    });

    it('should pan up on ctrl + down arrow', () => {
      ActiveCanvas.backgroundCanvas.getZoom = jest.fn().mockReturnValue(3);
      const key = { keyCode: 40, ctrlKey: true } as KeyboardEvent;

      panZoomEventsProcessor.onKeyDown(key);

      expect(ActiveCanvas.relativePan).toHaveBeenCalledWith(new fabric.Point(0, -75));
    });

    it('should pan right on ctrl + left arrow', () => {
      ActiveCanvas.backgroundCanvas.getZoom = jest.fn().mockReturnValue(3);
      const key = { keyCode: 37, ctrlKey: true } as KeyboardEvent;

      panZoomEventsProcessor.onKeyDown(key);

      expect(ActiveCanvas.relativePan).toHaveBeenCalledWith(new fabric.Point(75, 0));
    });

    it('should pan down on ctrl + up arrow', () => {
      ActiveCanvas.backgroundCanvas.getZoom = jest.fn().mockReturnValue(3);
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

      panZoomEventsProcessor.onMouseDownBefore(e);
      panZoomEventsProcessor.onMouseDown(e);

      expect(ActiveCanvas.canvas.cancelSelection).toHaveBeenCalled();
    });

    it('should disable group selector when use mouse wheel', () => {
      const e = new MouseEvent('click', {
        button: MOUSE_EVENT_BUTTON.middle,
      });

      panZoomEventsProcessor.onMouseDownBefore(e);
      panZoomEventsProcessor.onMouseDown(e);

      expect(ActiveCanvas.canvas.cancelSelection).toHaveBeenCalled();
    });

    it('should disable group selector when use pan mode', () => {
      let e: MouseEvent;
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockReturnValue(MODES.pan);

      panZoomEventsProcessor.onMouseDownBefore(e);
      panZoomEventsProcessor.onMouseDown(e);

      expect(ActiveCanvas.canvas.cancelSelection).toHaveBeenCalled();
    });

    it('should not disable group selector when left click and right click are not simultaneously pressed', () => {
      const e = new MouseEvent('click', {
        button: MOUSE_EVENT_BUTTON.left,
      });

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

      panZoomEventsProcessor.onMouseDownBefore(e);

      expect(ActiveMode.isPanning).toBe(true);
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should request render all when use pan mode', () => {
      let e: MouseEvent;
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockReturnValue(MODES.pan);

      panZoomEventsProcessor.onMouseDownBefore(e);

      expect(ActiveMode.isPanning).toBe(true);
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
    });

    it('should request render all when use left click and right click are simultaneously pressed', () => {
      const e = new MouseEvent('click', {
        buttons: MOUSE_EVENT_BUTTONS.leftAndRight,
      });

      panZoomEventsProcessor.onMouseDownBefore(e);

      expect(ActiveMode.isPanning).toBe(true);
      expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalled();
    });

    it(`should not request render all when don't use mouse wheel, pan mode or left click and right click simultaneously`, () => {
      let e: MouseEvent;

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
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockReturnValue(MODES.pan);

      panZoomEventsProcessor.onMouseDownBefore(e);
      panZoomEventsProcessor.onMouseUp(e);

      expect(utilities.resetCursorForActiveMode).toHaveBeenCalled();
    });

    it(`should reset cursors to default when don't right clicking if middle mouse button held down`, () => {
      const e = new MouseEvent('click', {
        button: MOUSE_EVENT_BUTTON.middle,
      });

      panZoomEventsProcessor.onMouseDownBefore(e);
      panZoomEventsProcessor.onMouseUp(e);

      expect(utilities.resetCursorForActiveMode).toHaveBeenCalled();
    });

    it('should reset cursors to default when left click and right click mouse buttons are held', () => {
      const e = new MouseEvent('click', {
        buttons: MOUSE_EVENT_BUTTONS.leftAndRight,
      });

      panZoomEventsProcessor.onMouseDownBefore(e);
      panZoomEventsProcessor.onMouseUp(e);

      expect(utilities.resetCursorForActiveMode).toHaveBeenCalledTimes(1);
    });

    it(`should not reset or set cursors when is not held down`, () => {
      let e: MouseEvent;

      panZoomEventsProcessor.onMouseDownBefore(e);
      panZoomEventsProcessor.onMouseUp(e);

      expect(Utilities.setCursors).not.toHaveBeenCalled();
      expect(utilities.resetCursorForActiveMode).not.toHaveBeenCalled();
    });

    it(`should not reset or set cursors when onMouseDownBefore was not called`, () => {
      let e: MouseEvent;

      panZoomEventsProcessor.onMouseUp(e);

      expect(Utilities.setCursors).not.toHaveBeenCalled();
      expect(utilities.resetCursorForActiveMode).not.toHaveBeenCalled();
    });

    it(`should call repositionSelectionRectangleButtons if a selection rectangle is in progress`, () => {
      let e: MouseEvent;
      const testRectangle = {id: 'test-id', groupId: 'test-group-id', canvas: ActiveCanvas.canvas, groupType: 'selectionRectangle'};
      
      // Create a custom mock implementation
      const mockSelectionRectangle = jest.fn(() => testRectangle);
      Object.defineProperty(selectionRectangleService, 'selectionRectangle', {
        value: mockSelectionRectangle
      });
      
      panZoomEventsProcessor.onMouseUp(e);

      expect(selectionRectangleService.repositionSelectionRectangleButtons).toHaveBeenCalled();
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
      });

      (e as any).movementX = 2;
      (e as any).movementY = 3;

      panZoomEventsProcessor.onMouseDownBefore(e);
      panZoomEventsProcessor.onMouseMove(e);

      expect(ActiveCanvas.relativePan).toHaveBeenCalledWith(new fabric.Point(2, 3));
    });

    it('should pan when left click and right click mouse buttons are held', () => {
      const e = new MouseEvent('click', {
        buttons: MOUSE_EVENT_BUTTONS.leftAndRight,
      });

      (e as any).movementX = 2;
      (e as any).movementY = 3;

      panZoomEventsProcessor.onMouseDownBefore(e);
      panZoomEventsProcessor.onMouseMove(e);

      expect(ActiveCanvas.relativePan).toHaveBeenCalledWith(new fabric.Point(2, 3));
    });

    it('should pan if mouse is held down in pan mode', () => {
      const e = new MouseEvent('click', {
      });

      (e as any).movementX = 2;
      (e as any).movementY = 3;

      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockReturnValue(MODES.pan);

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
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockReturnValue(MODES.pan);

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

      panZoomEventsProcessor.onMouseDownBefore(e);
      panZoomEventsProcessor.onMouseMove(e);

      expect(ActiveCanvas.relativePan).not.toHaveBeenCalled();
    });

    it('should not pan when onMouseDownBefore was not called', () => {
      const e = new MouseEvent('click', {
        movementX: 2,
        movementY: 3,
      });

      panZoomEventsProcessor.onMouseMove(e);

      expect(ActiveCanvas.relativePan).not.toHaveBeenCalled();
    });
  });

  describe('onMouseWheel', () => {
    it('should not zoom to point if delta is not defined', () => {
      const e = {
        offsetX: 2,
        offsetY: 3,
        preventDefault: jest.fn(),
        stopPropagation: jest.fn(),
      } as any as WheelEvent;
      ActiveCanvas.backgroundCanvas.getZoom = jest.fn().mockReturnValue(3);

      panZoomEventsProcessor.onMouseWheel(e);

      expect(ActiveCanvas.zoomToPoint).not.toHaveBeenCalled();
    });

    it('should zoom to point if wheelDelta is not defined, but detail is defined', () => {
      const e = {
        offsetX: 2,
        offsetY: 3,
        detail: 2,
        preventDefault: jest.fn(),
        stopPropagation: jest.fn(),
      } as any as WheelEvent;
      ActiveCanvas.backgroundCanvas.getZoom = jest.fn().mockReturnValue(3);

      panZoomEventsProcessor.onMouseWheel(e);

      expect(ActiveCanvas.zoomToPoint).toHaveBeenCalledWith(new fabric.Point(2, 3), 2.98);
    });

    it('should zoom to point if wheelDelta is defined', () => {
      const e = {
        offsetX: 2,
        offsetY: 3,
        wheelDelta: -120,
        preventDefault: jest.fn(),
        stopPropagation: jest.fn(),
      } as any as WheelEvent;
      ActiveCanvas.backgroundCanvas.getZoom = jest.fn().mockReturnValue(3);

      panZoomEventsProcessor.onMouseWheel(e);

      expect(ActiveCanvas.zoomToPoint).toHaveBeenCalledWith(new fabric.Point(2, 3), 2.88);
    });

     it(`should call repositionSelectionRectangleButtons if a selection rectangle is in progress`, () => {
      const e = {
        offsetX: 2,
        offsetY: 3,
        wheelDelta: -120,
        preventDefault: jest.fn(),
        stopPropagation: jest.fn(),
      } as any as WheelEvent;
      const testRectangle = {id: 'test-id', groupId: 'test-group-id', canvas: ActiveCanvas.canvas, groupType: 'selectionRectangle'};
      
      // Create a custom mock implementation
      const mockSelectionRectangle = jest.fn(() => testRectangle);
      Object.defineProperty(selectionRectangleService, 'selectionRectangle', {
        value: mockSelectionRectangle
      });
      
      panZoomEventsProcessor.onMouseWheel(e);

      expect(selectionRectangleService.repositionSelectionRectangleButtons).toHaveBeenCalled();
    });
  });
});
