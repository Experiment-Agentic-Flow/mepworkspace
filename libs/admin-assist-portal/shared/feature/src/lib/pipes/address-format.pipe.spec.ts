import { AddressFormatPipe } from './address-format.pipe';
import { CivicAddress } from '@hcworkspace/admin-assist-portal/app';

describe('AddressFormatPipe', () => {
  let pipe: AddressFormatPipe;

  beforeEach(() => {
    pipe = new AddressFormatPipe();
  });

  it('should create the pipe', () => {
    expect(pipe).toBeTruthy();
  });

  it('should format a full address correctly', () => {
    const address: CivicAddress = {
      address1: 'Strada Test',
      address2: 'Nr. 10',
      city: 'București',
      stateProvince: 'Ilfov',
      postalCode: '123456',
      country: 'România'
    };

    const result = pipe.transform(address);

    expect(result).toBe(
      'Strada Test, Nr. 10, București, Ilfov 123456, România'
    );
  });

  it('should omit empty or undefined fields', () => {
    const address: CivicAddress = {
      address1: 'Strada Test',
      address2: undefined,
      city: 'Cluj-Napoca',
      stateProvince: undefined,
      postalCode: '400000',
      country: 'România'
    };

    const result = pipe.transform(address);

    expect(result).toBe(
      'Strada Test, Cluj-Napoca, 400000, România'
    );
  });

  [null, undefined].forEach((value) => {
    it(`should return a default info message when address is ${value}`, () => {
      const result = pipe.transform(value as any);
      expect(result).toBe('No billing or shipping address found');
    });
  });
});