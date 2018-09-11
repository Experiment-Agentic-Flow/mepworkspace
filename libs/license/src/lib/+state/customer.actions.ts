import { Action } from '@ngrx/store';
import { Entity } from './customer.reducer';

export enum CustomerActionTypes {
  LoadCustomer = '[Customer] Load Customer',
  CustomerLoaded = '[Customer] Customer Loaded',
  CustomerLoadError = '[Customer] Customer Load Error'
}

export class LoadCustomer implements Action {
  readonly type = CustomerActionTypes.LoadCustomer;
}

export class CustomerLoadError implements Action {
  readonly type = CustomerActionTypes.CustomerLoadError;
  constructor(public payload: any) {}
}

export class CustomerLoaded implements Action {
  readonly type = CustomerActionTypes.CustomerLoaded;
  constructor(public payload: Entity[]) {}
}

export type CustomerAction = LoadCustomer | CustomerLoaded | CustomerLoadError;

export const fromCustomerActions = {
  LoadCustomer,
  CustomerLoaded,
  CustomerLoadError
};
