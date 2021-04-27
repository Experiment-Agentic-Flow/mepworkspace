import * as DirectCostsActions from './direct-costs.actions';

describe('DirectCosts Actions', () => {
  it('should return togglePanel action', () => {
    expect(DirectCostsActions.togglePanel({ opened: true }).type).toBe('[Direct Costs] Toggle Panel');
  });

  it('should return loadDirectCosts action', () => {
    expect(DirectCostsActions.loadDirectCosts({ contractId: 'contractId' }).type).toBe(
      '[Direct Costs] Load DirectCosts'
    );
  });

  it('should return loadDirectCostsSuccess action', () => {
    expect(DirectCostsActions.loadDirectCostsSuccess({ payload: [] }).type).toBe(
      '[Direct Costs] Load DirectCosts Success'
    );
  });

  it('should return loadDirectCostsFailure action', () => {
    expect(DirectCostsActions.loadDirectCostsFailure().type).toBe('[Direct Costs] Load DirectCosts Failure');
  });
});
