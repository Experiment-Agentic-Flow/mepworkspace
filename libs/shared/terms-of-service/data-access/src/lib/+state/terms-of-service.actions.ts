import { createAction, union } from '@ngrx/store';
import { Terms } from '../models/terms.model';

export const termsError = createAction('[TermsOfService] Terms Error', (payload: { message: string; error: any }) => ({
  payload
}));

export const getTermsOfServiceUrl = createAction('[TermsOfService] Get Terms Url', (sku: string) => ({ sku }));

export const loadTermsSuccess = createAction('[TermsOfService] Load Terms Success', (payload: Terms) => ({ payload }));

const termsActions = union({
  getTermsOfServiceUrl,
  loadTermsSuccess,
  termsError
});

export type TermsActionsUnion = typeof termsActions;
