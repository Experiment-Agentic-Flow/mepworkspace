import { IpaddressLoaded } from './ipaddress.actions';
import { IpAddressState, initialState, ipAddressReducer } from './ipaddress.reducer';

describe('IpAddress Reducer', () => {
  it('should return the Ip Address', () => {
    const address = '1.20.30.132';
    const action = new IpaddressLoaded(address);
    const result: IpAddressState = ipAddressReducer(initialState, action);

    expect(address).toEqual(result.ipAddress);
  });
});
