import { TestBed } from '@angular/core/testing';
import ActiveCanvas from '../+state/active-canvas';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import { ManualAlignKeyboardEventsProcessor } from './manual-align-keyboard-events.processor';

describe('ManualAlignKeyboardEventsProcessor', () => {
  let processor: ManualAlignKeyboardEventsProcessor;
  let activeObject: { top: number; left: number; setCoords: jest.Mock };

  beforeEach(() => {
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();

    activeObject = { top: 100, left: 100, setCoords: jest.fn().mockName('activeObject.setCoords') };
    (ActiveCanvas.canvas.getActiveObject as jest.Mock).mockReturnValue(activeObject);

    TestBed.configureTestingModule({
      providers: [ManualAlignKeyboardEventsProcessor],
    });

    processor = TestBed.inject(ManualAlignKeyboardEventsProcessor);
  });

  describe('onKeyDown()', () => {
    describe('when a non-arrow key is pressed', () => {
      it('should not modify the active object', () => {
        const event = new KeyboardEvent('keydown', { key: 'a' });
        jest.spyOn(event, 'preventDefault');

        processor.onKeyDown(event);

        expect(ActiveCanvas.canvas.getActiveObject).not.toHaveBeenCalled();
        expect(event.preventDefault).not.toHaveBeenCalled();
      });
    });

    describe('when no active object exists', () => {
      beforeEach(() => {
        (ActiveCanvas.canvas.getActiveObject as jest.Mock).mockReturnValue(null);
      });

      it('should not call requestRenderAll', () => {
        const event = new KeyboardEvent('keydown', { key: 'ArrowUp' });

        processor.onKeyDown(event);

        expect(ActiveCanvas.canvas.requestRenderAll).not.toHaveBeenCalled();
      });
    });

    describe('ArrowUp', () => {
      it('should decrease top by 1 without Shift', () => {
        const event = new KeyboardEvent('keydown', { key: 'ArrowUp', shiftKey: false });

        processor.onKeyDown(event);

        expect(activeObject.top).toBe(99);
      });

      it('should decrease top by 10 with Shift', () => {
        const event = new KeyboardEvent('keydown', { key: 'ArrowUp', shiftKey: true });

        processor.onKeyDown(event);

        expect(activeObject.top).toBe(90);
      });
    });

    describe('ArrowDown', () => {
      it('should increase top by 1 without Shift', () => {
        const event = new KeyboardEvent('keydown', { key: 'ArrowDown', shiftKey: false });

        processor.onKeyDown(event);

        expect(activeObject.top).toBe(101);
      });

      it('should increase top by 10 with Shift', () => {
        const event = new KeyboardEvent('keydown', { key: 'ArrowDown', shiftKey: true });

        processor.onKeyDown(event);

        expect(activeObject.top).toBe(110);
      });
    });

    describe('ArrowLeft', () => {
      it('should decrease left by 1 without Shift', () => {
        const event = new KeyboardEvent('keydown', { key: 'ArrowLeft', shiftKey: false });

        processor.onKeyDown(event);

        expect(activeObject.left).toBe(99);
      });

      it('should decrease left by 10 with Shift', () => {
        const event = new KeyboardEvent('keydown', { key: 'ArrowLeft', shiftKey: true });

        processor.onKeyDown(event);

        expect(activeObject.left).toBe(90);
      });
    });

    describe('ArrowRight', () => {
      it('should increase left by 1 without Shift', () => {
        const event = new KeyboardEvent('keydown', { key: 'ArrowRight', shiftKey: false });

        processor.onKeyDown(event);

        expect(activeObject.left).toBe(101);
      });

      it('should increase left by 10 with Shift', () => {
        const event = new KeyboardEvent('keydown', { key: 'ArrowRight', shiftKey: true });

        processor.onKeyDown(event);

        expect(activeObject.left).toBe(110);
      });
    });

    describe('post-move side effects', () => {
      it('should call setCoords on the active object', () => {
        const event = new KeyboardEvent('keydown', { key: 'ArrowUp' });

        processor.onKeyDown(event);

        expect(activeObject.setCoords).toHaveBeenCalledTimes(1);
      });

      it('should call requestRenderAll on the canvas', () => {
        const event = new KeyboardEvent('keydown', { key: 'ArrowUp' });

        processor.onKeyDown(event);

        expect(ActiveCanvas.canvas.requestRenderAll).toHaveBeenCalledTimes(1);
      });

      it('should call preventDefault on the event', () => {
        const event = new KeyboardEvent('keydown', { key: 'ArrowUp' });
        jest.spyOn(event, 'preventDefault');

        processor.onKeyDown(event);

        expect(event.preventDefault).toHaveBeenCalledTimes(1);
      });
    });
  });
});
