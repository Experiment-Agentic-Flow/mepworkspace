import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Point, StaticCanvas } from 'fabric/fabric-impl';
import ActiveCanvas from '../+state/active-canvas';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import Config from '../config/config';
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

  describe('onKeyDown', () => {
    it('should pan left on right arrow', () => {
      (ActiveCanvas.backgroundCanvas.getZoom as jasmine.Spy).and.returnValue(3);
      const key = { keyCode: 39 } as KeyboardEvent;

      panZoomEventsProcessor.onKeyDown(key);

      expect(ActiveCanvas.relativePan).toHaveBeenCalledWith(new fabric.Point(-75, 0));
    });

    it('should pan up on down arrow', () => {
      (ActiveCanvas.backgroundCanvas.getZoom as jasmine.Spy).and.returnValue(3);
      const key = { keyCode: 40 } as KeyboardEvent;

      panZoomEventsProcessor.onKeyDown(key);

      expect(ActiveCanvas.relativePan).toHaveBeenCalledWith(new fabric.Point(0, -75));
    });

    it('should pan right on left arrow', () => {
      (ActiveCanvas.backgroundCanvas.getZoom as jasmine.Spy).and.returnValue(3);
      const key = { keyCode: 37 } as KeyboardEvent;

      panZoomEventsProcessor.onKeyDown(key);

      expect(ActiveCanvas.relativePan).toHaveBeenCalledWith(new fabric.Point(75, 0));
    });

    it('should pan down on up arrow', () => {
      (ActiveCanvas.backgroundCanvas.getZoom as jasmine.Spy).and.returnValue(3);
      const key = { keyCode: 38 } as KeyboardEvent;

      panZoomEventsProcessor.onKeyDown(key);

      expect(ActiveCanvas.relativePan).toHaveBeenCalledWith(new fabric.Point(0, 75));
    });

    it('if we have another keyCode than the predefined ones', () => {
      const key = { keyCode: 20 } as KeyboardEvent;

      panZoomEventsProcessor.onKeyDown(key);

      expect(ActiveCanvas.relativePan).not.toHaveBeenCalled();
    });
  });
});
