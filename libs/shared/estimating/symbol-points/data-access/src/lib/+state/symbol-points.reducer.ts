import { SymbolPoint } from '@hcworkspace/shared/estimating/symbol-points/model';
import { Action, createReducer, on } from '@ngrx/store';
import * as SymbolPointsActions from './symbol-points.actions';

export const SYMBOL_POINTS_FEATURE_KEY = 'symbolPoints';

export interface SymbolPointsState {
  allSymbolPoints: SymbolPoint[];
  selectedCompanySymbolPointIds: string[];
  selectedDefaultSymbolPointIds: string[];
}

export const initialState: SymbolPointsState = {
  allSymbolPoints: [],
  selectedCompanySymbolPointIds: [],
  selectedDefaultSymbolPointIds: [],
};
export interface SymbolPointsPartialState {
  readonly [SYMBOL_POINTS_FEATURE_KEY]: SymbolPointsState;
}

const symbolPointsReducer = createReducer(
  initialState,
  on(SymbolPointsActions.loadSymbolPointsSuccess, (state, action) => {
    return {
      ...state,
      allSymbolPoints: action.payload,
    };
  }),

  on(SymbolPointsActions.loadCompanySelectedSymbolPointIdsSuccess, (state, action) => {
    return {
      ...state,
      selectedCompanySymbolPointIds: action.chosenSymbolPointIds,
      selectedDefaultSymbolPointIds: action.chosenDefaultSymbolPointIds,
    };
  }),

  on(SymbolPointsActions.saveCompanySelectedSymbolPointIdsSuccess, (state, action) => {
    return {
      ...state,
      selectedCompanySymbolPointIds: action.chosenSymbolPointIds,
      selectedDefaultSymbolPointIds: action.chosenDefaultSymbolPointIds,
    };
  }),

  on(SymbolPointsActions.createCustomCompanySymbolPointSuccess, (state, action) => {
    return {
      ...state,
      allSymbolPoints: [...state.allSymbolPoints, action.symbolPoint],
    };
  })
);

export function reducer(state: SymbolPointsState | undefined, action: Action) {
  return symbolPointsReducer(state, action);
}
