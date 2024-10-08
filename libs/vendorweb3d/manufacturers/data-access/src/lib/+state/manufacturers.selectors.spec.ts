import { MANUFACTURERS_FEATURE_KEY, ManufacturersState } from './manufacturers.reducer';
import { getManufacturersState } from './manufacturers.selectors';

describe('Manufacturers Selectors', () => {
  describe('getManufacturersState', () => {
    it('should select the feature state', () => {
      const mockManufacturersState: ManufacturersState = {};
      const state = {
        [MANUFACTURERS_FEATURE_KEY]: mockManufacturersState,
      };

      const result = getManufacturersState(state);

      expect(result).toBe(mockManufacturersState);
    });
  });
});
