import { ModelsOrchestratorReducer, initialState } from './models-orchestrator.reducer';

describe('ModelsOrchestratorReducer', () => {
  it('should return initial state', () => {
    const state = ModelsOrchestratorReducer(undefined, { type: 'unknown' });
    expect(state).toEqual(initialState);
  });
});
