import { initialState } from './library-takeoff.reducer';
import * as LibraryTakeoffSelectors from './library-takeoff.selectors';

describe('Library Takeoff Selectors', () => {
  let state;
  beforeEach(() => {
    state = { 
      libraryTakeoff: {
        ...initialState,
      }
    };
  });

  describe('getLibraryTakeoffState', () => {
    it('should return the feature state', () => {
      const result = LibraryTakeoffSelectors.getLibraryTakeoffState(state);

      const expected = {
        ...initialState,
      };

      expect(result).toEqual(expected);
    });
  });

  describe('getAvailableSizes', () => {
    it('should return availableSizes', () => {
      state.libraryTakeoff.availableSizes = ['size-a', 'size-b'];

      const result = LibraryTakeoffSelectors.getAvailableSizes(state);

      expect(result).toEqual(['size-a', 'size-b']);
    });
  });
});
