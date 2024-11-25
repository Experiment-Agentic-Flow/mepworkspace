import { QUICK_LIST_FEATURE_KEY, SxmobileQuickListState } from './quick-list.reducer';
import { getQuickListState, quickListQuery } from './quick-list.selectors';

describe('Projects Selectors', () => {
  let storeState: {
    projects: SxmobileQuickListState;
  };

  beforeEach(() => {
    storeState = {
      projects: {
        quickLists: {},
        activeQuickList: null,
      },
    };
  });

  describe('getProjectsState', () => {
    it('should select the feature state', () => {
      const mockProjectsState: SxmobileQuickListState = {
        quickLists: {},
        activeQuickList: null,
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
    expect(result).toEqual({});
  });
});
