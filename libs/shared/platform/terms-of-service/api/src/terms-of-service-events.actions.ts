import { createAction } from '@ngrx/store';

export const userHasAcceptedTerms = createAction('[TermsOfService API] User Has Accepted Terms');
export const userNeedsToAcceptTerms = createAction('[TermsOfService API] User Needs To Accept Terms');
export const acceptedTermsSuccess = createAction('[TermsOfService API] Accepted Terms Success');

export const TermsOfServiceEvents = {
  userHasAcceptedTerms,
  userNeedsToAcceptTerms,
  acceptedTermsSuccess,
};
