import {
  HvacTakeoffPartialState,
  initialState,
  HvacTakeoffState,
  HVAC_TAKEOFF_FEATURE_KEY,
} from './hvac-takeoff.reducer';
import {
  getHvacTakeoffState,
  getContentCatalog,
} from './hvac-takeoff.selectors';
import cloneDeep from 'lodash/cloneDeep';

describe('Hvac Takeoff Selectors', () => {
  let storeState: HvacTakeoffPartialState;
  let featureState: HvacTakeoffState;

  beforeEach(() => {
    featureState = cloneDeep(initialState);
    storeState = { [HVAC_TAKEOFF_FEATURE_KEY]: featureState };
  });

  describe('getHvacTakeoffState', () => {
    it('should return the feature state', () => {
      const result = getHvacTakeoffState(storeState);
      expect(result).toEqual(initialState);
    });
  });

  describe('getContentCatalog', () => {
    it('should return the current content catalog', () => {
      featureState = {catalog: 'catalog'};
      storeState = { [HVAC_TAKEOFF_FEATURE_KEY]: featureState };
      const result = getContentCatalog(storeState);

      expect(result).toEqual('catalog');
    });
  });

});
