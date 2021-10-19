import { createAction, props } from '@ngrx/store';
import { Customer, TrimbleLicense } from '@hcworkspace/shared/mep-license-v3/model';
import { FeatureToggleData } from '@hcworkspace/data-models/estimate-models';

export const CheckoutLicense = createAction('[License] Checkout License', props<{ customerId: string }>());
export const LicenseSelected = createAction('[License] License Selected', props<{ licenseId: string }>());
export const CheckoutLicenseSuccess = createAction(
  '[License] Load License Success',
  props<{ license: TrimbleLicense }>()
);
export const CheckoutLicenseFailure = createAction('[License] Load License Failure', props<{ error: any }>());
export const NewCustomerSelection = createAction('[License] New Customer Selection', props<{ customer: Customer }>());
export const SameCustomerSelection = createAction('[License] Same Customer Selection');
export const ClearLicenseState = createAction('[License] Clear License State');

export const CustomerClaimAdded = createAction('[License] Customer Claim Added', props<{ payload: boolean }>());
export const RequestInitialFeatureFlags = createAction('[License] Request Initial FeatureFlags');
export const InitialFeatureFlagSuccess = createAction(
  '[License] Initial FeatureFlagSuccess)',
  props<{ payload: FeatureToggleData }>()
);
export const FeatureFlagError = createAction('[License] Feature Flag Error');
