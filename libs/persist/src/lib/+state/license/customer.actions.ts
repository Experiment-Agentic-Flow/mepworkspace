import { Action } from '@ngrx/store';
import { Customer } from './customer.reducer';
import { CompanySettings } from '../../license/models/company-settings.model';

export enum CustomerActionTypes {
  LoadCustomer = '[Customer] Load Customer',
  CustomerLoaded = '[Customer] Customer Loaded',
  CustomerLoadError = '[Customer] Customer Load Error',
  CustomerSelected = '[Customer] Customer Selected',
  CustomerSelectedError = '[Customer] Customer Select Error',
  CreateUserCustomer = '[Customer] Create User Customer ',
  CreateUserCustomerError = '[Customer] Create User Customer Error',
  UserCustomerCreated = '[Customer] User Customer Created',
  UserCustomerCreatedError = '[Customer] User Customer Created Error',
  SaveCustomer = '[Customer] Save Customer',
  SaveCustomerError = '[Customer] Save Customer Error',
  CustomerSaved = '[Customer] Customer Saved',
  CustomerSavedError = '[Customer] Customer Saved Error',
  SelectCurrentCustomer = "[Customer] Select Current Customer",
  RemoveCustomerClaim = "[Customer] Remove Customer Claim",
  PromptForTrial = "[Customer] PromptForTrial",
  CompanySettingsLoaded = '[Customer] Company Settings Loaded',
  CompanySettingsLoadedSuccess = '[Customer] Company Settings Success',
  LoadCompanySettings = '[Customer] Load Company Settings',
  AddCompanySettings = '[Customer] Add Company Settings',
  BuildRegionalSettings = '[Customer] Build Regional Settings'  
}

export class PromptForTrial implements Action {
  readonly type = CustomerActionTypes.PromptForTrial;
}

export class LoadCustomer implements Action {
  readonly type = CustomerActionTypes.LoadCustomer;
}

export class CustomerLoadError implements Action {
  readonly type = CustomerActionTypes.CustomerLoadError;
  constructor(public payload: any) {}
}

export class CustomerSelected implements Action {
  readonly type = CustomerActionTypes.CustomerSelected;
  constructor(public payload: Customer) {}
}

export class SelectCurrentCustomer implements Action {
  readonly type = CustomerActionTypes.SelectCurrentCustomer;
  constructor(public payload: Customer) {}
}


export class CustomerSelectedError implements Action {
  readonly type = CustomerActionTypes.CustomerSelectedError;
  constructor(public payload: any) {}
}
export class CustomerLoaded implements Action {
  readonly type = CustomerActionTypes.CustomerLoaded;
  constructor(public payload: Customer[]) {}
}

export class SaveCustomer implements Action {
  readonly type = CustomerActionTypes.SaveCustomer;
  constructor(public payload: Customer, public customerId: string) {}
}

export class CompanySettingsLoaded implements Action {
  readonly type = CustomerActionTypes.CompanySettingsLoaded;
  constructor(public payload: CompanySettings) {}
}


export class CompanySettingsLoadedSuccess implements Action {
  readonly type = CustomerActionTypes.CompanySettingsLoadedSuccess;
  constructor(public payload: CompanySettings) {}
}
       
export class AddCompanySettings implements Action {
  readonly type = CustomerActionTypes.AddCompanySettings;
  constructor(public payload: CompanySettings) {}
}

export class LoadCompanySettings implements Action {
  readonly type = CustomerActionTypes.LoadCompanySettings;
  constructor(public payload: string) {}
}

export class BuildRegionalSettings implements Action {
  readonly type = CustomerActionTypes.BuildRegionalSettings;
  constructor(public payload: CompanySettings) {}
}

export class SaveCustomerError implements Action {
  readonly type = CustomerActionTypes.SaveCustomerError;
  constructor(public payload: any) {}
}

export class CustomerSaved implements Action {
  readonly type = CustomerActionTypes.CustomerSaved;
}

export class CustomerSavedError implements Action {
  readonly type = CustomerActionTypes.CustomerSavedError;
  constructor(public payload: any) {}
}

export class RemoveCustomerClaim implements Action {
  readonly type = CustomerActionTypes.RemoveCustomerClaim;
}

export type CustomerAction = LoadCustomer | CustomerLoaded | CustomerLoadError 
| CustomerSelected | CustomerSelectedError | 
  PromptForTrial | LoadCompanySettings |  AddCompanySettings | BuildRegionalSettings | 
  SaveCustomer | CompanySettingsLoaded | CompanySettingsLoadedSuccess | SaveCustomerError | CustomerSaved | CustomerSavedError | SelectCurrentCustomer | RemoveCustomerClaim;

export const fromCustomerActions = {
  LoadCustomer,
  CustomerLoaded,
  CustomerLoadError,
  CustomerSelected,
  CustomerSelectedError,
  SaveCustomer,
  CompanySettingsLoaded,
  CompanySettingsLoadedSuccess,
  AddCompanySettings,
  BuildRegionalSettings,
  SaveCustomerError,
  CustomerSaved,
  CustomerSavedError,
  SelectCurrentCustomer,
  RemoveCustomerClaim,
  PromptForTrial
};
