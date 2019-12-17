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
  SaveCustomerSettings = '[Customer] Save Customer Settings',
  LoadCustomerSettings = '[Customer] Load Customer Settings',
  AddCustomerSettings = '[Customer] Add Customer Settings',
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

export class SaveCustomerSettings implements Action {
  readonly type = CustomerActionTypes.SaveCustomerSettings;
  constructor(public payload: CompanySettings) {}
}

export class AddCustomerSettings implements Action {
  readonly type = CustomerActionTypes.AddCustomerSettings;
  constructor(public payload: CompanySettings) {}
}

export class LoadCustomerSettings implements Action {
  readonly type = CustomerActionTypes.LoadCustomerSettings;
  constructor(public payload: string) {}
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
  PromptForTrial | LoadCustomerSettings | AddCustomerSettings |
  SaveCustomer | SaveCustomerSettings | SaveCustomerError | CustomerSaved | CustomerSavedError | SelectCurrentCustomer | RemoveCustomerClaim;

export const fromCustomerActions = {
  LoadCustomer,
  CustomerLoaded,
  CustomerLoadError,
  CustomerSelected,
  CustomerSelectedError,
  SaveCustomer,
  SaveCustomerSettings,
  AddCustomerSettings,
  SaveCustomerError,
  CustomerSaved,
  CustomerSavedError,
  SelectCurrentCustomer,
  RemoveCustomerClaim,
  PromptForTrial
};
