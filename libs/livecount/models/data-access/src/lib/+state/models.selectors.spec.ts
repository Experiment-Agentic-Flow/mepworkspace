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
        estimateId: 'estimateid',
        customerId: 'CustomerId',
        status: '1',
        groupingDefinition: [],
        selectedItemTypes: [],
        activeProperties: [],
        activeVersion: { connectFileId: 'connectFileId', connectVersionId: '1', name: '3DModel1', versionNumber: 1, isModelConverted: false, uploadedAt: '21/06/23', thumbnailPath: 'model1.png' },
        versions: [],
      },
      {
        id: 'id2',
        estimateId: 'estimateid',
        customerId: 'CustomerId',
        status: '2',
        groupingDefinition: [],
        selectedItemTypes: [],
        activeProperties: [],
        activeVersion: { connectFileId: 'connectFileId', connectVersionId: '1', name: '3DModel2', versionNumber: 1, isModelConverted: false, uploadedAt: '21/06/23', thumbnailPath: 'model2.png' },
        versions: [],
      },
      {
        id: 'id3',
        estimateId: 'estimateid',
        customerId: 'CustomerId',
        status: '0',
        groupingDefinition: [],
        selectedItemTypes: [],
        activeProperties: [],
        activeVersion: { connectFileId: 'connectFileId', connectVersionId: '1', name: '3DModel3', versionNumber: 1, isModelConverted: false, uploadedAt: '21/06/23', thumbnailPath: 'model3.png' },
        versions: [],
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
});
