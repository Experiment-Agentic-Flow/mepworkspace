import { ModelsOrchestratorFacade } from './models-orchestrator.facade';

describe('ModelsOrchestratorFacade', () => {
  it('should return dummy', () => {
    const facade = new ModelsOrchestratorFacade();
    expect(facade.dummyMethod()).toBe('dummy');
  });
});
