import { Action, createReducer, on } from '@ngrx/store';
import * as ResultsFilterActions from './results-filter.actions';

export interface ResultsFilterState {
  isPanelOpen: boolean;
}

export const initialResultsFilterState: ResultsFilterState = {
  isPanelOpen: false,
};

const reducer = createReducer<ResultsFilterState>(
  initialResultsFilterState,
  on(ResultsFilterActions.toggleResultsFilterPanelOpen, (state, { isOpen }) => {
    return {
      ...state,
      isPanelOpen: isOpen,
    };
  })
);

export function resultsFilterReducer(state: ResultsFilterState | undefined, action: Action) {
  return reducer(state, action);
}
