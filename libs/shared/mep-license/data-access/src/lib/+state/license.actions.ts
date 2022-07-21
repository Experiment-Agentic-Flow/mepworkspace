import { Action } from '@ngrx/store';
import { Region } from '@hcworkspace/data-models/estimate-models';
import { FeatureToggleData } from "@hcworkspace/shared/feature-flags/model";
import { License } from '@hcworkspace/shared/mep-license/model';
import { Customer } from '@hcworkspace/shared/mep-license/model';

export enum LicenseActionTypes {
  LicenseLoaded = '[License] License Loaded',
  LicenseLoadError = '[License] License Load Error',
  LicenseSelected = '[License] License Selected',
  MaterialsAndItemsSeededTenant = '[License] Materials and Items Seeded Tenant',
  CheckoutLicense = '[License] Checkout License',
  LicenseCheckedOut = '[License] License Checked Out',
  CustomerClaimAdded = '[License] Customer Claim Added',
  ValidateLicense = '[License] ValidateLicense',
  ValidationError = '[License] ValidationError',
  LicenseValid = '[License] LicenseValid',
  RequestTrial = '[License] Request Trial',
  TrialRequestSuccess = '[License] Trial Request Success',
  TrialRequestError = '[License] Trial Request Error',
  RequestInitialFeatureFlags = '[License] Request Initial Feature Flags',
  FeatureFlagsByGroupSuccess = '[License] Feature Flag By Group Success',
  InitialFeatureFlagSuccess = '[License] Initial Feature Flags Success',
  FeatureFlagError = '[License] Feature Flag Error',
  SameCustomerSelection = '[License] Same Customer Selection',
  NewCustomerSelection = '[License] New Customer Selection',
  LoadFeatureFlagsByGroup = '[License] Load Feature Flags By Group',
  ClearLicenseState = '[License] Clear License State',
}

export class LicenseLoadError implements Action {
  readonly type = LicenseActionTypes.LicenseLoadError;
  constructor(public payload: any) {}
}

export class LicenseLoaded implements Action {
  readonly type = LicenseActionTypes.LicenseLoaded;
  constructor(public payload: License[]) {}
}

export class MaterialsAndItemsSeededTenant implements Action {
  readonly type = LicenseActionTypes.MaterialsAndItemsSeededTenant;
}

export class LicenseSelected implements Action {
  readonly type = LicenseActionTypes.LicenseSelected;
  constructor(public licenseId: string) {}
}

export class CheckoutLicense implements Action {
  readonly type = LicenseActionTypes.CheckoutLicense;
  constructor(public payload: string) {}
}

export class LicenseCheckedOut implements Action {
  readonly type = LicenseActionTypes.LicenseCheckedOut;
  constructor(public payload: any) {}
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

export class FeatureFlagsByGroupSuccess implements Action {
  readonly type = LicenseActionTypes.FeatureFlagsByGroupSuccess;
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

export class ClearLicenseState implements Action {
  readonly type = LicenseActionTypes.ClearLicenseState;
}

export type LicenseAction =
  | LicenseLoaded
  | LicenseLoadError
  | LicenseSelected
  | CheckoutLicense
  | LicenseCheckedOut
  | CustomerClaimAdded
  | ValidateLicense
  | ValidationError
  | LicenseValid
  | RequestTrial
  | TrialRequestSuccess
  | TrialRequestError
  | RequestInitialFeatureFlags
  | FeatureFlagsByGroupSuccess
  | InitialFeatureFlagSuccess
  | FeatureFlagError
  | SameCustomerSelection
  | NewCustomerSelection
  | LoadFeatureFlagsByGroup
  | ClearLicenseState;

export const fromLicenseActions = {
  LicenseLoaded,
  LicenseLoadError,
  LicenseSelected,
  MaterialsAndItemsSeededTenant,
  CheckoutLicense,
  LicenseCheckedOut,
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
  FeatureFlagsByGroupSuccess,
  ClearLicenseState,
};
