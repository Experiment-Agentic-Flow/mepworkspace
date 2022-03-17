import { createAction, union } from '@ngrx/store';
import { Terms } from '../models/terms.model';
import { AcceptedTerms } from '../models/accepted-terms.model';

export const termsError = createAction('[TermsOfService] Terms Error', (payload: { message: string; error: any }) => ({
  payload
}));

export const getTermsOfService = createAction('[TermsOfService] Get Terms Of Service', (sku: string, getByTag: boolean) => ({ sku, getByTag }));

export const loadTermsSuccess = createAction('[TermsOfService] Load Terms Success', (payload: Terms) => ({ payload }));

export const acceptTermsOfService = createAction('[TermsOfService] Accept Terms Of Service', (payload: AcceptedTerms) => ({
  payload
}));
export const acceptedTermsSuccess = createAction('[TermsOfService] Accepted Terms Success');
export const getAcceptanceTermsStatus = createAction('[TermsOfService] Get Acceptance Terms Status', (sku: string, getByTag: boolean) => ({ sku, getByTag }));
export const userNeedsToAcceptTerms = createAction('[TermsOfService] User Needs To Accept Terms');
export const userHasAcceptedTerms = createAction('[TermsOfService] User Has Accepted Terms');

const termsActions = union({
  getTermsOfService,
  loadTermsSuccess,
  termsError,
  acceptTermsOfService,
  acceptedTermsSuccess,
  getAcceptanceTermsStatus,
  userNeedsToAcceptTerms,
  userHasAcceptedTerms
});

export type TermsActionsUnion = typeof termsActions;
