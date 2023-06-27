import { Model } from '@hcworkspace/livecount/models/model';
import * as ModelsActions from './models.actions';
import { ModelsState, initialState, modelsReducer } from './models.reducer';

describe('Models Reducer', () => {
  describe('valid models Actions', () => {
    it('should set modelsLoaded as true', () => {
      const state = { modelsLoaded: true };
      const action = ModelsActions.loadModels({ estimateId: 'estimateId' });
      const result: ModelsState = modelsReducer(<any>state, action);

      expect(result.modelsLoaded).toBe(false);
    });
    it('should return list of models', () => {
      const models: Model[] = [
        {
          id: 'id1',
          name: '3DModel1',
          thumbnailPath: 'model.png',
          status: 1,
          createdDate: '21/06/23',
          estimateId: 'estimateId',
        },
      ];
      const action = ModelsActions.modelsLoaded({ models: models });
      const result: ModelsState = modelsReducer(initialState, action);

      expect(result.modelsLoaded).toBe(true);
      expect(result.modelsList.length).toBe(1);
    });
  });
});
