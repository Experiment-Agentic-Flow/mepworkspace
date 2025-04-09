import { cloneDeep } from 'lodash';
import {
  CONTENT_LIST_MANAGEMENT_FEATURE_KEY,
  ContentListManagementPartialState,
} from '../content-list-management.reducer';
import { ContextState, initialState } from './context.reducer';
import * as ContextSelectors from './context.selectors';

describe('Context Selectors', () => {
  let storeState: ContentListManagementPartialState;
  let contextState: ContextState;

  beforeEach(() => {
    contextState = cloneDeep(initialState);
    storeState = {
      [CONTENT_LIST_MANAGEMENT_FEATURE_KEY]: {
        context: contextState,
      } as any,
    };
  });

  it("getIsSanitizedContentShown should return 'isSanitizedContentShown' value", () => {
    contextState.isSanitizedContentShown = true;

    const result = ContextSelectors.getIsSanitizedContentShown(storeState);

    expect(result).toBeTruthy();
  });

  it("getIsOrderedContentShown should return 'showOrderedContent' value", () => {
    contextState.showOrderedContent = true;

    const result = ContextSelectors.getIsOrderedContentShown(storeState);

    expect(result).toBeTruthy();
  });
});
