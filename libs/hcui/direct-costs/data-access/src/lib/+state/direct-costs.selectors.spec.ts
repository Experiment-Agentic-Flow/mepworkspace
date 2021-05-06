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
});
