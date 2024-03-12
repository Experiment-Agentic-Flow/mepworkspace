import { SymbolPoint } from '@hcworkspace/shared/estimating/symbol-points/model';
import { Action, createReducer, on } from '@ngrx/store';
import * as SymbolPointsActions from './symbol-points.actions';

export const SYMBOL_POINTS_FEATURE_KEY = 'symbolPoints';

export interface SymbolPointsState {
  loaded: boolean;
  symbolPoints: SymbolPoint[];
  error: boolean;
  selectedSymbolPointIds: string[];
  loadedSelectedSymbolPointIds: boolean;
  loadedUpdatedSymbolPointIds: boolean;

  companySelectedSymbolPointIds: string[];
  companySelectedDefaultSymbolPointIds: string[];
  loadedCompanySelectedSymbolPointIds: boolean;
  savedCompanySymbolPointIds: boolean;
}

export const initialState: SymbolPointsState = {
  loaded: false,
  symbolPoints: [],
  error: false,
  selectedSymbolPointIds: [],
  loadedSelectedSymbolPointIds: false,
  loadedUpdatedSymbolPointIds: false,

  companySelectedSymbolPointIds: [],
  companySelectedDefaultSymbolPointIds: [],
  loadedCompanySelectedSymbolPointIds: false,
  savedCompanySymbolPointIds: false,
};
export interface SymbolPointsPartialState {
  readonly [SYMBOL_POINTS_FEATURE_KEY]: SymbolPointsState;
}

const symbolPointsReducer = createReducer(
  initialState,
  on(SymbolPointsActions.loadSymbolPointsSuccess, (state, action) => {
    return {
      ...state,
      symbolPoints: action.payload,
      loaded: true,
    };
  }),

  on(SymbolPointsActions.loadSymbolPointsFailure, (state) => {
    return {
      ...state,
      error: true,
    };
  }),

  // selected symbol points
  on(SymbolPointsActions.loadSelectedSymbolPointIds, (state) => {
    return {
      ...state,
    };
  }),

  on(SymbolPointsActions.loadSelectedSymbolPointIdsSuccess, (state, action) => {
    return {
      ...state,
      selectedSymbolPointIds: action.payload,
      loadedSelectedSymbolPointIds: true,
    };
  }),

  on(SymbolPointsActions.loadSelectedSymbolPointIdsFailure, (state) => {
    return {
      ...state,
      loadedSelectedSymbolPointIds: false,
    };
  }),

  on(SymbolPointsActions.loadCompanySelectedSymbolPointIds, (state) => {
    return {
      ...state,
    };
  }),

  on(SymbolPointsActions.loadCompanySelectedSymbolPointIdsSuccess, (state, action) => {
    return {
      ...state,
      companySelectedSymbolPointIds: action.chosenSymbolPointIds,
      companySelectedDefaultSymbolPointIds: action.chosenDefaultSymbolPointIds,
      loadedCompanySelectedSymbolPointIds: true,
    };
  }),

  on(SymbolPointsActions.loadCompanySelectedSymbolPointIdsFailure, (state) => {
    return {
      ...state,
      loadedCompanySelectedSymbolPointIds: false,
    };
  }),

  //updated symbol points
  on(SymbolPointsActions.loadUpdatedSymbolPointIds, (state) => {
    return {
      ...state,
    };
  }),

  on(SymbolPointsActions.loadUpdatedSymbolPointIdsSuccess, (state, action) => {
    return {
      ...state,
      selectedSymbolPointIds: action.payload,
      loadedUpdatedSymbolPointIds: true,
    };
  }),

  on(SymbolPointsActions.loadUpdatedSymbolPointIdsFailure, (state) => {
    return {
      ...state,
      loadedUpdatedSymbolPointIds: false,
    };
  }),

  on(SymbolPointsActions.saveCompanySelectedSymbolPointIds, (state) => {
    return {
      ...state,
    };
  }),

  on(SymbolPointsActions.saveCompanySelectedSymbolPointIdsSuccess, (state, action) => {
    return {
      ...state,
      companySelectedSymbolPointIds: action.chosenSymbolPointIds,
      companySelectedDefaultSymbolPointIds: action.chosenDefaultSymbolPointIds,
      savedCompanySymbolPointIds: true,
    };
  }),

  on(SymbolPointsActions.saveCompanySelectedSymbolPointIdsFailure, (state) => {
    return {
      ...state,
      savedCompanySymbolPointIds: false,
    };
  }),

  on(SymbolPointsActions.createCustomCompanySymbolPointSuccess, (state, action) => {
    return {
      ...state,
      symbolPoints: [...state.symbolPoints, action.symbolPoint],
    };
  })
);

export function reducer(state: SymbolPointsState | undefined, action: Action) {
  return symbolPointsReducer(state, action);
}
