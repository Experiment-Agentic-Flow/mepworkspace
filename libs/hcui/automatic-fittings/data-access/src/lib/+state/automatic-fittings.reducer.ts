import { createReducer, Action, on } from '@ngrx/store';
import * as AutomaticFittingsActions from './automatic-fittings.actions';

export const AUTOMATIC_FITTINGS_FEATURE_KEY = 'automaticFittings';

export interface AutomaticFittingsState {
  nodeSolverResults: any[];
}

export interface AutomaticFittingsPartialState {
  readonly [AUTOMATIC_FITTINGS_FEATURE_KEY]: AutomaticFittingsState;
}

export const initialState: AutomaticFittingsState = {
  nodeSolverResults: [],
}

const automaticFittingsReducer = createReducer(
  initialState,
  on(AutomaticFittingsActions.setNodeSolverResults, (state, action) => ({ 
    ...state, 
    nodeSolverResults: [...state.nodeSolverResults, action.nodeSolverResults]
  })),
  on(AutomaticFittingsActions.clearNodes, (state) => ({ 
    ...state, 
    nodeSolverResults: []
  }))
);

export function reducer(state: AutomaticFittingsState | undefined, action: Action) {
  return automaticFittingsReducer(state, action);
}
