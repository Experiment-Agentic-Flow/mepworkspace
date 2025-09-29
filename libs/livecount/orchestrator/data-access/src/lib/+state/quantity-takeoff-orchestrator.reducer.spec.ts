import { quantityTakeoffOrchestratorReducer, initialState } from './quantity-takeoff-orchestrator.reducer';

describe('QuantityTakeoffOrchestratorReducer', () => {
  it('should return initial state', () => {
    const state = quantityTakeoffOrchestratorReducer(undefined, { type: 'unknown' });
    expect(state).toEqual(initialState);
  });
});
