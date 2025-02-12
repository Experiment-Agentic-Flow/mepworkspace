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

const emptyStateCopy: GuestTermsState = {
  acceptedGuestTerms: false,
};

export const guestTermsReducer = createReducer(
  initialGuestTermsState,
  on(guestTermsActions.updateGuestTermsState, (state, { restoredState }) => ({
    ...state,
    ...restoredState,
  })),
  on(guestTermsActions.setGuestTerms, (state, { value }) => {
    return {
      ...state,
      acceptedGuestTerms: value,
    };
  }),
  on(guestTermsActions.resetState, () => {
    return emptyStateCopy;
  })
);
