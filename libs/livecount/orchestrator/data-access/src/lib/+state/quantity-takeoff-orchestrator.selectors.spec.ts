import { selectDummy } from './quantity-takeoff-orchestrator.selectors';

describe('QuantityTakeoffOrchestratorSelectors', () => {
  it('should select dummy', () => {
    const result = selectDummy.projector({ dummy: true });
    expect(result).toBe(true);
  });
});
