import * as AutomaticFittingsToggleQuery from './automatic-fittings-toggle.selectors';

describe('AutomaticFittingsToggle Selectors', () => {
  let storeState;
  beforeEach(() => {
    storeState = { automaticFittings: { nodeSolverResults: [], isFittingGenerationEnabled: undefined } };
  });

  it("getIsFittingGenerationEnabled() should return the current value of 'isFittingGenerationEnabled'", () => {
    const storeState = { automaticFittings: { isFittingGenerationEnabled: true } };
    const result = AutomaticFittingsToggleQuery.getIsFittingGenerationEnabled(storeState);

    expect(result).toEqual(true);
  });

  it("getIsFittingGenerationSupported() should return the current value of 'isFittingGenerationSupported'", () => {
    const storeState = { automaticFittings: { isFittingGenerationSupported: true } };
    const result = AutomaticFittingsToggleQuery.getIsFittingGenerationSupported(storeState);

    expect(result).toEqual(true);
  });
});
