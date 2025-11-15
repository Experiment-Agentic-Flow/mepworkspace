import { createReducer, on } from '@ngrx/store';
import * as SidebarActions from './sidebar.actions';

export const SIDEBAR_FEATURE_KEY = 'sidebar';

export interface SidebarState {
  toggleSidebar: boolean;
}

export interface SidebarPartialState {
  readonly [SIDEBAR_FEATURE_KEY]: SidebarState;
}

export const initialState: SidebarState = {
  toggleSidebar: false,
};

const emptyStateCopy: SidebarState = {
  toggleSidebar: false,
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
  }))
);
