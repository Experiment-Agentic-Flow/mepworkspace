import { LibraryTakeoffPartialState } from './library-takeoff.reducer';
import { getLibraryTakeoffState, getAvailableSizes} from './library-takeoff.selectors';

describe('Library Takeoff Selectors', () => {
  let storeState: LibraryTakeoffPartialState;
  beforeEach(() => {
    storeState = {
      libraryTakeoff: {
        material: undefined,
        itemSize: undefined,
        availableSizes: [],
      }
    };
  });

  describe('getLibraryTakeoffState', () => {
    it('should return the feature state', () => {
      const result = getLibraryTakeoffState(storeState);

      const expected = {
        material: undefined,
        itemSize: undefined,
        availableSizes: [],
      };

      expect(result).toEqual(expected);
    });
  });

  describe('getAvailableSizes', () => {
    it('should return availableSizes', () => {
      const expectedSizes = ['size-a', 'size-b'];
      storeState.libraryTakeoff.availableSizes = expectedSizes;

      const result = getAvailableSizes(storeState);

      expect(result).toEqual(expectedSizes);
    });
  });
});
