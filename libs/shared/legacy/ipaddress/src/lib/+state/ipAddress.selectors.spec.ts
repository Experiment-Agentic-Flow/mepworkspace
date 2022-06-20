import { ipAddressQuery } from './ipAddress.selectors';

describe('IpAddress Selectors', () => {
  let storeState;

  it('getIpAddress() should return the IP', () => {
    const ip = '1.10.123.1356';
    storeState = {
      ipAddress: {
        ip: ip,
      },
    };
    const result = ipAddressQuery.getIpAddress(storeState);
    expect(ip).toEqual(result);
  });
});
