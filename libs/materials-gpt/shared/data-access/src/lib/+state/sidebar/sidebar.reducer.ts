import { createReducer, on } from '@ngrx/store';
import * as SidebarActions from './sidebar.actions';

export const SIDEBAR_FEATURE_KEY = 'sidebar';

export interface SidebarState {}

export interface SidebarPartialState {
  readonly [SIDEBAR_FEATURE_KEY]: SidebarState;
}

export const initialState: SidebarState = {};

const emptyStateCopy: SidebarState = {};

export const sidebarReducer = createReducer(
  initialState,
  on(SidebarActions.updateSidebarState, (state, { restoredState }) => ({
    ...state,
    ...restoredState,
  })),
  on(SidebarActions.resetState, () => {
    return emptyStateCopy;
  })
);
