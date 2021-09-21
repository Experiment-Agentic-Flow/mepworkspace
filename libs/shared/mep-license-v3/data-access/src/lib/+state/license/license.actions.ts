
import { createAction, props } from '@ngrx/store';
import { License } from './license.model';
import { TrimbleLicense } from './trimble-license.model';

export const CheckoutLicense = createAction('[License] Checkout License', props<{ customerId: string }>());

export const CheckoutLicenseSuccess = createAction('[License] Load License Success', props<{ license: TrimbleLicense }>());

export const CheckoutLicenseFailure = createAction('[License] Load License Failure', props<{ error: any }>());
