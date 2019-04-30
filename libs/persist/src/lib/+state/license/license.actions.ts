import { Action } from '@ngrx/store';
import { License } from './license.reducer';

export enum LicenseActionTypes {
  LoadSingleLicense = '[License] Load Single License',
  LoadSingleLicenseError = '[License] Load Single License Error',
  LoadLicense = '[License] Load License',
  LicenseLoaded = '[License] License Loaded',
  LicenseLoadError = '[License] License Load Error',
  LicenseLoadedError = '[License] License Loaded Error',
  LicenseSelected = '[License] License Selected',
  LicenseSelectedError = '[License] License Selected Error',
  LicenseSingleLoaded = '[License] Single License Loaded',
  LicenseSingleLoadedError = '[License] License Single Loaded Error',
  MaterialsAndItemsSeededTenant = '[License] Materials and Items Seeded Tenant',
  AcquireCustomerClaim = "[License] AcquireCustomerClaim",
  CustomerClaimAcquired = "[License] CustomerClaimAcquired",
  CustomerClaimError = "[License]  CustomerClaimError"
}

export class LoadSingleLicense implements Action {
  readonly type = LicenseActionTypes.LoadSingleLicense;
  constructor(public customerId: string, public sku: string) {}
}

export class LoadSingleLicenseError implements Action {
  readonly type = LicenseActionTypes.LoadSingleLicenseError;
  constructor(public payload: any) {}
}

export class LicenseSingleLoaded implements Action {
  readonly type = LicenseActionTypes.LicenseSingleLoaded;
  constructor(public payload: License) {}
}

export class LicenseSingleLoadedError implements Action {
  readonly type = LicenseActionTypes.LicenseLoadedError;
  constructor(public payload: any) {}
}

export class LoadLicense implements Action {
  readonly type = LicenseActionTypes.LoadLicense;
}

export class LicenseLoadError implements Action {
  readonly type = LicenseActionTypes.LicenseLoadError;
  constructor(public payload: any) {}
}

export class LicenseLoaded implements Action {
  readonly type = LicenseActionTypes.LicenseLoaded;
  constructor(public payload: License[]) {}
}

export class MaterialsAndItemsSeededTenant  implements Action {
  readonly type = LicenseActionTypes.MaterialsAndItemsSeededTenant;  
}

export class LicenseLoadedError implements Action {
  readonly type = LicenseActionTypes.LicenseLoadedError;
  constructor(public payload: any) {}
}

export class LicenseSelected implements Action {
  readonly type = LicenseActionTypes.LicenseSelected;
  constructor(public licenseId: string) {}
}

export class LicenseSelectedError implements Action {
  readonly type = LicenseActionTypes.LicenseSelectedError;
  constructor(public payload: any) {}
}

export class AcquireCustomerClaim implements Action {
  readonly type = LicenseActionTypes.AcquireCustomerClaim;
  constructor(public payload: string) {}
}

// CustomerClaimAcquired
export class CustomerClaimAcquired implements Action {
  readonly type = LicenseActionTypes.CustomerClaimAcquired;
}

// CustomerClaimError
export class CustomerClaimError implements Action {
  readonly type = LicenseActionTypes.CustomerClaimError;
  constructor(public payload: any) {}
}

  
export type LicenseAction = LoadLicense | LicenseLoaded 
| LicenseLoadError | LicenseSelected 
| LicenseSelectedError | LoadSingleLicense | LoadSingleLicenseError 
| LicenseLoadedError | LicenseSingleLoaded | LicenseSingleLoadedError | AcquireCustomerClaim | CustomerClaimAcquired | CustomerClaimError


export const fromLicenseActions = {
  LoadSingleLicense,
  LoadSingleLicenseError,
  LoadLicense,
  LicenseLoaded,
  LicenseLoadError, 
  LicenseSelected,
  LicenseSelectedError,
  LicenseLoadedError,
  LicenseSingleLoaded,
  LicenseSingleLoadedError,
  MaterialsAndItemsSeededTenant,
  AcquireCustomerClaim, 
  CustomerClaimAcquired, 
  CustomerClaimError
};
