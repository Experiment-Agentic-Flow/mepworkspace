import ActiveCanvas from '../+state/active-canvas';
import AnnotationsHelper from '../../../test/helpers/annotation/annotationsHelper.spec';
import CanvasMocks from '../../../test/mocks/canvas-mocks.spec';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import Constants from '../config/constants';
import CallbackHandler from '../core/callback-handler';
import DataSerializer from '../core/data-serializer';
import ObjectEvents from './object';

describe('ObjectEvents', () => {
  beforeEach(() => {
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    ObjectEvents.bindObjectEvents();
  });

  beforeEach(() => {
    spyOn(CallbackHandler, 'invoke');

    spyOn(DataSerializer, 'deleteObject');
  });

  describe('key:up events', function () {
    describe('Delete', () => {
      it('should notify but not delete, if notifyOnDelete is true', () => {
        const obj = AnnotationsHelper.generateAnnotationObject();
        (ActiveCanvas.canvas.getActiveObjects as jasmine.Spy).and.callFake(() => [obj]);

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
        const obj = AnnotationsHelper.generateAnnotationObject();
        (ActiveCanvas.canvas.getActiveObjects as jasmine.Spy).and.callFake(() => [obj]);

        ActiveCanvas.notifyOnDelete = false;
        CanvasMocks.fireKeyDownDelete(ActiveCanvas.canvas);

        expect(CallbackHandler.invoke).not.toHaveBeenCalled();
        expect(DataSerializer.deleteObject).toHaveBeenCalledWith(obj, jasmine.anything());
      });
    });
  });
});
