import { IpAddressState, initialState, ipAddressReducer } from './ipaddress.reducer';
import { IpAddressLoadSuccess } from './ipaddress.actions';

describe('IpAddress Reducer', () => {
  it('should return the Ip Address', () => {
    const address = '1.20.30.132';
    const action = new IpAddressLoadSuccess(address);
    const result: IpAddressState = ipAddressReducer(initialState, action);

    expect(address).toEqual(result.ip);
  });
});
