import { Action } from '@ngrx/store';

export enum IpAddressActionTypes {
  IpAddressLoad = '[IpAddress] IpAddress Load',
  IpAddressLoadSuccess = '[IpAddress] IpAddress Load Success',
}
export class IpAddressLoadSuccess implements Action {
  readonly type = IpAddressActionTypes.IpAddressLoadSuccess;
  constructor(public payload: string) {}
}

export class IpAddressLoad implements Action {
  readonly type = IpAddressActionTypes.IpAddressLoad;
  constructor() {}
}

export type IpAddressAction = IpAddressLoad | IpAddressLoadSuccess;
