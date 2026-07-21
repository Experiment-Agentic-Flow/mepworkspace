import { Action } from '@ngrx/store';
import { DistributorErpRegistration } from '../../models/erp-registration-service/responses/distributor-erp-registration.model';

export enum ErpRegistrationActionTypes {
  LoadDistributorErpRegistration = '[ERP Registration] Load Distributor ERP Registration',
  LoadDistributorErpRegistrationSuccess = '[ERP Registration] Load Distributor ERP Registration Success',
  LoadDistributorErpRegistrationFailure = '[ERP Registration] Load Distributor ERP Registration Failure',
  LoadDistributorErpRegistrationNotFound = '[ERP Registration] Load Distributor ERP Registration Not Found',
}

export class LoadDistributorErpRegistration implements Action {
  readonly type = ErpRegistrationActionTypes.LoadDistributorErpRegistration;
  constructor(public distributorId: string) {}
}

export class LoadDistributorErpRegistrationSuccess implements Action {
  readonly type = ErpRegistrationActionTypes.LoadDistributorErpRegistrationSuccess;
  constructor(public distributorErpRegistration: DistributorErpRegistration) {}
}

export class LoadDistributorErpRegistrationNotFound implements Action {
  readonly type = ErpRegistrationActionTypes.LoadDistributorErpRegistrationNotFound;
  constructor(public error: any) {}
}

export class LoadDistributorErpRegistrationFailure implements Action {
  readonly type = ErpRegistrationActionTypes.LoadDistributorErpRegistrationFailure;
  constructor(public error: any) {}
}

export type ErpRegistrationActionsUnion =
  | LoadDistributorErpRegistration
  | LoadDistributorErpRegistrationSuccess
  | LoadDistributorErpRegistrationFailure
  | LoadDistributorErpRegistrationNotFound;
