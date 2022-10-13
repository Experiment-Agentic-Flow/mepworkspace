import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { Action } from '@ngrx/store';

export enum CustomerActionTypes {
  LoadCustomer = '[Customer] Load Customer',
  CustomerLoaded = '[Customer] Customer Loaded',
  CustomerLoadError = '[Customer] Customer Load Error',
  CustomerSelected = '[Customer] Customer Selected',
  CustomerSelectedError = '[Customer] Customer Select Error',
  SelectCurrentCustomer = '[Customer] Select Current Customer',
  RemoveCustomerClaim = '[Customer] Remove Customer Claim',
  NoCustomerAvailable = '[Customer] No Customer Available',
  AutoSelectCustomer = '[Customer] Auto Select Customer',
  ShowCustomerSelection = '[Customer] Show Customer Selection',
  ClearCustomerState = '[Customer] Clear Customer State',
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

export class ClearCustomerState implements Action {
  readonly type = CustomerActionTypes.ClearCustomerState;
}

export type CustomerAction =
  | LoadCustomer
  | CustomerLoaded
  | CustomerLoadError
  | CustomerSelected
  | CustomerSelectedError
  | SelectCurrentCustomer
  | RemoveCustomerClaim
  | NoCustomerAvailable
  | AutoSelectCustomer
  | ShowCustomerSelection
  | ClearCustomerState;

export const fromCustomerActions = {
  LoadCustomer,
  CustomerLoaded,
  CustomerLoadError,
  CustomerSelected,
  CustomerSelectedError,
  SelectCurrentCustomer,
  RemoveCustomerClaim,
  NoCustomerAvailable,
  AutoSelectCustomer,
  ShowCustomerSelection,
  ClearCustomerState,
};
