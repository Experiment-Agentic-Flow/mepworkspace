import { TestBed } from '@angular/core/testing';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import { ManualAlignKeyboardEventsHandler } from './manual-align-keyboard-events.handler';
import { ManualAlignKeyboardEventsProcessor } from './manual-align-keyboard-events.processor';

describe('ManualAlignKeyboardEventsHandler', () => {
  let processor: ManualAlignKeyboardEventsProcessor;
  let handler: ManualAlignKeyboardEventsHandler;

  beforeEach(() => {
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    (ActiveCanvas.canvas as any).off = jest.fn().mockName('canvas.off');

    processor = MockService(ManualAlignKeyboardEventsProcessor);
    spyOnAllFunctions(processor);

    TestBed.configureTestingModule({
      providers: [
        ManualAlignKeyboardEventsHandler,
        { provide: ManualAlignKeyboardEventsProcessor, useValue: processor },
      ],
    });

    handler = TestBed.inject(ManualAlignKeyboardEventsHandler);
  });

  describe('bind()', () => {
    it('should register a key:down listener on the canvas', () => {
      handler.bind();

      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('key:down', expect.any(Function));
    });

    it('should forward the fabric event to processor.onKeyDown when key:down fires', () => {
      handler.bind();
      const event = new KeyboardEvent('keydown', { key: 'ArrowUp' });

      ActiveCanvas.canvas.fire('key:down', event);

      expect(processor.onKeyDown).toHaveBeenCalledWith(event);
    });
  });

  describe('unbind()', () => {
    it('should remove the key:down listener from the canvas', () => {
      handler.bind();
      handler.unbind();

      expect((ActiveCanvas.canvas as any).off).toHaveBeenCalledWith('key:down', expect.any(Function));
    });

    it('should pass the same bound function reference to off as was passed to on', () => {
      handler.bind();
      handler.unbind();

      const registeredFn = (ActiveCanvas.canvas.on as jest.Mock).mock.calls[0][1];
      const removedFn = ((ActiveCanvas.canvas as any).off as jest.Mock).mock.calls[0][1];

      expect(registeredFn).toBe(removedFn);
    });

  });
});
