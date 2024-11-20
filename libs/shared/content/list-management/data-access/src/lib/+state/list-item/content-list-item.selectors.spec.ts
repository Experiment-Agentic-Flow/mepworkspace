import { cloneDeep } from 'lodash';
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

  it("getSanitizedItemsCount should return the 'sanitizedCount'", () => {
    contentListItemState.sanitizedCount = 5;

    const result = ContentListItemSelectors.getSanitizedItemsCount(storeState);

    expect(result).toEqual(5);
  });

  it("getIsSanitizedItemChanged should return the 'isSanitizedItemChanged'", () => {
    contentListItemState.isSanitizedItemChanged = true;

    const result = ContentListItemSelectors.getIsSanitizedItemChanged(storeState);

    expect(result).toBeTruthy();
  });
});
