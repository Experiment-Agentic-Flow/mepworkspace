import cloneDeep from 'lodash/cloneDeep';
import { CUSTOM_ITEMS_TAKEOFF_FEATURE_KEY, CustomItemsTakeoffPartialState, CustomItemsTakeoffState, initialState } from './custom-items-takeoff.reducer';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import * as  CustomItemsTakeoffSelectors from './custom-items-takeoff.selectors';

describe('CustomItemsTakeoff Selectors', () => {
  let featureState:  CustomItemsTakeoffState
  let storeState: CustomItemsTakeoffPartialState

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

 describe('contentSize', () => {
    it('should return the content size', () => {
      storeState.customItemsTakeoff.contentSize = '1x2x5';

      const result = CustomItemsTakeoffSelectors.getContentSize(storeState);

      expect(result).toEqual('1x2x5');
    });
  });

});

