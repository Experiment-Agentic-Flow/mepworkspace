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

  it('should reset hub connection state', () => {
    const state = { hubConnected: true };
    const action = ModelsOrchestratorActions.resetHubConnection();
    const result: ModelsOrchestratorState = modelsOrchestratorReducer(<any>state, action);
    expect(result.hubConnected).toBe(false);
  });

  it('should set hubConnected to true when hubConnectionCreated action is dispatched', () => {
    const state = { hubConnected: false };
    const action = ModelsOrchestratorActions.hubConnectionCreated();
    const result: ModelsOrchestratorState = modelsOrchestratorReducer(<any>state, action);
    expect(result.hubConnected).toBe(true);
  });

  it('should set hubConnected to false when hubDisconnected action is dispatched', () => {
    const state = { hubConnected: true };
    const action = ModelsOrchestratorActions.hubDisconnected();
    const result: ModelsOrchestratorState = modelsOrchestratorReducer(<any>state, action);
    expect(result.hubConnected).toBe(false);
  });
  
});
