import * as DirectCostsActions from './direct-costs.actions';

describe('DirectCosts Actions', () => {
  it('should return togglePanel action', () => {
    expect(DirectCostsActions.togglePanel({ opened: true }).type).toBe('[Direct Costs] Toggle Panel');
  });
});
