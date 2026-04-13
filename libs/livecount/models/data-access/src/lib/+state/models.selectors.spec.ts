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
        groupingDefinition: [],
        selectedItemTypes: [],
        activeProperties: [],
        customerId: 'CustomerId',
        projectId: 'ProjectId',
        versionId: '1',
        isModelConverted: false,
      },
      {
        id: 'id2',
        name: '3DModel2',
        thumbnailPath: 'model2.png',
        status: '2',
        createdDate: '21/06/23',
        estimateId: 'estimateid',
        connectFileId: 'connectFileId',
        groupingDefinition: [],
        selectedItemTypes: [],
        activeProperties: [],
        customerId: 'CustomerId',
        projectId: 'ProjectId',
        versionId: '1',
        isModelConverted: false,
      },
      {
        id: 'id3',
        name: '3DModel3',
        thumbnailPath: 'model3.png',
        status: '0',
        createdDate: '21/06/23',
        estimateId: 'estimateid',
        connectFileId: 'connectFileId',
        groupingDefinition: [],
        selectedItemTypes: [],
        activeProperties: [],
        customerId: 'CustomerId',
        projectId: 'ProjectId',
        versionId: '1',
        isModelConverted: false,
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
  it('getIsModelsOperationInProgress() should return the isModelsOperationInProgress', () => {
    modelsState.isModelsOperationInProgress = true;
    const results = ModelsQuery.getIsModelsOperationInProgress(storeState);
    expect(results).toBe(true);
  });

  it('getModelOrchestratorState() should return the modelsOrchestratorState', () => {
    modelsState.modelsOrchestratorState = {
      hubConnected: false,
    };
    const results = ModelsQuery.getModelOrchestratorState(storeState);
    expect(results).toEqual(modelsState.modelsOrchestratorState);
  });

  it('getModelConversionInProgress() should return the model conversion progress percentage', () => {
    modelsState.modelConversionInProgress = 80;
    const results = ModelsQuery.getModelConversionInProgress(storeState);
    expect(results).toBe(80);
  });

  it('getVersioningModelId() should return the versioningModelId', () => {
    modelsState.versioningModelId = 'version-model-123';
    const results = ModelsQuery.getVersioningModelId(storeState);
    expect(results).toBe('version-model-123');
  });
});
