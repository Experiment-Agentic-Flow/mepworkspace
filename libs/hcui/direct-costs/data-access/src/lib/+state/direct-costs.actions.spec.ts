import { DirectCost } from '../models/direct-cost';
import { TotalCost } from '../models/total-cost';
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

  it('should return saveDirectCost action', () => {
    expect(DirectCostsActions.saveDirectCost({directCost : <DirectCost>{} }).type).toBe(
      '[Direct Costs] Save DirectCost'
    );
  });

  it('should return saveDirectCostSuccess action', () => {
    expect(DirectCostsActions.saveDirectCostSuccess({payload : <DirectCost>{} }).type).toBe(
      '[Direct Costs] Save DirectCost Success'
    );
  });

  it('should return saveDirectCostFailure action', () => {
    expect(DirectCostsActions.saveDirectCostFailure().type).toBe(
      '[Direct Costs] Save DirectCost Failure'
    );
  });

  it('should return calculateTotalCost action', () => {
    expect(DirectCostsActions.calculateTotalCost({ quantity: 0, cost: 0 }).type).toBe(
      '[Direct Costs] Calculate Total Cost'
    );
  });

  it('should return calculateTotalCostSuccess action', () => {
    expect(DirectCostsActions.calculateTotalCostSuccess({ payload: <TotalCost>{} }).type).toBe(
      '[Direct Costs] Calculate Total Cost Success'
    );
  });

  it('should return resetTotalCost action', () => {
    expect(DirectCostsActions.resetTotalCost().type).toBe('[Direct Costs] Reset Total Cost');
  });
});
