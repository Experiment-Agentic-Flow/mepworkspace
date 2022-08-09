import { takeoffOrchestratorReducer, initialState } from './takeoff-orchestrator.reducer';

describe('TakeoffOrchestrator Reducer', () => {
  describe('an unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = takeoffOrchestratorReducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });
});
