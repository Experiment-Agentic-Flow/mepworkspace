import { Action } from '@ngrx/store';
import { Customer, User } from './customer.reducer';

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
  CustomerClaimAdded = '[Customer] Customer Claim Added',
  SelectCurrentCustomer = "[Customer] Select Current Customer",
  RemoveCustomerClaim = "[Customer]  Remove Customer Claim"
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
  constructor(public customerId: string) {}
}

export class SelectCurrentCustomer implements Action {
  readonly type = CustomerActionTypes.SelectCurrentCustomer;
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

export class CreateUserCustomer implements Action {
  readonly type = CustomerActionTypes.CreateUserCustomer;
  constructor(public payload: User) {}
}

export class CreateUserCustomerError implements Action {
  readonly type = CustomerActionTypes.CreateUserCustomerError;
  constructor(public payload: any) {}
}

export class UserCustomerCreated implements Action {
  readonly type = CustomerActionTypes.UserCustomerCreated;
  //constructor(public payload: User) {}
}

export class CustomerClaimAdded implements Action {
  readonly type = CustomerActionTypes.CustomerClaimAdded;
  constructor(public payload: string) {}

}
export class UserCustomerCreatedError implements Action {
  readonly type = CustomerActionTypes.UserCustomerCreatedError;
}

export class RemoveCustomerClaim implements Action {
  readonly type = CustomerActionTypes.RemoveCustomerClaim;
}

export type CustomerAction = LoadCustomer | CustomerLoaded | CustomerLoadError 
| CustomerSelected | CustomerSelectedError | CreateUserCustomer | CreateUserCustomerError 
| UserCustomerCreated | UserCustomerCreatedError | 
  SaveCustomer | SaveCustomerError | CustomerSaved | CustomerSavedError | CustomerClaimAdded | SelectCurrentCustomer | RemoveCustomerClaim;

export const fromCustomerActions = {
  LoadCustomer,
  CustomerLoaded,
  CustomerLoadError,
  CustomerSelected,
  CustomerSelectedError,
  CreateUserCustomer,
  CreateUserCustomerError,
  UserCustomerCreated,
  UserCustomerCreatedError,
  SaveCustomer,
  SaveCustomerError,
  CustomerSaved,
  CustomerSavedError,
  CustomerClaimAdded,
  SelectCurrentCustomer,
  RemoveCustomerClaim
};
