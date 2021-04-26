import { fabric } from 'fabric';
import ActiveCanvas from '../+state/active-canvas';
import CanvasMocks from '../../../test/mocks/canvas-mocks.spec';
import Constants from '../config/constants';
import CallbackHandler from '../core/callback-handler';
import DataSerializer from '../core/data-serializer';
import ObjectEvents from './object';

describe('ObjectEvents', () => {
  beforeEach(() => {
    ActiveCanvas.canvas = new fabric.Canvas('');
    ObjectEvents.bindObjectEvents();
  });

  let spyResults;
  beforeEach(() => {
    spyResults = {
      ActiveCanvas: {
        canvas: {
          getActiveObjects: [],
        },
      },
    };

    spyOn(ActiveCanvas.canvas, 'getActiveObjects').and.callFake(() => spyResults.ActiveCanvas.canvas.getActiveObjects);

    spyOn(CallbackHandler, 'invoke');

    spyOn(DataSerializer, 'deleteObject');
  });

  describe('key:up events', function () {
    describe('Delete', () => {
      it('should notify but not delete, if notifyOnDelete is true', () => {
        const obj = {};
        spyResults.ActiveCanvas.canvas.getActiveObjects = [obj];

        ActiveCanvas.notifyOnDelete = true;
        CanvasMocks.fireKeyDownDelete(ActiveCanvas.canvas);

        expect(CallbackHandler.invoke).toHaveBeenCalledWith({
          name: Constants.CALLBACK.deleteAnnotationCallBack,
          type: 'notify',
          data: obj,
        });
        expect(DataSerializer.deleteObject).not.toHaveBeenCalled();
      });

      it('should NOT notify and just delete, if notifyOnDelete is false', () => {
        const obj = {};
        spyResults.ActiveCanvas.canvas.getActiveObjects = [obj];

        ActiveCanvas.notifyOnDelete = false;
        CanvasMocks.fireKeyDownDelete(ActiveCanvas.canvas);

        expect(CallbackHandler.invoke).not.toHaveBeenCalled();
        expect(DataSerializer.deleteObject).toHaveBeenCalledWith(obj, jasmine.anything());
      });
    });
  });
});
