import { TestBed } from '@angular/core/testing';
import ActiveCanvas from '../+state/active-canvas';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import Utilities from '../core/utilities';
import PanZoomEventsProcessor from './pan-zoom-events.processor';

describe('PanZoomEventsProcessor', () => {
  let panZoomEventsProcessor: PanZoomEventsProcessor;

  beforeEach(() => {
    ActiveCanvas.backgroundCanvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();

    spyOn(ActiveCanvas, 'relativePan');
    spyOn(ActiveCanvas, 'zoomToPoint');

    spyOn(Utilities, 'resetCursorForActiveMode');

    panZoomEventsProcessor = TestBed.inject(PanZoomEventsProcessor);
  });

  describe('onPanCancelled', () => {
    it('should reset cursor for active mode', () => {
      panZoomEventsProcessor.onPanCancelled();
      expect(Utilities.resetCursorForActiveMode).toHaveBeenCalled();
    });
  });
});
