import { createAction, props } from '@ngrx/store';
import { Customer, LicenseType } from '@hcworkspace/shared/mep-license-v3/model';

export const LoadCustomer = createAction(
  '[Customer] Load Customer',
  props<{ coreFeature: string, licenseType: LicenseType }>()
);

export const LoadCustomerSuccess = createAction(
  '[Customer] Load Customer Success',
  props<{ customers: Customer[] }>()
);

export const LoadCustomerFailure = createAction(
  '[Customer] Load Customer Failure',
  props<{ error: any }>()
);

export const CustomerSelected = createAction(
  '[Customer] Customer Selected',
  props<{ customer: Customer }>()
);

