import { TestBed } from '@angular/core/testing';
import { fabric } from 'fabric';
import ActiveCanvas from '../+state/active-canvas';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock.spec';
import { MockService } from 'ng-mocks';
import ObjectEventsHandler from './object-events.handler';
import { ObjectEventsProcessor } from './object-events.processor';
import Constants from '../config/constants';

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
      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith(Constants.EVENTS.newObjectAdded, jasmine.anything());
      expect(ActiveCanvas.foregroundCanvas.on).toHaveBeenCalledWith(
        Constants.EVENTS.newObjectAdded,
        jasmine.anything()
      );
      const callback = (ActiveCanvas.canvas.on as jasmine.Spy).calls
        .all()
        .find((call) => call.args[0] === Constants.EVENTS.newObjectAdded).args[1];
      expect(callback).toBeDefined();

      callback(fabricEvent);

      expect(processor.onNewObjectAdded).toHaveBeenCalledWith(fabricEvent);
    });

    it('should bind on object moving', () => {
      handler.bindObjectEvents();
      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('object:moving', jasmine.anything());
      const callback = (ActiveCanvas.canvas.on as jasmine.Spy).calls
        .all()
        .find((call) => call.args[0] === 'object:moving').args[1];
      expect(callback).toBeDefined();

      callback(fabricEvent);

      expect(processor.onObjectsMoving).toHaveBeenCalledWith(fabricEvent);
    });

    it('should bind on object modified', () => {
      handler.bindObjectEvents();
      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('object:modified', jasmine.anything());
      const callback = (ActiveCanvas.canvas.on as jasmine.Spy).calls
        .all()
        .find((call) => call.args[0] === 'object:modified').args[1];
      expect(callback).toBeDefined();

      callback(fabricEvent);

      expect(processor.onObjectsModified).toHaveBeenCalledWith(fabricEvent);
    });

    it('should bind on keyup', () => {
      handler.bindObjectEvents();
      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('key:up', jasmine.anything());
      const callback = (ActiveCanvas.canvas.on as jasmine.Spy).calls.all().find((call) => call.args[0] === 'key:up')
        .args[1];
      expect(callback).toBeDefined();

      callback(fabricEvent);

      expect(processor.onKeyUp).toHaveBeenCalledWith(fabricEvent);
    });

    it('should bind on object added', () => {
      handler.bindObjectEvents();
      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('object:added', jasmine.anything());
      expect(ActiveCanvas.foregroundCanvas.on).toHaveBeenCalledWith('object:added', jasmine.anything());
      const callback = (ActiveCanvas.canvas.on as jasmine.Spy).calls
        .all()
        .find((call) => call.args[0] === 'object:added').args[1];
      expect(callback).toBeDefined();

      callback(fabricEvent);

      expect(processor.onObjectAdded).toHaveBeenCalledWith(fabricEvent);
    });

    it('should bind on object selected', () => {
      handler.bindObjectEvents();
      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('selection:updated', jasmine.anything());
      const callback = (ActiveCanvas.canvas.on as jasmine.Spy).calls
        .all()
        .find((call) => call.args[0] === 'selection:updated').args[1];
      expect(callback).toBeDefined();

      callback(fabricEvent);

      expect(processor.onObjectSelected).toHaveBeenCalledWith(fabricEvent as any);
    });

    it('should bind on selection cleared', () => {
      handler.bindObjectEvents();
      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('selection:cleared', jasmine.anything());
      const callback = (ActiveCanvas.canvas.on as jasmine.Spy).calls
        .all()
        .find((call) => call.args[0] === 'selection:cleared').args[1];
      expect(callback).toBeDefined();

      callback(fabricEvent);

      expect(processor.onSelectionCleared).toHaveBeenCalled();
    });

    it('should bind on selection created', () => {
      handler.bindObjectEvents();
      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('selection:created', jasmine.anything());
      const callback = (ActiveCanvas.canvas.on as jasmine.Spy).calls
        .all()
        .find((call) => call.args[0] === 'selection:created').args[1];
      expect(callback).toBeDefined();

      callback(fabricEvent);

      expect(processor.onObjectSelected).toHaveBeenCalledWith(fabricEvent as any);
    });

    it('should bind on mouse down', () => {
      handler.bindObjectEvents();
      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('mouse:down', jasmine.anything());
      const callback = (ActiveCanvas.canvas.on as jasmine.Spy).calls.all().find((call) => call.args[0] === 'mouse:down')
        .args[1];
      expect(callback).toBeDefined();

      callback(fabricEvent);

      expect(processor.onMouseDown).toHaveBeenCalledWith(fabricEvent);
    });

    it('should bind on mouse double click', () => {
      handler.bindObjectEvents();
      expect(ActiveCanvas.canvas.on).toHaveBeenCalledWith('mouse:dblclick', jasmine.anything());
      const callback = (ActiveCanvas.canvas.on as jasmine.Spy).calls
        .all()
        .find((call) => call.args[0] === 'mouse:dblclick').args[1];
      expect(callback).toBeDefined();

      callback(fabricEvent);

      expect(processor.onMouseDoubleClick).toHaveBeenCalledWith(fabricEvent);
    });
  });
});
