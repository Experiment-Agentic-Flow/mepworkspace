import { createFeatureSelector, createSelector } from '@ngrx/store';
import { TermsState, TERMS_FEATURE_KEY } from './terms-of-service.reducer';

// Lookup the 'terms' feature state managed by NgRx
const getTermsState = createFeatureSelector<TermsState>(TERMS_FEATURE_KEY);

const getTermsDownloadUrl = createSelector(
  getTermsState,
  (state: TermsState) => (state.termsOfService != null ? state.termsOfService.downloadUrl : '')
);

const isTermsLoaded = createSelector(
  getTermsState,
  (state: TermsState) =>
    state.termsOfService != null && state.termsOfService.downloadUrl != null && state.termsOfService.downloadUrl !== ''
      ? true
      : false
);

const getTermsOfService = createSelector(
  getTermsState,
  (state: TermsState) => state.termsOfService
);

const getTermsAcceptedStatus = createSelector(
  getTermsState,
  (state: TermsState) => state.termsAccepted
);

export const termsQuery = {
  getTermsDownloadUrl,
  isTermsLoaded,
  getTermsOfService,
  getTermsAcceptedStatus
};
