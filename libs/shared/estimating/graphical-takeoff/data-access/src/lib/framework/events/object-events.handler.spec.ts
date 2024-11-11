import { TestBed } from '@angular/core/testing';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import ActiveCanvas from '../+state/active-canvas';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import Constants from '../config/constants';
import ObjectEventsHandler from './object-events.handler';
import { ObjectEventsProcessor } from './object-events.processor';

describe('ObjectEventsHandler', () => {
  let handler: ObjectEventsHandler;
  let processor: ObjectEventsProcessor;
  let fabricEvent: fabric.IEvent;

  beforeEach(() => {
    processor = MockService(ObjectEventsProcessor);
    spyOnAllFunctions(processor);

    fabricEvent = {
      e: { type: 'testMouseEvent' } as MouseEvent,
      target: { id: 'targetObjectId' } as any,
    } as fabric.IEvent;

    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.foregroundCanvas = FabricCanvasMock.getCanvas();

    handler = TestBed.configureTestingModule({
      providers: [
        {
          provide: ObjectEventsProcessor,
          useValue: processor,
        },
      ],
    }).inject(ObjectEventsHandler);
  });

  describe('bindObjectEvents()', () => {
    it('should bind new object added', () => {
      handler.bindObjectEvents();
      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith(Constants.EVENTS.newObjectAdded, expect.anything());
      expect(ActiveCanvas.foregroundCanvas.on).toHaveBeenCalledWith(
        Constants.EVENTS.newObjectAdded,
        expect.anything()
      );
      const callback = jest.spyOn(ActiveCanvas.canvas, 'on').mock
        .calls
        .find((call) => call[0] === Constants.EVENTS.newObjectAdded)[1];
      expect(callback).toBeDefined();

      callback(fabricEvent);

      expect(processor.onNewObjectAdded).toHaveBeenCalledWith(fabricEvent);
    });

    it('should bind on object moving', () => {
      handler.bindObjectEvents();
      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('object:moving', expect.anything());
      const callback = jest.spyOn(ActiveCanvas.canvas, 'on').mock
        .calls
        .find((call) => call[0] === 'object:moving')[1];
      expect(callback).toBeDefined();

      callback(fabricEvent);

      expect(processor.onObjectsMoving).toHaveBeenCalledWith(fabricEvent);
    });

    it('should bind on object modified', () => {
      handler.bindObjectEvents();
      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('object:modified', expect.anything());
      const callback = jest.spyOn(ActiveCanvas.canvas, 'on').mock
        .calls
        .find((call) => call[0] === 'object:modified')[1];
      expect(callback).toBeDefined();

      callback(fabricEvent);

      expect(processor.onObjectsModified).toHaveBeenCalledWith(fabricEvent);
    });

    it('should bind on keyup', () => {
      handler.bindObjectEvents();
      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('key:up', expect.anything());
      const callback = jest.spyOn(ActiveCanvas.canvas, 'on').mock.calls.find((call) => call[0] === 'key:up')
        [1];
      expect(callback).toBeDefined();

      callback(fabricEvent);

      expect(processor.onKeyUp).toHaveBeenCalledWith(fabricEvent);
    });

    it('should bind on object added', () => {
      handler.bindObjectEvents();
      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('object:added', expect.anything());
      expect(ActiveCanvas.foregroundCanvas.on).toHaveBeenCalledWith('object:added', expect.anything());
      const callback = jest.spyOn(ActiveCanvas.canvas, 'on').mock
        .calls
        .find((call) => call[0] === 'object:added')[1];
      expect(callback).toBeDefined();

      callback(fabricEvent);

      expect(processor.onObjectAdded).toHaveBeenCalledWith(fabricEvent);
    });

    it('should bind on object selected', () => {
      handler.bindObjectEvents();
      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('selection:updated', expect.anything());
      const callback = jest.spyOn(ActiveCanvas.canvas, 'on').mock
        .calls
        .find((call) => call[0] === 'selection:updated')[1];
      expect(callback).toBeDefined();

      callback(fabricEvent);

      expect(processor.onObjectSelected).toHaveBeenCalledWith(fabricEvent as any);
    });

    it('should bind on selection cleared', () => {
      handler.bindObjectEvents();
      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('selection:cleared', expect.anything());
      const callback = jest.spyOn(ActiveCanvas.canvas, 'on').mock
        .calls
        .find((call) => call[0] === 'selection:cleared')[1];
      expect(callback).toBeDefined();

      callback(fabricEvent);

      expect(processor.onSelectionCleared).toHaveBeenCalled();
    });

    it('should bind on selection created', () => {
      handler.bindObjectEvents();
      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('selection:created', expect.anything());
      const callback = jest.spyOn(ActiveCanvas.canvas, 'on').mock
        .calls
        .find((call) => call[0] === 'selection:created')[1];
      expect(callback).toBeDefined();

      callback(fabricEvent);

      expect(processor.onObjectSelected).toHaveBeenCalledWith(fabricEvent as any);
    });

    it('should bind on mouse down', () => {
      handler.bindObjectEvents();
      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('mouse:down', expect.anything());
      const callback = jest.spyOn(ActiveCanvas.canvas, 'on').mock.calls.find((call) => call[0] === 'mouse:down')
        [1];
      expect(callback).toBeDefined();

      callback(fabricEvent);

      expect(processor.onMouseDown).toHaveBeenCalledWith(fabricEvent);
    });

    it('should bind on mouse double click', () => {
      handler.bindObjectEvents();
      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('mouse:dblclick', expect.anything());
      const callback = jest.spyOn(ActiveCanvas.canvas, 'on').mock
        .calls
        .find((call) => call[0] === 'mouse:dblclick')[1];
      expect(callback).toBeDefined();

      callback(fabricEvent);

      expect(processor.onMouseDoubleClick).toHaveBeenCalledWith(fabricEvent);
    });
  });
});
