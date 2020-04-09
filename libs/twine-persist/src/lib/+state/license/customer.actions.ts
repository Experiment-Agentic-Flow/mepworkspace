import { Action } from '@ngrx/store';
import { Customer } from '@hcworkspace/teklalicense';

export enum CustomerActionTypes {
  LoadCustomer = '[Customer] Load Customer',
  CustomerLoaded = '[Customer] Customer Loaded',
  CustomerLoadError = '[Customer] Customer Load Error',
  AddCustomerClaim = '[Customer] Add Customer Claim',
  AddCustomerClaimError = '[Customer] Add Customer Claim Error'
}

export class LoadCustomer implements Action {
  readonly type = CustomerActionTypes.LoadCustomer;
}

export class CustomerLoaded implements Action {
  readonly type = CustomerActionTypes.CustomerLoaded;
  constructor(public payload: Customer) { }
}

export class CustomerLoadError implements Action {
  readonly type = CustomerActionTypes.CustomerLoadError;
  constructor(public payload: any) { }
}

export class AddCustomerClaim implements Action {
  readonly type = CustomerActionTypes.AddCustomerClaim;
  constructor(public payload: Customer) { }
}

export class AddCustomerClaimError implements Action {
  readonly type = CustomerActionTypes.AddCustomerClaimError;
  constructor(public payload: any) { }
}

export type CustomerAction = LoadCustomer | CustomerLoaded | CustomerLoadError
  | AddCustomerClaim | AddCustomerClaimError;

export const fromCustomerActions = {
  LoadCustomer,
  CustomerLoaded,
  CustomerLoadError,
  AddCustomerClaim,
  AddCustomerClaimError
};
