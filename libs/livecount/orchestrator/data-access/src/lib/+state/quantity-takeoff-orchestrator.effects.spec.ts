import { QuantityTakeoffOrchestratorEffects } from './quantity-takeoff-orchestrator.effects';


describe('QuantityTakeoffOrchestratorEffects', () => {
  it('should be created', () => {
    const effects = new QuantityTakeoffOrchestratorEffects({} as any);
    expect(effects).toBeTruthy();
  });
});
