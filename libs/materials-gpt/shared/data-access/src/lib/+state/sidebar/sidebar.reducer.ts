import { createReducer, on } from '@ngrx/store';
import * as SidebarActions from './sidebar.actions';

export const SIDEBAR_FEATURE_KEY = 'sidebar';

export interface SidebarState {
  toggleSidebar: boolean;
  threadId: string | null;
  threads: Array<{ id: string; name: string }>;
}

export interface SidebarPartialState {
  readonly [SIDEBAR_FEATURE_KEY]: SidebarState;
}

export const initialState: SidebarState = {
  toggleSidebar: false,
  threadId: null,
  threads: [],
};

const emptyStateCopy: SidebarState = {
  toggleSidebar: false,
  threadId: null,
  threads: [],
};

export const sidebarReducer = createReducer(
  initialState,
  on(SidebarActions.updateSidebarState, (state, { restoredState }) => ({
    ...state,
    ...restoredState,
  })),
  on(SidebarActions.resetState, () => {
    return emptyStateCopy;
  }),
  on(SidebarActions.toggleSidebar, (state, { toggleSidebar }) => ({
    ...state,
    toggleSidebar,
  })),
  on(SidebarActions.resetToggleSidebar, (state) => ({
    ...state,
    toggleSidebar: emptyStateCopy.toggleSidebar,
  })),
  on(SidebarActions.openThread, (state, { id }) => ({
    ...state,
    threadId: id,
  })),
  on(SidebarActions.resetThread, (state) => ({
    ...state,
    threadId: null,
  })),
  on(SidebarActions.loadThreadsSuccess, (state, { threads }) => ({
    ...state,
    threads,
  }))
);
