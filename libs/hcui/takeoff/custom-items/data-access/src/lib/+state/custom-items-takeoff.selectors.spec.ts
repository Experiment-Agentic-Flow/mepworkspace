import {
  CUSTOM_ITEMS_TAKEOFF_FEATURE_KEY,
  CustomItemsTakeoffPartialState,
  CustomItemsTakeoffState,
  initialState,
} from './custom-items-takeoff.reducer';
import * as CustomItemsTakeoffSelectors from './custom-items-takeoff.selectors';
import cloneDeep from 'lodash/cloneDeep';

describe('CustomItemsTakeoff Selectors', () => {
  let featureState: CustomItemsTakeoffState;
  let storeState: CustomItemsTakeoffPartialState;

  beforeEach(() => {
    featureState = cloneDeep(initialState);
    storeState = { [CUSTOM_ITEMS_TAKEOFF_FEATURE_KEY]: featureState };
  });

  describe('CustomItemsTakeoff Selectors', () => {
    it('should select the feature state', () => {
      const result = CustomItemsTakeoffSelectors.getCustomItemsTakeoffState(storeState);

      expect(result).toEqual(featureState);
    });
  });
});
