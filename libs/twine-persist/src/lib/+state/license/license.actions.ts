import { Action } from '@ngrx/store';
import { License } from '@hcworkspace/teklalicense';
import { FeatureToggleData } from '@hcworkspace/data-models/estimate-models';

export enum LicenseActionTypes {
  LicenseLoadError = '[License] License Load Error',
  CustomerClaimAdded = "[License] CustomerClaimAdded",
  ActivateLicense = "[License] ActivateLicense",
  ActivationError = "[License] ActivationError",
  LicenseActive = "[License] LicenseActive",
  RequestFeatureFlags = "[License] RequestFeatureFlags",
  FeatureFlagSuccess = "[License] FeatureFlagSuccess",
  FeatureFlagError = "[License] FeatureFlagError"
}

export class LicenseLoadError implements Action {
  readonly type = LicenseActionTypes.LicenseLoadError;
  constructor(public payload: any) { }
}

export class CustomerClaimAdded implements Action {
  readonly type = LicenseActionTypes.CustomerClaimAdded;
}

export class ActivateLicense implements Action {
  readonly type = LicenseActionTypes.ActivateLicense;
}

export class ActivationError implements Action {
  readonly type = LicenseActionTypes.ActivationError;
}

export class LicenseActive implements Action {
  readonly type = LicenseActionTypes.LicenseActive;
}

export class RequestFeatureFlags implements Action {
  readonly type = LicenseActionTypes.RequestFeatureFlags;
}

export class FeatureFlagSuccess implements Action {
  readonly type = LicenseActionTypes.FeatureFlagSuccess;
  constructor(public payload: FeatureToggleData) { }
}
export class FeatureFlagError implements Action {
  readonly type = LicenseActionTypes.FeatureFlagError;
}

export type LicenseAction = LicenseLoadError | CustomerClaimAdded
  | ActivateLicense | ActivationError | LicenseActive | RequestFeatureFlags | FeatureFlagSuccess | FeatureFlagError

export const fromLicenseActions = {
  LicenseLoadError,
  CustomerClaimAdded,
  ActivateLicense,
  ActivationError,
  LicenseActive
};
