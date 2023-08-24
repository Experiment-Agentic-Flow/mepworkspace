import { Action, ActionReducer, INIT, createReducer, on } from '@ngrx/store';
import * as FavoriteListsActions from './favorite-lists.actions';

export const FAVORITE_LISTS_FEATURE_KEY = 'favoriteLists';

export interface FavoriteListsState {
  activeIndustry: string;
}

export interface FavoriteListsPartialState {
  readonly [FAVORITE_LISTS_FEATURE_KEY]: FavoriteListsState;
}

export const initialState: FavoriteListsState = {
  activeIndustry: null,
};

const favoriteListsReducer = createReducer(
  initialState,
  on(FavoriteListsActions.industrySelected, (state, action) => ({
    ...state,
    activeIndustry: action.industry,
  }))
);

export function reducer(state: FavoriteListsState | undefined, action: Action) {
  return favoriteListsReducer(state, action);
}

const clearStateActionTypes = [
  FavoriteListsActions.clearState.type,
] as string[];
export const clearFeatureState = <T>(reducer: ActionReducer<T, Action>) => {
  return (state: T, action: Action) => {
    if (clearStateActionTypes.includes(action?.type)) {
      return reducer(undefined, { type: INIT });
    }
    return reducer(state, action);
  };
};
