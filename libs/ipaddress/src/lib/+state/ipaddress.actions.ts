import { Action } from '@ngrx/store';

export enum IpAddressActionTypes {
  IpAddressLoad = '[IpAddress] IpAddress Load',
  IpAddressLoadSucess = '[IpAddress] IpAddress Load Success'
}
export class IpAddressLoadSuccess implements Action {
  readonly type = IpAddressActionTypes.IpAddressLoadSucess;
  constructor(public payload: string) {}
}

export class IpAddressLoad implements Action {
  readonly type = IpAddressActionTypes.IpAddressLoad;
  constructor() {}
}

export type IpAddressAction = IpAddressLoad | IpAddressLoadSuccess ;