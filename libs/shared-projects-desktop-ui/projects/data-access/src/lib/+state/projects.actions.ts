import { createAction, props, union } from '@ngrx/store';

export const setCustomersDirectConnectLicenseId = createAction(
  '[Projects] Set Customers Direct Connect License Id',
  props<{ connectLicenseId: string }>()
);

