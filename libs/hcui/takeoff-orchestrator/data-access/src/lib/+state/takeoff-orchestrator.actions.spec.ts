import * as fromTakeoffOrchestrator from './takeoff-orchestrator.actions';

describe('loadTakeoffOrchestrators', () => {
  it('should return an action', () => {
    expect(fromTakeoffOrchestrator.loadTakeoffOrchestrators().type).toBe('[TakeoffOrchestrator] Load TakeoffOrchestrators');
  });
});
