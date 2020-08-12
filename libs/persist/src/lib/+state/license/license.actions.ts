import { Action } from '@ngrx/store';
import { License, TrimbleLicense } from '@hcworkspace/meplicense';
import { FeatureToggleData, Customer, Region } from '@hcworkspace/data-models/estimate-models';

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
  CheckoutLicense = "[License] Checkout License",
  LicenseCheckedOut = "[License] License Checked Out",
  LicenseCheckoutError = "[License] License Checkout Error",
  CustomerClaimAdded = "[License] Customer Claim Added",
  ValidateLicense = "[License] ValidateLicense",
  ValidationError = "[License] ValidationError",
  LicenseValid = "[License] LicenseValid",
  RequestTrial = "[License] Request Trial",
  TrialRequestSuccess = "[License] Trial Request Success",
  TrialRequestError = "[License] Trial Request Error",
  RequestInitialFeatureFlags = "[License] Request Initial Feature Flags",
  FeatureFlagSuccess = "[License] Feature Flag Success",
  InitialFeatureFlagSuccess = "[License] Initial Feature Flags Success",
  FeatureFlagError = "[License] Feature Flag Error",
  SameCustomerSelection = "[License] Same Customer Selection",
  NewCustomerSelection = "[License] New Customer Selection",
  LoadFeatureFlagsByGroup = "[License] Load Feature Flags By Group"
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

export class CheckoutLicense implements Action {
  readonly type = LicenseActionTypes.CheckoutLicense;
  constructor(public payload: string) {}
}

export class LicenseCheckedOut implements Action {
  readonly type = LicenseActionTypes.LicenseCheckedOut;
  constructor(public payload: any) {}
}

export class LicenseCheckoutError implements Action {
  readonly type = LicenseActionTypes.LicenseCheckoutError;
  constructor(public payload: TrimbleLicense) {}
}

export class CustomerClaimAdded implements Action {
  readonly type = LicenseActionTypes.CustomerClaimAdded;
  constructor(public payload: string) {}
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

export class RequestTrial implements Action {
  readonly type = LicenseActionTypes.RequestTrial;
}

export class TrialRequestSuccess implements Action {
  readonly type = LicenseActionTypes.TrialRequestSuccess;
}

export class TrialRequestError implements Action {
  readonly type = LicenseActionTypes.TrialRequestError;
  constructor(public payload: any) {}
}

export class RequestInitialFeatureFlags implements Action {
  readonly type = LicenseActionTypes.RequestInitialFeatureFlags;
}

export class FeatureFlagSuccess implements Action {
  readonly type = LicenseActionTypes.FeatureFlagSuccess;
  constructor(public payload: FeatureToggleData) {}
}

export class InitialFeatureFlagSuccess implements Action {
  readonly type = LicenseActionTypes.InitialFeatureFlagSuccess;
  constructor(public payload: FeatureToggleData) {}
}

export class FeatureFlagError implements Action {
  readonly type = LicenseActionTypes.FeatureFlagError;
}

export class SameCustomerSelection implements Action {
  readonly type = LicenseActionTypes.SameCustomerSelection;
}

export class NewCustomerSelection implements Action {
  readonly type = LicenseActionTypes.NewCustomerSelection;
  constructor(public payload: Customer) {}
}

export class LoadFeatureFlagsByGroup implements Action {
  readonly type = LicenseActionTypes.LoadFeatureFlagsByGroup;
  constructor(public payload: Region) {}
}

export type LicenseAction = LoadLicense | LicenseLoaded
| LicenseLoadError | LicenseSelected
| LicenseSelectedError | LoadSingleLicense | LoadSingleLicenseError
| LicenseLoadedError | LicenseSingleLoaded | LicenseSingleLoadedError
| CheckoutLicense | LicenseCheckedOut | LicenseCheckoutError | CustomerClaimAdded
| ValidateLicense | ValidationError | LicenseValid | RequestTrial
| TrialRequestSuccess | TrialRequestError | RequestInitialFeatureFlags
| FeatureFlagSuccess | InitialFeatureFlagSuccess | FeatureFlagError
| SameCustomerSelection | NewCustomerSelection | LoadFeatureFlagsByGroup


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
  CheckoutLicense,
  LicenseCheckedOut,
  LicenseCheckoutError,
  CustomerClaimAdded,
  ValidateLicense,
  ValidationError,
  LicenseValid,
  RequestTrial,
  TrialRequestSuccess,
  TrialRequestError,
  RequestInitialFeatureFlags,
  InitialFeatureFlagSuccess,
  FeatureFlagError,
  SameCustomerSelection,
  NewCustomerSelection,
  LoadFeatureFlagsByGroup,
  FeatureFlagSuccess
};
