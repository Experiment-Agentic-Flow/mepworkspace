import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { CustomItemsTakeoffPartialState, initialState } from './custom-items-takeoff.reducer';
import { customItemsTakeoffQuery } from './custom-items-takeoff.selectors';

describe('CustomItemsTakeoff Selectors', () => {
  let storeState: CustomItemsTakeoffPartialState;

  beforeEach(() => {
    storeState = { customItemsTakeoff: { ...initialState } };
  });

  describe('contentSize', () => {
    it('should return the content size', () => {
      storeState.customItemsTakeoff.contentSize = '1x2x5';

      const result = customItemsTakeoffQuery.getContentSize(storeState);

      expect(result).toEqual(ItemMeasureType.Count);
    });
  });
});
