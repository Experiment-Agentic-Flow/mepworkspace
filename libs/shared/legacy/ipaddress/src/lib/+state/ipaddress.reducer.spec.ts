import { IpAddressState, ipAddressReducer, initialState } from './ipaddress.reducer';
import { IpAddressLoadSuccess } from './ipaddress.actions';

describe('IpAddress Reducer', () => {
  it('should return the initial state if we call the reducer with undefined state and unknown action', () => {
    const action = {} as any;

    const result: IpAddressState = ipAddressReducer(undefined, action);

    expect(result).toBe(initialState);
  });

  it('should return the Ip Address', () => {
    const address = '1.20.30.132';
    const action = new IpAddressLoadSuccess(address);

    const previousState: IpAddressState = {
      ip: null,
    };

    const result: IpAddressState = ipAddressReducer(previousState, action);

    expect(result.ip).toEqual(address);
  });
});
