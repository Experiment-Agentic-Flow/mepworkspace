import { createAction, union } from '@ngrx/store';
import { AcceptedTerms } from '../models/accepted-terms.model';
import { Terms } from '../models/terms.model';

export const termsError = createAction('[TermsOfService] Terms Error', (payload: { message: string; error: any }) => ({
  payload,
}));

export const getTermsOfService = createAction(
  '[TermsOfService] Get Terms Of Service',
  (sku: string, getByTag: boolean) => ({ sku, getByTag })
);

export const loadTermsSuccess = createAction('[TermsOfService] Load Terms Success', (payload: Terms) => ({ payload }));

export const acceptTermsOfService = createAction(
  '[TermsOfService] Accept Terms Of Service',
  (payload: AcceptedTerms) => ({
    payload,
  })
);

const termsActions = union({
  getTermsOfService,
  loadTermsSuccess,
  termsError,
  acceptTermsOfService,
});

export type TermsActionsUnion = typeof termsActions;
