import { Customer, TrimbleLicense } from '@hcworkspace/shared/mep-license-v3/model';
import { createAction, props } from '@ngrx/store';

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
