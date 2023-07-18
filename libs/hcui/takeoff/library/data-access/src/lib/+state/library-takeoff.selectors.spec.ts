import {
  LibraryTakeoffPartialState,
  initialState,
  LibraryTakeoffState,
  LIBRARY_TAKEOFF_FEATURE_KEY,
} from './library-takeoff.reducer';
import {
  getLibraryTakeoffState,
  getAvailableSizes,
  getContentCatalog,
  getSelectedSizePriceLabor,
} from './library-takeoff.selectors';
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
      const expectedSizes = [
        { size: 'size-a', unitPrice: 0, laborHours: 0 },
        { size: 'size-b', unitPrice: 0, laborHours: 0 },
      ];
      featureState.availableSizes = expectedSizes;

      const result = getAvailableSizes(storeState);

      expect(result).toEqual(['size-a', 'size-b']);
    });
  });

  describe('getSelectedSizePriceLabor', () => {
    it('should return the currently selected size price and labor information', () => {
      featureState.itemSize = 'size-b';

      const expectedSizes = [
        { size: 'size-a', unitPrice: 1, laborHours: 2 },
        { size: 'size-b', unitPrice: 3, laborHours: 4 },
      ];
      featureState.availableSizes = expectedSizes;

      const result = getSelectedSizePriceLabor(storeState);

      expect(result).toEqual({ size: 'size-b', unitPrice: 3, laborHours: 4});
    });

    it('should return an empty object when no size can be found', () => {
      featureState.itemSize = 'size-b';

      const expectedSizes = [
        { size: 'size-a', unitPrice: 1, laborHours: 2 },
        { size: 'size-b', unitPrice: 3, laborHours: 4 },
      ];
      featureState.availableSizes = expectedSizes;

      const result = getSelectedSizePriceLabor(storeState);

      expect(result).toEqual({ size: 'size-b', unitPrice: 3, laborHours: 4});
    });
  });
});
