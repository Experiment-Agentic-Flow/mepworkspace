import {
  modelsOrchestratorReducer,
  modelsOrchestratorInitialState,
  ModelsOrchestratorState,
} from './models-orchestrator.reducer';
import * as ModelsOrchestratorActions from './models-orchestrator.actions';
import { ModelConversionResponse } from '@hcworkspace/livecount/models/model';

describe('ModelsOrchestratorReducer', () => {
  it('should return initial state', () => {
    const state = modelsOrchestratorReducer(undefined, { type: 'unknown' });
    expect(state).toEqual(modelsOrchestratorInitialState);
  });

  it('should reset models orchestrator state to initial state', () => {
    const state = { modelConversionInProgress: true, hubConnected: true };
    const action = ModelsOrchestratorActions.resetHubConnection();
    const result: ModelsOrchestratorState = modelsOrchestratorReducer(<any>state, action);
    expect(result).toEqual(modelsOrchestratorInitialState);
  });

  it('should set hubConnected to true when hubConnectionCreated action is dispatched', () => {
    const state = { modelConversionInProgress: false, hubConnected: false };
    const action = ModelsOrchestratorActions.hubConnectionCreated();
    const result: ModelsOrchestratorState = modelsOrchestratorReducer(<any>state, action);
    expect(result.hubConnected).toBe(true);
  });
  it('should set modelConversionInProgress to false when modelConversionCompleted action is dispatched', () => {
    const state = { modelConversionInProgress: true, hubConnected: true };
    const action = ModelsOrchestratorActions.modelConversionCompleted({
      message: {
        jobModelId: '1',
      } as ModelConversionResponse,
    });
    const result: ModelsOrchestratorState = modelsOrchestratorReducer(<any>state, action);
    expect(result.modelConversionInProgress).toBe(false);
  });
  it('should set modelConversionInProgress to false when modelConversionFailed action is dispatched', () => {
    const state = { modelConversionInProgress: true, hubConnected: true };
    const action = ModelsOrchestratorActions.modelConversionFailed({ message: { error: 'Some error' } });
    const result: ModelsOrchestratorState = modelsOrchestratorReducer(<any>state, action);
    expect(result.modelConversionInProgress).toBe(false);
  });
  it('should set hubConnected to false and modelConversionInProgress to false when hubDisconnected action is dispatched', () => {
    const state = { modelConversionInProgress: true, hubConnected: true };
    const action = ModelsOrchestratorActions.hubDisconnected();
    const result: ModelsOrchestratorState = modelsOrchestratorReducer(<any>state, action);
    expect(result.hubConnected).toBe(false);
    expect(result.modelConversionInProgress).toBe(false);
  });
  it('should set modelConversionInProgress to false when hubError action is dispatched', () => {
    const state = { modelConversionInProgress: true, hubConnected: true };
    const action = ModelsOrchestratorActions.hubError({ error: 'Some error' });
    const result: ModelsOrchestratorState = modelsOrchestratorReducer(<any>state, action);
    expect(result.modelConversionInProgress).toBe(false);
  });
  
});
