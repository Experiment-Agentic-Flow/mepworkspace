import { createReducer, Action, on } from '@ngrx/store';
import * as AutomaticFittingsActions from './automatic-fittings.actions';

export const AUTOMATIC_FITTINGS_FEATURE_KEY = 'automaticFittings';

export interface AutomaticFittingsState {
  isFittingGenerationEnabled: boolean | undefined;
  nodeSolverResults: any[];
}

export interface AutomaticFittingsPartialState {
  readonly [AUTOMATIC_FITTINGS_FEATURE_KEY]: AutomaticFittingsState;
}

export const initialState: AutomaticFittingsState = {
  isFittingGenerationEnabled: undefined,
  nodeSolverResults: [],
};

const automaticFittingsReducer = createReducer(
  initialState,
  on(AutomaticFittingsActions.setNodeSolverResults, (state, action) => ({
    ...state,
    nodeSolverResults: [...state.nodeSolverResults, action.nodeSolverResults],
  })),
  on(AutomaticFittingsActions.clearNodes, (state) => ({
    ...state,
    nodeSolverResults: [],
  })),
  on(AutomaticFittingsActions.generateFittingsToggled, (state, action) => ({
    ...state,
    isFittingGenerationEnabled: action.toggleValue,
  }))
);

export function reducer(state: AutomaticFittingsState | undefined, action: Action) {
  return automaticFittingsReducer(state, action);
}
