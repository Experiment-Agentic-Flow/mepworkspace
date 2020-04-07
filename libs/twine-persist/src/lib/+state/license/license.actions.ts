import { Action } from '@ngrx/store';
import { License } from '@hcworkspace/teklalicense';
import { FeatureToggleData } from '@hcworkspace/data-models/estimate-models';

export enum LicenseActionTypes {
  LicenseLoadError = '[License] License Load Error',
  CustomerClaimAdded = "[License] CustomerClaimAdded",
  ValidateLicense = "[License] ValidateLicense",
  ValidationError = "[License] ValidationError",
  LicenseValid = "[License] LicenseValid",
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

export class ValidateLicense implements Action {
  readonly type = LicenseActionTypes.ValidateLicense;
}

export class ValidationError implements Action {
  readonly type = LicenseActionTypes.ValidationError;
}

export class LicenseValid implements Action {
  readonly type = LicenseActionTypes.LicenseValid;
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
  | ValidateLicense | ValidationError | LicenseValid | RequestFeatureFlags | FeatureFlagSuccess | FeatureFlagError

export const fromLicenseActions = {
  LicenseLoadError,
  CustomerClaimAdded,
  ValidateLicense,
  ValidationError,
  LicenseValid,
};
