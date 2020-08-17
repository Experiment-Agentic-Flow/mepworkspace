import { Action } from '@ngrx/store';
import { Customer } from '@hcworkspace/data-models/estimate-models';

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
  SelectCurrentCustomer = '[Customer] Select Current Customer',
  RemoveCustomerClaim = '[Customer] Remove Customer Claim',
  PromptForTrial = '[Customer] PromptForTrial',
  NoCustomerAvailable = '[Customer] No Customer Available',
  AutoSelectCustomer = '[Customer] Auto Select Customer',
  ShowCustomerSelection = '[Customer] Show Customer Selection'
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

export class NoCustomerAvailable implements Action {
  readonly type = CustomerActionTypes.NoCustomerAvailable;
}

export class AutoSelectCustomer implements Action {
  readonly type = CustomerActionTypes.AutoSelectCustomer;
  constructor(public payload: Customer) {}
}

export class ShowCustomerSelection implements Action {
  readonly type = CustomerActionTypes.ShowCustomerSelection;
}

export type CustomerAction =
  | LoadCustomer
  | CustomerLoaded
  | CustomerLoadError
  | CustomerSelected
  | CustomerSelectedError
  | PromptForTrial
  | SaveCustomer
  | SaveCustomerError
  | CustomerSaved
  | CustomerSavedError
  | SelectCurrentCustomer
  | RemoveCustomerClaim
  | NoCustomerAvailable
  | AutoSelectCustomer
  | ShowCustomerSelection;

export const fromCustomerActions = {
  LoadCustomer,
  CustomerLoaded,
  CustomerLoadError,
  CustomerSelected,
  CustomerSelectedError,
  SaveCustomer,
  SaveCustomerError,
  CustomerSaved,
  CustomerSavedError,
  SelectCurrentCustomer,
  RemoveCustomerClaim,
  PromptForTrial,
  NoCustomerAvailable,
  AutoSelectCustomer,
  ShowCustomerSelection
};
