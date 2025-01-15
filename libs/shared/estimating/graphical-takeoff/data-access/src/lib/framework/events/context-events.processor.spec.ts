import { TestBed } from '@angular/core/testing';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import { ContextEventsProcessor } from './context-events.processor';
import { ContextInfo, ContextProcessor } from './context.processor';

describe('ContextEventsProcessor', () => {
  let subject: ContextEventsProcessor;

  let contextProcessor: ContextProcessor;

  let mouseEvent: MouseEvent;

  beforeEach(() => {
    contextProcessor = MockService(ContextProcessor);
    spyOnAllFunctions(contextProcessor);

    mouseEvent = {
      which: 1,
      offsetX: 444,
      offsetY: 555,
    } as MouseEvent;

    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();

    subject = TestBed.configureTestingModule({
      providers: [{ provide: ContextProcessor, useValue: contextProcessor }],
    }).inject(ContextEventsProcessor);
  });

  describe('onContextMenu', () => {
    it('should build and return context info', () => {
      const contextInfo = {
        activeRun: true,
      } as ContextInfo;
      contextProcessor.buildContextInfo = jest.fn().mockReturnValue(contextInfo);

      const result = subject.onContextMenu(mouseEvent);

      expect(contextProcessor.buildContextInfo).toHaveBeenCalled();
      const pointer = jest.spyOn(contextProcessor, 'buildContextInfo').mock.lastCall[0];
      expect(pointer.x).toBe(444);
      expect(pointer.y).toBe(555);

      expect(result).toBe(contextInfo);
    });

    it('should set the canvasClickPoint to be the ActiveCanvas pointer', () => {
      contextProcessor.buildContextInfo = jest.fn().mockReturnValue({});

      const result = subject.onContextMenu(mouseEvent);

      expect(jest.spyOn(ActiveCanvas.canvas, 'getPointer').mock.calls[0]).toEqual([mouseEvent]);
      expect(result.canvasClickPoint).toEqual(ActiveCanvas.canvas.getPointer(mouseEvent));
    });
  });
});
