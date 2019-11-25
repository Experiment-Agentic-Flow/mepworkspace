import { Action } from '@ngrx/store';
import { Customer } from './customer.reducer';
import { CompanySettings } from '../../license/models/companySettings';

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
  SaveCustomerRegion = '[Customer] Save Customer Region',
  LoadCustomerRegion = '[Customer] Load Customer Region',
  AddCustomerRegion = '[Customer] Add Customer Region',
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

export class SaveCustomerRegion implements Action {
  readonly type = CustomerActionTypes.SaveCustomerRegion;
  constructor(public payload: CompanySettings) {}
}

export class AddCustomerRegion implements Action {
  readonly type = CustomerActionTypes.AddCustomerRegion;
  constructor(public payload: CompanySettings) {}
}

export class LoadCustomerRegion implements Action {
  readonly type = CustomerActionTypes.LoadCustomerRegion;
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
  PromptForTrial | LoadCustomerRegion | AddCustomerRegion |
  SaveCustomer | SaveCustomerRegion | SaveCustomerError | CustomerSaved | CustomerSavedError | SelectCurrentCustomer | RemoveCustomerClaim;

export const fromCustomerActions = {
  LoadCustomer,
  CustomerLoaded,
  CustomerLoadError,
  CustomerSelected,
  CustomerSelectedError,
  SaveCustomer,
  SaveCustomerRegion,
  AddCustomerRegion,
  SaveCustomerError,
  CustomerSaved,
  CustomerSavedError,
  SelectCurrentCustomer,
  RemoveCustomerClaim,
  PromptForTrial
};
