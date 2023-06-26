import { Model } from '@hcworkspace/livecount/models/model';
import * as ModelsActions from './models.actions';
import { ModelsState, initialState, modelsReducer } from './models.reducer';

describe('Models Reducer', () => {
  describe('valid models Actions', () => {
    it('should set modelsLoaded as true', () => {
      const state = { modelsLoaded: true };
      const action = ModelsActions.loadModels({ payload: 'estimateId' });
      const result: ModelsState = modelsReducer(<any>state, action);

      expect(result.modelsLoaded).toBe(false);
    });
    it('should return list of models', () => {
      const models:Model[] = [
        {
          id: 'id1',
          name: '3DModel1',
          thumbnailPath:
            'https://dev-content.mepdevelopment.com/mep-300000321148167-a0072d9772184dc6b95333f4bdee7022-thumb.png',
          status: 1,
          createdDate: '21/06/23',
          estimateId:"estimateId"
        },
      ];
      const action = ModelsActions.modelsLoaded({ payload: models });
      const result: ModelsState = modelsReducer(initialState, action);


      expect(result.modelsLoaded).toBe(true);
      expect(result.modelsList.length).toBe(1);
    });
  });
});
