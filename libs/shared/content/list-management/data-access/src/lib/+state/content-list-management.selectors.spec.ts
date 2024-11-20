import { cloneDeep } from 'lodash';
import {
  CONTENT_LIST_MANAGEMENT_FEATURE_KEY,
  ContentListManagementPartialState,
} from './content-list-management.reducer';
import * as ContentListManagementSelectors from './content-list-management.selectors';

describe('ContentListManagement Selectors', () => {
  let storeState: ContentListManagementPartialState;

  beforeEach(() => {
    storeState = {
      [CONTENT_LIST_MANAGEMENT_FEATURE_KEY]: {
        showSanitizedContent: true,
      } as any,
    };
  });

  it("getShowSanitizedContent should return the 'showSanitizedContent'", () => {
    const result = ContentListManagementSelectors.getShowSanitizedContent(storeState);

    expect(result).toBeTruthy();
  });
});
