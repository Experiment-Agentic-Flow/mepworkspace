import { createReducer, Action, on } from '@ngrx/store';
import * as AutomaticFittingsAction from './automatic-fittings.actions';
import * as AutomaticFittingToggleAction from './automatic-fittings-toggle/automatic-fittings-toggle.actions';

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
  on(AutomaticFittingsAction.setNodeSolverResults, (state, action) => ({
    ...state,
    nodeSolverResults: [...state.nodeSolverResults, action.nodeSolverResults],
  })),
  on(AutomaticFittingsAction.clearNodes, (state) => ({
    ...state,
    nodeSolverResults: [],
  })),
  on(AutomaticFittingToggleAction.generateFittingsToggleInit, (state) => ({
    ...state,
    isFittingGenerationEnabled: state.isFittingGenerationEnabled === undefined ? true : state.isFittingGenerationEnabled
  })),
  on(AutomaticFittingToggleAction.generateFittingsToggled, (state) => ({
    ...state,
    isFittingGenerationEnabled: !state.isFittingGenerationEnabled,
  }))
);

export function reducer(state: AutomaticFittingsState | undefined, action: Action) {
  return automaticFittingsReducer(state, action);
}