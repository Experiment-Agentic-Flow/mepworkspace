import cloneDeep from 'lodash/cloneDeep';
import {
  CONTENT_LIST_MANAGEMENT_FEATURE_KEY,
  ContentListManagementPartialState,
} from '../content-list-management.reducer';
import { ContentListItemState, initialState } from './content-list-item.reducer';
import * as ContentListItemSelectors from './content-list-item.selectors';

describe('ContentListItem Selectors', () => {
  let storeState: ContentListManagementPartialState;
  let contentListItemState: ContentListItemState;

  beforeEach(() => {
    contentListItemState = cloneDeep(initialState);
    storeState = {
      [CONTENT_LIST_MANAGEMENT_FEATURE_KEY]: {
        listItems: contentListItemState,
      } as any,
    };
  });

  it("getIsAddItemSpinnerVisible should return the 'isAddItemSpinnerVisible", () => {
    contentListItemState.isAddItemSpinnerVisible = true;

    const result = ContentListItemSelectors.getIsAddItemSpinnerVisible(storeState);

    expect(result).toBeTruthy();
  });

  it("getCustomData should return the 'customData", () => {
    const mockStateData = [{
      id: '242756',
      topazId: '04757',
      discountMultiplier: 2,
      netPrice: 36,
      customLabor: 1
    }]
    contentListItemState.customData = mockStateData;

    const result = ContentListItemSelectors.getCustomData(storeState);

    expect(result).toEqual(mockStateData);
  });
});
