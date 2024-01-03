import { createAction, props } from '@ngrx/store';

import { Region } from '@hcworkspace/shared/application-settings/model';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { Customer, LicenseType, TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';

export const loadLicense = createAction(
  '[License] Load License',
  props<{ customerId: string; licenseType: LicenseType }>()
);
export const licenseSelected = createAction('[License] License Selected', props<{ licenseId: string }>());
export const loadLicenseSuccess = createAction('[License] Load License Success', props<{ license: TrimbleLicense }>());
export const loadLicenseFailure = createAction('[License] Load License Failure', props<{ error: any }>());
export const newCustomerSelection = createAction('[License] New Customer Selection', props<{ customer: Customer }>());
export const sameCustomerSelection = createAction('[License] Same Customer Selection');
export const clearLicenseState = createAction('[License] Clear License State');
export const loadInitialFeatureFlags = createAction('[License] Load Initial Feature Flags');
export const loadInitialFeatureFlagsSuccess = createAction(
  '[License] Load Initial Feature Flags Success',
  props<{ flags: FeatureToggleData }>()
);
export const loadFeatureFlagsByGroup = createAction(
  '[License] Load Feature Flags By Group',
  props<{ region: Region }>()
);
export const loadFeatureFlagsByGroups = createAction(
  '[License] Load Feature Flags By Groups',
  props<{ groups: string[] }>()
);
export const loadFeatureFlagsByGroupSuccess = createAction(
  '[License] Load Feature Flags By Group Success',
  props<{ flags: FeatureToggleData }>()
);
export const loadFeatureFlagsFailure = createAction('[License] Load Feature Flags Failure', props<{ error: any }>());
export const renewLicense = createAction('[License] Renew License', props<{ licenseId: string }>());
export const renewLicenseSuccess = createAction(
  '[License] Renew License Success',
  props<{ license: TrimbleLicense }>()
);
export const renewLicenseFailure = createAction('[License] Renew License Failure', props<{ error: any }>());
export const renewLicenseFailureCausedByInactivity = createAction(
  '[License] Renew License Failure Caused By Inactivity'
);

export const deleteLicense = createAction('[License] Delete License', props<{ licenseId: string }>());
export const deleteLicenseSuccess = createAction('[License] Delete License Success');
export const deleteLicenseFailure = createAction('[License] Delete License Failure', props<{ error: any }>());
export const checkFlagAvailability = createAction('[License] Check Flag Availability');
export const checkFlagAvailabilitySuccess = createAction(
  '[License] Check Flag Availability Success',
  props<{ isAvailable: boolean }>()
);
export const initializeCustomerIdSuccess = createAction('[License] Initialize Customer Id Success');
export const initializeCustomerIdFailure = createAction('[License] Initialize Customer Id Failure', props<{ error: any }>());
