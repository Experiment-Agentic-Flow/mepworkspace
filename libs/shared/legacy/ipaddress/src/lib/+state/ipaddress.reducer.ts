import { IpAddressActionTypes, IpAddressAction } from './ipaddress.actions';
export const IPADDRESS_FEATURE_KEY = 'ipAddress';
export interface IpAddressPartialState {
  readonly [IPADDRESS_FEATURE_KEY]: IpAddressState;
}

export interface IpAddressState {
  ip: string;
}
export const initialState: IpAddressState = {
  ip: null,
};

export function ipAddressReducer(state: IpAddressState = initialState, action: IpAddressAction): IpAddressState {
  switch (action.type) {
    case IpAddressActionTypes.IpAddressLoadSuccess: {
      state = {
        ...state,
        ip: action.payload,
      };
      break;
    }
  }
  return state;
}
