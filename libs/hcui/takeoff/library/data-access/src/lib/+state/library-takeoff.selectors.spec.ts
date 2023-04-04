import { LibraryTakeoffPartialState, initialState, LibraryTakeoffState, LIBRARY_TAKEOFF_FEATURE_KEY } from './library-takeoff.reducer';
import { getLibraryTakeoffState, getAvailableSizes, getContentCatalog } from './library-takeoff.selectors';
import cloneDeep from 'lodash/cloneDeep';

describe('Library Takeoff Selectors', () => {
  let storeState: LibraryTakeoffPartialState;
  let featureState: LibraryTakeoffState;
  
  beforeEach(() => {
    featureState = cloneDeep(initialState);
    storeState = { [LIBRARY_TAKEOFF_FEATURE_KEY]: featureState };
  });

  describe('getLibraryTakeoffState', () => {
    it('should return the feature state', () => {
      const result = getLibraryTakeoffState(storeState);
      expect(result).toEqual(initialState);
    });
  });

  describe('getContentCatalog', () => {
    it('should return the current content catalog', () => {
      featureState.contentCatalog = 'catalog';
      const result = getContentCatalog(storeState);
      
      expect(result).toEqual('catalog');
    });
  });

  describe('getAvailableSizes', () => {
    it('should return availableSizes', () => {
      const expectedSizes = ['size-a', 'size-b'];
      featureState.availableSizes = expectedSizes;

      const result = getAvailableSizes(storeState);

      expect(result).toEqual(expectedSizes);
    });
  });
});
