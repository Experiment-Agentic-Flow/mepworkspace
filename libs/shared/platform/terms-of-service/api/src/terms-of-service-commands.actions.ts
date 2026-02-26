import { createAction } from '@ngrx/store';

export const getAcceptanceTermsStatus = createAction(
  '[TermsOfService API] Get Acceptance Terms Status',
  (sku: string, getByTag: boolean) => ({ sku, getByTag })
);

export const TermsOfServiceCommands = {
  getAcceptanceTermsStatus,
};
