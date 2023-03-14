import { initialState } from './library-takeoff.reducer';
import * as LibraryTakeoffSelectors from './library-takeoff.selectors';

describe('Library Takeoff Selectors', () => {
  let state;
  beforeEach(() => {
    state = { 
      libraryTakeoff: {
        material: "copper",
        itemSize: "1234 * 5678",
        availableSizes: ['size-a', 'size-b'],
      }
    };
  });

  describe('getLibraryTakeoffState', () => {
    it('should return the feature state', () => {
      const result = LibraryTakeoffSelectors.getLibraryTakeoffState(state);

      const expected = {
        material: "copper",
        itemSize: "1234 * 5678",
        availableSizes: ['size-a', 'size-b'],
      };

      expect(result).toEqual(expected);
    });
  });

  describe('getAvailableSizes', () => {
    it('should return availableSizes', () => {
      const result = LibraryTakeoffSelectors.getAvailableSizes(state);

      expect(result).toEqual(['size-a', 'size-b']);
    });
  });
});
