import {
  initialState,
  LibraryTakeoffPartialState
} from './library-takeoff.reducer';
import * as LibraryTakeoffSelectors from './library-takeoff.selectors';

describe('Library Takeoff Selectors', () => {
  let storeState: LibraryTakeoffPartialState;

  beforeEach(() => {
    storeState = {
      libraryTakeoff: { ...initialState },
    };
  });

  describe('getLibraryTakeoffState', () => {
    it('should return the feature state', () => {
      const result = LibraryTakeoffSelectors.getLibraryTakeoffState(storeState);

      expect(result).toEqual(storeState.libraryTakeoff);
    });
  });

  describe('getAvailableSizes', () => {
    it('should return availableSizes', () => {
      const expectedSizes = ['size-a', 'size-b'];
      storeState.libraryTakeoff.availableSizes = [...expectedSizes];

      const result = LibraryTakeoffSelectors.getAvailableSizes(storeState);

      expect(result).toEqual(expectedSizes);
    });
  });
});
