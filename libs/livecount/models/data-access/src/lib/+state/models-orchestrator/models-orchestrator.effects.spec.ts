import { ModelsOrchestratorEffects } from './models-orchestrator.effects';


describe('ModelsOrchestratorEffects', () => {
  it('should be created', () => {
    const effects = new ModelsOrchestratorEffects({} as any);
    expect(effects).toBeTruthy();
  });
});
