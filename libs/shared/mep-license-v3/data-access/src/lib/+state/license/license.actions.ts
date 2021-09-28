
import { createAction, props } from '@ngrx/store';
import { TrimbleLicense } from '@hcworkspace/shared/mep-license-v3/model';

export const CheckoutLicense = createAction('[License] Checkout License', props<{ customerId: string }>());

export const CheckoutLicenseSuccess = createAction('[License] Load License Success', props<{ license: TrimbleLicense }>());

export const CheckoutLicenseFailure = createAction('[License] Load License Failure', props<{ error: any }>());
