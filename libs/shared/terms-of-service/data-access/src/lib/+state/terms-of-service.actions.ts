import { createAction, union } from '@ngrx/store';
import { Terms } from '../models/terms.model';
import { AcceptedTerms } from '../models/accepted-terms.model';

export const termsError = createAction('[TermsOfService] Terms Error', (payload: { message: string; error: any }) => ({
  payload
}));

export const getTermsOfServiceUrl = createAction('[TermsOfService] Get Terms Url', (sku: string) => ({ sku }));

export const loadTermsSuccess = createAction('[TermsOfService] Load Terms Success', (payload: Terms) => ({ payload }));

export const acceptTermsOfService = createAction('[TermsOfService] Accept Terms Of Service', (payload: AcceptedTerms) => ({
  payload
}));
export const acceptedTermsSuccess = createAction('[TermsOfService] Accepted Terms Success');

const termsActions = union({
  getTermsOfServiceUrl,
  loadTermsSuccess,
  termsError,
  acceptTermsOfService,
  acceptedTermsSuccess
});

export type TermsActionsUnion = typeof termsActions;
