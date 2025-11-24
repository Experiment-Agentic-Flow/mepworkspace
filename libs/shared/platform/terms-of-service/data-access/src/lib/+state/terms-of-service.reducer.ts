import * as TermsOfServiceEvents from '@hcworkspace/shared/platform/terms-of-service/api';
import { Action, createReducer, on } from '@ngrx/store';
import { Terms } from '../models/terms.model';
import * as TermsActions from './terms-of-service.actions';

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
  termsAccepted: false,
};

export const termsReducer = createReducer(
  initialState,
  on(TermsActions.loadTermsSuccess, (state, action) => ({
    ...state,
    termsOfService: action.payload,
  })),
  on(TermsOfServiceEvents.acceptedTermsSuccess, TermsOfServiceEvents.userHasAcceptedTerms, (state) => ({
    ...state,
    termsAccepted: true,
  }))
);

export function reducer(state: TermsState | undefined, action: Action) {
  return termsReducer(state, action);
}
