import { Model3D } from '@hcworkspace/livecount/models/model';
import { ModelActionsService } from './model-actions.service';

describe('ModelActionsService', () => {
  let service: ModelActionsService;

  beforeEach(() => {
    service = new ModelActionsService();
  });

  describe('triggerAddVersion', () => {
    it('should emit the model on addVersionClicked$', (done) => {
      const model = { id: 'model-1', name: 'Test Model.ifc' } as Model3D;

      service.addVersionClicked$.subscribe((emitted) => {
        expect(emitted).toBe(model);
        done();
      });

      service.triggerAddVersion(model);
    });

    it('should emit each model in order when called multiple times', (done) => {
      const models: Model3D[] = [
        { id: 'model-1', name: 'First.ifc' } as Model3D,
        { id: 'model-2', name: 'Second.ifc' } as Model3D,
      ];
      const received: Model3D[] = [];

      service.addVersionClicked$.subscribe((emitted) => {
        received.push(emitted);
        if (received.length === models.length) {
          expect(received).toEqual(models);
          done();
        }
      });

      models.forEach((m) => service.triggerAddVersion(m));
    });
  });

  describe('triggerUpdateVersion', () => {
    it('should emit the model on updateVersionClicked$', (done) => {
      const model = { id: 'model-1', name: 'Test Model.ifc' } as Model3D;

      service.updateVersionClicked$.subscribe((emitted) => {
        expect(emitted).toBe(model);
        done();
      });

      service.triggerUpdateVersion(model);
    });

    it('should emit each model in order when called multiple times', (done) => {
      const models: Model3D[] = [
        { id: 'model-1', name: 'First.ifc' } as Model3D,
        { id: 'model-2', name: 'Second.ifc' } as Model3D,
      ];
      const received: Model3D[] = [];

      service.updateVersionClicked$.subscribe((emitted) => {
        received.push(emitted);
        if (received.length === models.length) {
          expect(received).toEqual(models);
          done();
        }
      });

      models.forEach((m) => service.triggerUpdateVersion(m));
    });
  });
});
