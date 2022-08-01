import { createReducer, Action, on } from '@ngrx/store';
import * as AutomaticFittingsActions from './automatic-fittings.actions';

export const AUTOMATIC_FITTINGS_FEATURE_KEY = 'automaticFittings';

export interface AutomaticFittingsState {
  nodeResponse: any;
}

export interface AutomaticFittingsPartialState {
  readonly [AUTOMATIC_FITTINGS_FEATURE_KEY]: AutomaticFittingsState;
}

export const initialState: AutomaticFittingsState = {
  nodeResponse: [],
}

const automaticFittingsReducer = createReducer(
  initialState,
  on(AutomaticFittingsActions.setNodeResponse, (state, action) => ({ 
    ...state, 
    nodeResponse: [...state.nodeResponse, action.nodeResponse]
  })),
  on(AutomaticFittingsActions.clearNodes, (state) => ({ 
    ...state, 
    nodeResponse: []
  }))
);

export function reducer(state: AutomaticFittingsState | undefined, action: Action) {
  return automaticFittingsReducer(state, action);
}
