import { SIDEBAR_FEATURE_KEY, SidebarState } from './sidebar.reducer';
import { selectSidebarState, sidebarQuery } from './sidebar.selectors';

describe('Sidebar Selectors', () => {
  it('selectSidebarState should select the feature state', () => {
    const mockSidebarState: SidebarState = {
      toggleSidebar: true,
      threadId: '123',
      threads: [
        { id: '1', name: 'Thread 1' },
        { id: '2', name: 'Thread 2' },
      ],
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
      threadId: '123',
      threads: [
        { id: '1', name: 'Thread 1' },
        { id: '2', name: 'Thread 2' },
      ],
    };
    const state = {
      [SIDEBAR_FEATURE_KEY]: mockSidebarState,
    };
    const result = sidebarQuery.getToggleSidebar(state);
    expect(result).toBe(false);
  });

  it('sidebarQuery.getThreads should select threads array', () => {
    const mockSidebarState: SidebarState = {
      toggleSidebar: false,
      threadId: '123',
      threads: [
        { id: '1', name: 'Thread 1' },
        { id: '2', name: 'Thread 2' },
      ],
    };
    const state = {
      [SIDEBAR_FEATURE_KEY]: mockSidebarState,
    };
    const result = sidebarQuery.getThreads(state);
    expect(result).toEqual([
      { id: '1', name: 'Thread 1' },
      { id: '2', name: 'Thread 2' },
    ]);
  });

  it('sidebarQuery.getOpenThread should select threadId', () => {
    const mockSidebarState: SidebarState = {
      toggleSidebar: false,
      threadId: '123',
      threads: [
        { id: '1', name: 'Thread 1' },
        { id: '2', name: 'Thread 2' },
      ],
    };
    const state = {
      [SIDEBAR_FEATURE_KEY]: mockSidebarState,
    };
    const result = sidebarQuery.getOpenThread(state);
    expect(result).toBe('123');
  });
});
