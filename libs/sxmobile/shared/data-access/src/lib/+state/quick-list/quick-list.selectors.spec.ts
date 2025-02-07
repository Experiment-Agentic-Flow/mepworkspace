import { QUICK_LIST_FEATURE_KEY, SxmobileQuickListState } from './quick-list.reducer';
import { getQuickListState, quickListQuery } from './quick-list.selectors';

const QUICK_LIST_MOCK = {
  id: 1,
};

const ACTIVE_QUICK_LIST_MOCK = 'activeQuickList';

describe('Projects Selectors', () => {
  let storeState: {
    quickList: SxmobileQuickListState;
  };

  beforeEach(() => {
    storeState = {
      quickList: {
        quickLists: QUICK_LIST_MOCK,
        activeQuickList: ACTIVE_QUICK_LIST_MOCK,
        updatedTestProperty: 'none',
      },
    };
  });

  describe('getProjectsState', () => {
    it('should select the feature state', () => {
      const mockProjectsState: SxmobileQuickListState = {
        quickLists: {},
        activeQuickList: null,
        updatedTestProperty: 'none',
      };
      const state = {
        [QUICK_LIST_FEATURE_KEY]: mockProjectsState,
      };

      const result = getQuickListState(state);
      expect(result).toBe(mockProjectsState);
    });
  });

  it('getQuickLists should return the Quick Lists', () => {
    const result = quickListQuery.getQuickLists(storeState);
    expect(result).toEqual(QUICK_LIST_MOCK);
  });

  it('activeQuickList should return active quick list', () => {
    const result = quickListQuery.getActiveQuickList(storeState);
    expect(result).toEqual(ACTIVE_QUICK_LIST_MOCK);
  });
});
