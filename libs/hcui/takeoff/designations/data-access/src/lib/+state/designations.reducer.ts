import { createReducer, on, Action } from '@ngrx/store';
import * as DesignationsActions from './designations.actions';

export const DESIGNATIONS_FEATURE_KEY = 'designations';

export interface DesignationsState {
  categoryId: string;
}

export interface DesignationsPartialState {
  readonly [DESIGNATIONS_FEATURE_KEY]: DesignationsState;
}

export const initialDesignationsState: DesignationsState = {
  categoryId: '',
};

const reducer = createReducer(
  initialDesignationsState,
  on(DesignationsActions.designationsActivated, (state, action) => ({
    ...state,
    categoryId: action.categoryId,
  })),
  on(DesignationsActions.designationsDeactivated, (state) => ({
    ...state,
    categoryId: '',
  })),
);

export function designationsReducer(state: DesignationsState | undefined, action: Action) {
  return reducer(state, action);
}
