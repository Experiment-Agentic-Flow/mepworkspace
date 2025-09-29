import { QuantityTakeoffOrchestratorFacade } from './quantity-takeoff-orchestrator.facade';

describe('QuantityTakeoffOrchestratorFacade', () => {
  it('should return dummy', () => {
    const facade = new QuantityTakeoffOrchestratorFacade();
    expect(facade.dummyMethod()).toBe('dummy');
  });
});
