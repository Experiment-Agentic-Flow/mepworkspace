import cloneDeep from 'lodash/cloneDeep';
import { ModelsState, initialState } from './models.reducer';
import { ModelsQuery } from './models.selectors';

describe('models selectors', () => {
  let modelsState: ModelsState;
  let storeState;
 
  beforeEach(() => {
    modelsState = cloneDeep(initialState);
    storeState = {
      modelsState: {
        modelsList: [
            {
              "id":"id1",
              "name" : "3DModel1",
              "thumbnailPath" : "https://dev-content.mepdevelopment.com/mep-300000321148167-a0072d9772184dc6b95333f4bdee7022-thumb.png",
              "status":1,
              "createdDate":"21/06/23",        
            },
            {
              "id":"id2",
              "name" : "3DModel2",
              "thumbnailPath" : "https://dev-content.mepdevelopment.com/mep-300000321148167-a0072d9772184dc6b95333f4bdee7022-thumb.png",
              "status":2,
              "createdDate":"21/06/23",        
            },
            {
              "id":"id3",
              "name" : "3DModel3",
              "thumbnailPath" : "https://dev-content.mepdevelopment.com/mep-300000321148167-a0072d9772184dc6b95333f4bdee7022-thumb.png",
              "status":0,
              "createdDate":"21/06/23",        
            },
          ],
        modelsLoaded: true,
      },
    };
  });
  
  it('getAllModels() should return the list of models', () => {
    const results = ModelsQuery.getAllModels(storeState);
    expect(results.length).toBe(3);
  });
  it('getAllModels() should return the list of models', () => {
    const results = ModelsQuery.getModelsLoaded(storeState);
    expect(results).toBe(true);
  });
});
