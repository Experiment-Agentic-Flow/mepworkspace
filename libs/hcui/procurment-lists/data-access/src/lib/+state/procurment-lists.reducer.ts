import { Action, createReducer, on } from '@ngrx/store';
import * as ProcurmentListsAction from './procurment-lists.actions';

export const PROCURMENT_LISTS_FEATURE_KEY = 'procurmentLists';

export interface ProcurmentListsState {
  isPanelOpen: boolean;
}

export const initialProcurmentListsState: ProcurmentListsState = {
  isPanelOpen: false,
};

export const reducer = createReducer(
  initialProcurmentListsState,
  on(ProcurmentListsAction.openPanel, (state) => ({
    ...state,
    isPanelOpen: true,
  })),
  on(ProcurmentListsAction.closePanel, (state) => ({
    ...state,
    isPanelOpen: false,
  }))
);

export function procurmentListsReducer(state: ProcurmentListsState | undefined, action: Action) {
  return reducer(state, action);
}
