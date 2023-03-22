import * as AssemblyTakeoffSelectors from './assembly-takeoff.selectors';

describe('Assembly Takeoff Selectors', () => {
  let state = {};

  beforeEach(() => {
    state = {
      assemblyTakeoff: {},
    };
  });

  describe('getAssemblyTakeoffState', () => {
    it('should return the feature state', () => {
      const result = AssemblyTakeoffSelectors.getAssemblyTakeoffState(state);

      const expected = {};

      expect(result).toEqual(expected);
    });
  });
});
