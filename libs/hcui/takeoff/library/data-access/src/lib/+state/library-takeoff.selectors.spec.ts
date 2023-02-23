import {
  initialState,
  LibraryTakeoffPartialState,
  LibraryTakeoffState,
  LIBRARY_TAKEOFF_FEATURE_KEY,
} from './library-takeoff.reducer';
import * as LibraryTakeoffSelectors from './library-takeoff.selectors';

describe('Library Takeoff Selectors', () => {
  let rootState: LibraryTakeoffPartialState;
  let featureState: LibraryTakeoffState;
  beforeEach(() => {
    featureState = { ...initialState };
    rootState = {
      [LIBRARY_TAKEOFF_FEATURE_KEY]: featureState,
    };
  });

  describe('getLibraryTakeoffState', () => {
    it('should return the feature state', () => {
      const result = LibraryTakeoffSelectors.getLibraryTakeoffState(rootState);

      expect(result).toEqual(featureState);
    });
  });

  describe('getAvailableSizes', () => {
    it('should return availableSizes', () => {
      const expectedSizes = ['size-a', 'size-b'];
      featureState.availableSizes = [...expectedSizes];

      const result = LibraryTakeoffSelectors.getAvailableSizes(rootState);

      expect(result).toEqual(expectedSizes);
    });
  });
});
