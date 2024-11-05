import { createFeatureSelector, createSelector } from '@ngrx/store';
import { GUEST_TERMS_FEATURE_KEY, GuestTermsState } from './guest-terms.reducer';

export const selectGuestTermsState = createFeatureSelector<GuestTermsState>(GUEST_TERMS_FEATURE_KEY);

export const selectAcceptedGuestTermsData = createSelector(selectGuestTermsState, (state) => state.acceptedGuestTerms);

export const guestTermsQuery = {
  selectAcceptedGuestTermsData,
};
