import { createReducer, on } from '@ngrx/store';

import * as ContextActions from './context.actions';

export interface ContextState {
  isSanitizedContentShown: boolean;
  showOrderedContent: boolean;
}

export const initialState: ContextState = {
  isSanitizedContentShown: false,
  showOrderedContent: false,
};

export const contextReducer = createReducer<ContextState>(
  initialState,
  on(ContextActions.showSanitizedContent, (state) => ({
    ...state,
    isSanitizedContentShown: true,
  })),
  on(ContextActions.showOrderedContent, (state) => ({
    ...state,
    showOrderedContent: true,
  })),
  on(ContextActions.clearSanitizedView, (state) => ({
    ...state,
    isSanitizedContentShown: false,
  }))
);
