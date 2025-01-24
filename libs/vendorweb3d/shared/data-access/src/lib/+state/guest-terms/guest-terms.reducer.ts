import { createReducer, on } from '@ngrx/store';
import * as guestTermsActions from './guest-terms.actions';

export const GUEST_TERMS_FEATURE_KEY = 'guestTerms';

export interface GuestTermsState {
  acceptedGuestTerms: boolean;
}

export interface GuestTermsPartialState {
  readonly [GUEST_TERMS_FEATURE_KEY]: GuestTermsState;
}

export const initialGuestTermsState: GuestTermsState = {
  acceptedGuestTerms: false,
};

export const guestTermsReducer = createReducer(
  initialGuestTermsState,
  on(guestTermsActions.guestTermsEffectsInit, (state) => {
    state = { ...state };
    Object.keys(initialGuestTermsState).forEach((key) => {
      if (state[key] === undefined || state[key] === null) {
        state[key] = initialGuestTermsState[key];
      }
    });
    return state;
  }),
  on(guestTermsActions.setGuestTerms, (state, { value }) => {
    return {
      ...state,
      acceptedGuestTerms: value,
    };
  })
);
