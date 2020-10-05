import { Action, on, createReducer } from '@ngrx/store';
import * as TermsActions from './terms-of-service.actions';
import { Terms } from '../models/terms.model';

export const TERMS_FEATURE_KEY = 'terms';

export interface TermsPartialState {
  readonly [TERMS_FEATURE_KEY]: TermsState;
}

export interface TermsState {
  termsOfService: Terms;
  termsAccepted: boolean;
}

export const initialState: TermsState = {
  termsOfService: null,
  termsAccepted: false
};

export const termsReducer = createReducer(
  initialState,
  on(TermsActions.loadTermsSuccess, (state, action) => ({
    ...state,
    termsOfService: action.payload
  })),
  on(TermsActions.acceptedTermsSuccess, TermsActions.userHasAcceptedTerms, state => ({
    ...state,
    termsAccepted: true
  }))
);

export function reducer(state: TermsState | undefined, action: Action) {
  return termsReducer(state, action);
}
