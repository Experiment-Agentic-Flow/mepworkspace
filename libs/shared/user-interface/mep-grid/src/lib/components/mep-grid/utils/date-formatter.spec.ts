import { dateFns, getDateFormatter } from './date-formatter';

describe('DateFormatter', () => {
  it('should format date', () => {
    const expectedDate = '09/24/2020';
    const date = new Date(2020, 8, 24);

    const result = getDateFormatter(false, 'en').formatter(date);
    expect(result).toEqual(expectedDate);
  });

  it('should format date with time', () => {
    const expectedDate = '09/24/2020, 08:20 AM';
    const date = new Date(2020, 8, 24, 8, 20, 30);

    const result = getDateFormatter(true, 'en').formatter(date);
    expect(result).toEqual(expectedDate);
  });

  it('should return date if date is valid while parsing it', () => {
    const date = new Date(2020, 8, 24);
    Object.defineProperty(dateFns, 'parse', {
      value: jest.fn().mockReturnValue(date as never),
    });
    Object.defineProperty(dateFns, 'isValid', {
      value: jest.fn().mockReturnValue(true as never),
    });
    Object.defineProperty(dateFns, 'toDate', {
      value: jest.fn().mockReturnValue(date),
    });

    const result = getDateFormatter(false, 'en').parser(date);

    expect(result).toEqual(date);
  });

  it('should return empty string if date is not valid while parsing it', () => {
    const date = 'invalid date';
    Object.defineProperty(dateFns, 'parse', {
      value: jest.fn().mockReturnValue(date as never),
    });
    Object.defineProperty(dateFns, 'isValid', {
      value: jest.fn().mockReturnValue(false as never),
    });
    Object.defineProperty(dateFns, 'toDate', {
      value: jest.fn(),
    });

    const result = getDateFormatter(false, 'en').parser(date);

    expect(result).toEqual('');
  });
});
