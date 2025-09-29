import { selectDummy } from './models-orchestrator.selectors';

describe('ModelsOrchestratorSelectors', () => {
  it('should select dummy', () => {
    const result = selectDummy.projector({ dummy: true });
    expect(result).toBe(true);
  });
});
