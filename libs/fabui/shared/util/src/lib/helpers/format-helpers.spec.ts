import { Project } from '@hcworkspace/fabui/projects/models';
import { formatDateShortMonth, getProjectAddress } from './format-helpers';

describe('getProjectAddress', () => {
  const locationOptions = [
    { value: 'north-america', label: 'North America' },
    { value: 'europe', label: 'Europe' },
    { value: 'asia', label: 'Asia' },
    { value: 'australia', label: 'Australia' },
  ];

  it('should return formatted address when all shipping fields are provided', () => {
    const project: Partial<Project> = {
      shippingStreetAddress: '123 Main St',
      shippingCity: 'New York',
      shippingProvinceState: 'NY',
    };

    const result = getProjectAddress(project as Project, locationOptions);

    expect(result).toBe('123 Main St, New York, NY');
  });

  it('should return formatted address when only street address and city are provided', () => {
    const project: Partial<Project> = {
      shippingStreetAddress: '456 Oak Ave',
      shippingCity: 'Los Angeles',
    };

    const result = getProjectAddress(project as Project, locationOptions);

    expect(result).toBe('456 Oak Ave, Los Angeles');
  });

  it('should return formatted address when only city and state are provided', () => {
    const project: Partial<Project> = {
      shippingCity: 'Chicago',
      shippingProvinceState: 'IL',
    };

    const result = getProjectAddress(project as Project, locationOptions);

    expect(result).toBe('Chicago, IL');
  });

  it('should return formatted address when only street address is provided', () => {
    const project: Partial<Project> = {
      shippingStreetAddress: '789 Pine Rd',
    };

    const result = getProjectAddress(project as Project, locationOptions);

    expect(result).toBe('789 Pine Rd');
  });

  it('should fallback to location label when no shipping fields are provided', () => {
    const project: Partial<Project> = {
      location: 'north-america',
    };

    const result = getProjectAddress(project as Project, locationOptions);

    expect(result).toBe('North America');
  });

  it('should fallback to location label for Europe', () => {
    const project: Partial<Project> = {
      location: 'europe',
    };

    const result = getProjectAddress(project as Project, locationOptions);

    expect(result).toBe('Europe');
  });

  it('should fallback to location label for Asia', () => {
    const project: Partial<Project> = {
      location: 'asia',
    };

    const result = getProjectAddress(project as Project, locationOptions);

    expect(result).toBe('Asia');
  });

  it('should fallback to location label for Australia', () => {
    const project: Partial<Project> = {
      location: 'australia',
    };

    const result = getProjectAddress(project as Project, locationOptions);

    expect(result).toBe('Australia');
  });

  it('should return "No location specified" when location value is not in predefined options', () => {
    const project: Partial<Project> = {
      location: 'unknown-region',
    };

    const result = getProjectAddress(project as Project, locationOptions);

    expect(result).toBe('No location specified');
  });

  it('should return "No location specified" when no shipping fields or location are provided', () => {
    const project: Partial<Project> = {};

    const result = getProjectAddress(project as Project, locationOptions);

    expect(result).toBe('No location specified');
  });

  it('should prioritize shipping fields over location when both are provided', () => {
    const project: Partial<Project> = {
      shippingStreetAddress: '321 Elm St',
      shippingCity: 'Boston',
      shippingProvinceState: 'MA',
      location: 'europe',
    };

    const result = getProjectAddress(project as Project, locationOptions);

    expect(result).toBe('321 Elm St, Boston, MA');
  });

  it('should handle empty string shipping fields gracefully', () => {
    const project: Partial<Project> = {
      shippingStreetAddress: '',
      shippingCity: '',
      shippingProvinceState: '',
      location: 'asia',
    };

    const result = getProjectAddress(project as Project, locationOptions);

    expect(result).toBe('Asia');
  });

  it('should handle null shipping fields and fall back to location', () => {
    const project: Partial<Project> = {
      shippingStreetAddress: null as any,
      shippingCity: null as any,
      shippingProvinceState: null as any,
      location: 'australia',
    };

    const result = getProjectAddress(project as Project, locationOptions);

    expect(result).toBe('Australia');
  });

  it('should handle undefined shipping fields and fall back to location', () => {
    const project: Partial<Project> = {
      shippingStreetAddress: undefined,
      shippingCity: undefined,
      shippingProvinceState: undefined,
      location: 'north-america',
    };

    const result = getProjectAddress(project as Project, locationOptions);

    expect(result).toBe('North America');
  });
});

describe('formatDateShortMonth', () => {
  // Mock navigator.language to ensure consistent test results
  const originalNavigator = globalThis.navigator;

  beforeAll(() => {
    Object.defineProperty(globalThis, 'navigator', {
      value: { language: 'en-US' },
      writable: true,
      configurable: true,
    });
  });

  afterAll(() => {
    Object.defineProperty(globalThis, 'navigator', {
      value: originalNavigator,
      writable: true,
      configurable: true,
    });
  });

  it('should format a valid Date object with short month', () => {
    const date = new Date('2024-01-15');
    const result = formatDateShortMonth(date);

    // The format should be "MMM dd, yyyy" for en-US locale
    expect(result).toMatch(/^Jan 1[45], 2024$/);
  });

  it('should format a valid date string with short month', () => {
    const dateString = '2024-03-25';
    const result = formatDateShortMonth(dateString);

    expect(result).toMatch(/^Mar 25, 2024$/);
  });

  it('should format a date string in ISO format', () => {
    const isoDate = '2024-12-31T23:59:59.999Z';
    const result = formatDateShortMonth(isoDate);

    // Note: The actual date displayed may vary based on timezone
    expect(result).toMatch(/^(Dec 31, 2024|Jan 1, 2025)$/);
  });

  it('should return "N/A" when date is null', () => {
    const result = formatDateShortMonth(null);

    expect(result).toBe('N/A');
  });

  it('should return "N/A" when date is undefined', () => {
    const result = formatDateShortMonth(undefined);

    expect(result).toBe('N/A');
  });

  it('should return "N/A" when date is an empty string', () => {
    const result = formatDateShortMonth('');

    expect(result).toBe('N/A');
  });

  it('should handle different months correctly', () => {
    const dates = [
      { input: '2024-01-01', expected: /^Jan 1, 2024$/ },
      { input: '2024-02-14', expected: /^Feb 14, 2024$/ },
      { input: '2024-06-30', expected: /^Jun 30, 2024$/ },
      { input: '2024-09-15', expected: /^Sep 15, 2024$/ },
      { input: '2024-12-25', expected: /^Dec 25, 2024$/ },
    ];

    dates.forEach(({ input, expected }) => {
      const result = formatDateShortMonth(input);
      expect(result).toMatch(expected);
    });
  });

  it('should handle leap year dates', () => {
    const leapYearDate = '2024-02-29';
    const result = formatDateShortMonth(leapYearDate);

    expect(result).toMatch(/^Feb 29, 2024$/);
  });

  it('should format dates from different years', () => {
    const oldDate = '2020-01-01';
    const futureDate = '2030-12-31';

    expect(formatDateShortMonth(oldDate)).toMatch(/^Jan 1, 2020$/);
    expect(formatDateShortMonth(futureDate)).toMatch(/^Dec 31, 2030$/);
  });

  it('should handle Date objects created with timestamp', () => {
    const timestamp = new Date('2024-07-04').getTime();
    const date = new Date(timestamp);
    const result = formatDateShortMonth(date);

    expect(result).toMatch(/^Jul [34], 2024$/);
  });
});
