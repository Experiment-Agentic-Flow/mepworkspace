import { TotalCost } from '../models/total-cost';
import { directCostsQuery } from './direct-costs.selectors';

describe('DirectCosts Selectors', () => {
  it("getIsPanelOpened() should return the current 'isPanelOpened' status", () => {
    const storeState = { directCosts: { isPanelOpened: true } };

    const result = directCostsQuery.getIsPanelOpened(storeState);

    expect(result).toBe(true);
  });

  it("getDirectCostsLoaded() should return the current 'directCosts' list", () => {
    const storeState = { directCosts: { directCostsList: [] } };

    const result = directCostsQuery.getDirectCostsLoaded(storeState);

    expect(result).toEqual([]);
  });

  it("getDirectCostsLoadedStatus() should return the current 'hasLoadedDirectCosts' status", () => {
    const storeState = { directCosts: { hasLoadedDirectCosts: true } };

    const result = directCostsQuery.getDirectCostsLoadedStatus(storeState);

    expect(result).toBe(true);
  });

  it("getTotalCost() should return the current 'totalCost' object", () => {
    const totalCost: TotalCost = {
      total: 10,
    };

    const storeState = { directCosts: { totalCost: totalCost } };

    const result = directCostsQuery.getTotalCost(storeState);

    expect(result).toBe(totalCost);
  });
});
