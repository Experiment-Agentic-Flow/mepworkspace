import { Action } from '@ngrx/store';

export enum LicenseActionTypes {
  LicenseLoadError = '[License] License Load Error',
  CustomerClaimAdded = "[License] CustomerClaimAdded",
  ActivateLicense = "[License] ActivateLicense",
  ActivationError = "[License] ActivationError",
  LicenseActive = "[License] LicenseActive"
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

export type LicenseAction = LicenseLoadError | CustomerClaimAdded | ActivateLicense | ActivationError | LicenseActive

export const fromLicenseActions = {
  LicenseLoadError,
  CustomerClaimAdded,
  ActivateLicense,
  ActivationError,
  LicenseActive
};
