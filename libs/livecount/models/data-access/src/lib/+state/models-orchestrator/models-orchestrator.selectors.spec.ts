import { cloneDeep } from 'lodash';
import { ModelsOrchestratorQuery } from './models-orchestrator.selectors';
import { MODELS_FEATURE_KEY, ModelsState, initialState } from '../models.reducer';

describe('ModelsOrchestratorSelectors', () => {
  let modelsState: ModelsState;
  let storeState;

  beforeEach(() => {
    modelsState = cloneDeep(initialState);
    storeState = {
      [MODELS_FEATURE_KEY]: modelsState,
    };
  });

  it('getHubConnectionStatus should return the hub connection status', () => {
    modelsState.modelsOrchestratorState.hubConnected = true;
    const results = ModelsOrchestratorQuery.getHubConnectionStatus(storeState);
    expect(results).toBe(true);
  });

  it('isModelConversionInProgress should return the models conversion inprogress status', () => {
    modelsState.modelsOrchestratorState.modelConversionInProgress = true;
    const results = ModelsOrchestratorQuery.isModelConversionInProgress(storeState);
    expect(results).toBe(true);
  });
});
