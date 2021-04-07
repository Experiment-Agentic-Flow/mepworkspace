import { directCostsQuery } from './direct-costs.selectors';

describe('DirectCosts Selectors', () => {
  beforeEach(() => {});

  it("getIsPanelOpened() should return the current 'isPanelOpened' status", () => {
    const storeState = { directCosts: { isPanelOpened: true } };

    const result = directCostsQuery.getIsPanelOpened(storeState);

    expect(result).toBe(true);
  });
});
