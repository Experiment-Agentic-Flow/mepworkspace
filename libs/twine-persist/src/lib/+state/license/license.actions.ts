import { Action } from '@ngrx/store';

export enum LicenseActionTypes {
  CustomerClaimAdded = "[License] Customer Claim Added",
  ActivateLicense = "[License] Activate License",
  LicenseActivated = "[License] License Activated",
  ActivateLicenseError = '[License] Activate License Error'
}

export class CustomerClaimAdded implements Action {
  readonly type = LicenseActionTypes.CustomerClaimAdded;
}

export class ActivateLicense implements Action {
  readonly type = LicenseActionTypes.ActivateLicense;
}

export class LicenseActivated implements Action {
  readonly type = LicenseActionTypes.LicenseActivated;
}

export class ActivateLicenseError implements Action {
  readonly type = LicenseActionTypes.ActivateLicenseError;
  constructor(public payload: any) { }
}

export type LicenseAction = CustomerClaimAdded | ActivateLicense | LicenseActivated | ActivateLicenseError

export const fromLicenseActions = {
  CustomerClaimAdded,
  ActivateLicense,
  LicenseActivated,
  ActivateLicenseError
};
