import { SIDEBAR_FEATURE_KEY, SidebarState } from './sidebar.reducer';
import { selectSidebarState, sidebarQuery } from './sidebar.selectors';

describe('Sidebar Selectors', () => {
  it('selectSidebarState should select the feature state', () => {
    const mockSidebarState: SidebarState = {
      toggleSidebar: true,
    };

    const state = {
      [SIDEBAR_FEATURE_KEY]: mockSidebarState,
    };

    const result = selectSidebarState(state);
    expect(result).toBe(mockSidebarState);
  });

  it('sidebarQuery.getToggleSidebar should select toggleSidebar value', () => {
    const mockSidebarState: SidebarState = {
      toggleSidebar: false,
    };
    const state = {
      [SIDEBAR_FEATURE_KEY]: mockSidebarState,
    };
    const result = sidebarQuery.getToggleSidebar(state);
    expect(result).toBe(false);
  });
});
