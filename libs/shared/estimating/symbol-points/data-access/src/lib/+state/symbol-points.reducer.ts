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

  on(SymbolPointsActions.loadCompanySettingsSuccess, (state, action) => {
    return {
      ...state,
      selectedCompanySymbolPointIds: action.chosenSymbolPointIds,
      selectedDefaultSymbolPointIds: action.chosenDefaultSymbolPointIds,
    };
  }),

  on(SymbolPointsActions.toggleCompanySelectedSymbolPoint, (state, action) => {
    const symbolPoint = state.allSymbolPoints.find((sp) => sp.id === action.symbolPointId);
    if (!symbolPoint) {
      return state;
    }

    const isDefault = symbolPoint.isDefault;

    const selectedIds = isDefault ? state.selectedDefaultSymbolPointIds : state.selectedCompanySymbolPointIds;
    const newSelectedIds = action.selected
      ? [...selectedIds, action.symbolPointId]
      : selectedIds.filter((id) => action.symbolPointId !== id);

    return isDefault
      ? {
          ...state,
          selectedDefaultSymbolPointIds: newSelectedIds,
        }
      : {
          ...state,
          selectedCompanySymbolPointIds: newSelectedIds,
        };
  }),

  on(SymbolPointsActions.createCustomCompanySymbolPointSuccess, (state, action) => {
    return {
      ...state,
      allSymbolPoints: [...state.allSymbolPoints, action.symbolPoint],
      selectedCompanySymbolPointIds: [...state.selectedCompanySymbolPointIds, action.symbolPoint.id],
    };
  }),
  on(SymbolPointsActions.deleteCompanySymbolPointsSuccess, (state, action) => {
    return {
      ...state,
      allSymbolPoints: state.allSymbolPoints.filter((sp) => !action.symbolPointIds.includes(sp.id)),
      selectedCompanySymbolPointIds: state.selectedCompanySymbolPointIds.filter(
        (id) => !action.symbolPointIds.includes(id)
      ),
    };
  }),
  on(SymbolPointsActions.updateCustomCompanySymbolPointSuccess, (state, action) => {
    const updatedSymbolPoint = state.allSymbolPoints.find(
      (symbolPoint) => symbolPoint.id === action.symbolPointUpdateRequest.id
    );

    if (!updatedSymbolPoint) {
      return state;
    }

    const updatedSymbolPoints = state.allSymbolPoints.map((symbolPoint) =>
      symbolPoint.id === updatedSymbolPoint.id
        ? { ...symbolPoint, name: action.symbolPointUpdateRequest.name }
        : symbolPoint
    );

    return {
      ...state,
      allSymbolPoints: updatedSymbolPoints,
    };
  })
);

export function reducer(state: SymbolPointsState | undefined, action: Action) {
  return symbolPointsReducer(state, action);
}
