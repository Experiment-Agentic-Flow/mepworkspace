import { automaticFittingsQuery } from './automatic-fittings.selectors';

describe('AutomaticFittings Selectors', () => {
  let storeState;
  beforeEach(() => {
    storeState = { automaticFittings: { nodeSolverResults: [], isFittingGenerationEnabled: undefined } };
  });

  it("getNodeSolverResults() should return the value of 'nodeSolverResults'", () => {
    const nodeSolverResults = <any>[{ connectorId: '1234', bendAngle: 90 }];
    const storeState = { automaticFittings: { nodeSolverResults: [nodeSolverResults] } };
    const result = automaticFittingsQuery.getNodeSolverResults(storeState);

    expect(result).toEqual([nodeSolverResults]);
  });

  it("getIsFittingGenerationEnabled() should return the value of 'isFittingGenerationEnabled'", () => {
    const storeState = { automaticFittings: { isFittingGenerationEnabled: true } };
    const result = automaticFittingsQuery.getIsFittingGenerationEnabled(storeState);

    expect(result).toEqual(true);
  });
});
