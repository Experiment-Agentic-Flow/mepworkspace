import { Action, on, createReducer } from '@ngrx/store';
import * as TermsActions from './terms-of-service.actions';
import { Terms } from '../models/terms.model';

export const TERMS_FEATURE_KEY = 'terms';

export interface TermsPartialState {
  readonly [TERMS_FEATURE_KEY]: TermsState;
}

export interface TermsState {
  termsOfService: Terms;
}

export const initialState: TermsState = {
  termsOfService: null
};

export const termsReducer = createReducer(
  initialState,
  on(TermsActions.loadTermsSuccess, (state, action) => ({
    ...state,
    termsOfService: action.payload
  }))
);

//NgRx 8 syntax for creating reducers: https://ngrx.io/guide/store/reducers#creating-the-reducer-function
export function reducer(state: TermsState | undefined, action: Action) {
  return termsReducer(state, action);
}
