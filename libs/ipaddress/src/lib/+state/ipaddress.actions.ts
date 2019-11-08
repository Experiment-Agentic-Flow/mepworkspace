import { Action } from '@ngrx/store';

export enum IpaddressActionTypes {
  IpaddressLoaded = '[Ipaddress] Ipaddress Loaded' 
}
export class IpaddressLoaded implements Action {
  readonly type = IpaddressActionTypes.IpaddressLoaded;
  constructor(public payload: string) {}
}

export type IpaddressAction = IpaddressLoaded;