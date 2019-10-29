import { ipAddressQuery } from './ipAddress.selectors';

describe('IpAddress Selectors', () => {
  let storeState;

  it('getIpAddress() should return the IpAddress', () => {
    storeState = {
      contentData: {
        ipAddress: '1.10.123.1356'
      }
    };
    const result = ipAddressQuery.getIpAddress(storeState);
    expect('1.10.123.1356').toEqual(result);
  });
});
