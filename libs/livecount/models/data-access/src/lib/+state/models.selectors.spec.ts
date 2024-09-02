import { cloneDeep } from 'lodash';
import { MODELS_FEATURE_KEY, ModelsState, initialState } from './models.reducer';
import { ModelsQuery } from './models.selectors';

describe('models selectors', () => {
  let modelsState: ModelsState;
  let storeState;

  beforeEach(() => {
    modelsState = cloneDeep(initialState);
    storeState = {
      [MODELS_FEATURE_KEY]: modelsState,
    };
  });

  it('getAllModels() should return the list of models', () => {
    modelsState.modelsList = [
      {
        id: 'id1',
        name: '3DModel1',
        thumbnailPath: 'model1.png',
        status: '1',
        createdDate: '21/06/23',
        estimateId: 'estimateid',
        connectFileId: 'connectFileId',
        groupProperties: [],
        itemTypes: [],
        modelProperties: [],
        customerId: 'CustomerId',
        projectId: 'ProjectId',
        versionId: '1',
      },
      {
        id: 'id2',
        name: '3DModel2',
        thumbnailPath: 'model2.png',
        status: '2',
        createdDate: '21/06/23',
        estimateId: 'estimateid',
        connectFileId: 'connectFileId',
        groupProperties: [],
        itemTypes: [],
        modelProperties: [],
        customerId: 'CustomerId',
        projectId: 'ProjectId',
        versionId: '1',
      },
      {
        id: 'id3',
        name: '3DModel3',
        thumbnailPath: 'model3.png',
        status: '0',
        createdDate: '21/06/23',
        estimateId: 'estimateid',
        connectFileId: 'connectFileId',
        groupProperties: [],
        itemTypes: [],
        modelProperties: [],
        customerId: 'CustomerId',
        projectId: 'ProjectId',
        versionId: '1',
      },
    ];
    const results = ModelsQuery.getAllModels(storeState);
    expect(results.length).toBe(3);
  });
  it('getModelsLoaded() should return the models load status', () => {
    modelsState.modelsLoaded = true;
    const results = ModelsQuery.getModelsLoaded(storeState);
    expect(results).toBe(true);
  });
  it('getModelsLoadError() should return the error message', () => {
    let error = 'error-exist';
    modelsState.modelsLoadError = error;
    const results = ModelsQuery.getModelsLoadError(storeState);
    expect(results).toBe(error);
  });
  it('getselectedConnectFileId() should return the selected connectFileId', () => {
    modelsState.selectedConnectFileId = 'connectFileId';
    const results = ModelsQuery.getSelectedConnectFileId(storeState);
    expect(results).toBe('connectFileId');
  });
  it('getModel3DTakeoffItemsAdded() should return the model3DTakeoffItemsAdded', () => {
    modelsState.model3DTakeoffItemsAdded = true;
    const results = ModelsQuery.getModel3DTakeoffItemsAdded(storeState);
    expect(results).toBe(true);
  });
  it('getModel3DTakeoffItemsAdding() should return the model3DTakeoffItemsAdding', () => {
    modelsState.model3DTakeoffItemsAdding = true;
    const results = ModelsQuery.getModel3DTakeoffItemsAdding(storeState);
    expect(results).toBe(true);
  });
  it('getModel3DProperties() should return the model3DProperties', () => {
    modelsState.properties = [
      { id: 'Class,Tekla Common', name: 'Class', setName: 'Tekla Common', type: 'string' },
      { id: 'Weight,Tekla Quantity', name: 'Weight', setName: 'Tekla Quantity', type: 'number' },
    ];
    const results = ModelsQuery.getModel3DProperties(storeState);
    expect(results).toEqual(modelsState.properties);
  });
  it('getColumnOptions() should return the columnOptions', () => {
    modelsState.columnOptions = {
      defaultVisibleColumns: ['column1', 'column2', 'column3'],
      jobModelProperties: ['property1', 'property2', 'property3'],
    };
    const results = ModelsQuery.getColumnOptions(storeState);
    expect(results).toEqual(modelsState.columnOptions);
  });
});
