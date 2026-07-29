import { Phone } from '@hcworkspace/admin-assist-portal/app';
import { PhoneNumberFormatPipe } from './phone-number-format.pipe';

describe('PhoneNumberFormatPipe', () => {
  let pipe: PhoneNumberFormatPipe;

  beforeEach(() => {
    pipe = new PhoneNumberFormatPipe();
  });

  it('should create the pipe', () => {
    expect(pipe).toBeTruthy();
  });

  it('should convert the phone number properly', () => {
    const phone: Phone = {
      phoneType: 'Mobile',
      countryCode: '+40',
      areaCode: '212',
      phoneNumber: '12345678',
      extension: '',
    };

    const result = pipe.transform(phone);

    expect(result).toBe('(212) 123-45678');
  });

  it('should return undefined when phone is null', () => {
    const result = pipe.transform(null as any);
    expect(result).toBeUndefined();
  });

  it('should return undefined when phone is undefined', () => {
    const result = pipe.transform(undefined as any);
    expect(result).toBeUndefined();
  });
});
