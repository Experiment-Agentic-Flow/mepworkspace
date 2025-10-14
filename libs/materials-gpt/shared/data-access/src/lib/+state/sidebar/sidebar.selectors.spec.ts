import { SIDEBAR_FEATURE_KEY, SidebarState } from './sidebar.reducer';
import { selectSidebarState } from './sidebar.selectors';

describe('Sidebar Selectors', () => {
  it('selectSidebarState should select the feature state', () => {
    const mockSidebarState: SidebarState = {
      // mock your sidebar state here
    };

    const state = {
      [SIDEBAR_FEATURE_KEY]: mockSidebarState,
    };

    const result = selectSidebarState(state);

    expect(result).toBe(mockSidebarState);
  });
});
