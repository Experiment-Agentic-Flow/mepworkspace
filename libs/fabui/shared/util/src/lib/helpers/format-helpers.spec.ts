import { Project } from '@hcworkspace/fabui/projects/model';
import { formatDateShortMonth, getProjectAddress } from './format-helpers';

describe('getProjectAddress', () => {
  it('should return formatted address when all jobsite address fields are provided', () => {
    const project: Partial<Project> = {
      jobsiteAddress: {
        addressLine1: '123 Main St',
        city: 'New York',
        stateProvince: 'NY',
      },
    };

    const result = getProjectAddress(project as Project);

    expect(result).toBe('123 Main St, New York, NY');
  });

  it('should return formatted address when only street address and city are provided', () => {
    const project: Partial<Project> = {
      jobsiteAddress: {
        addressLine1: '456 Oak Ave',
        city: 'Los Angeles',
      },
    };

    const result = getProjectAddress(project as Project);

    expect(result).toBe('456 Oak Ave, Los Angeles');
  });

  it('should return formatted address when only city and state are provided', () => {
    const project: Partial<Project> = {
      jobsiteAddress: {
        city: 'Chicago',
        stateProvince: 'IL',
      },
    };

    const result = getProjectAddress(project as Project);

    expect(result).toBe('Chicago, IL');
  });

  it('should return formatted address when only street address is provided', () => {
    const project: Partial<Project> = {
      jobsiteAddress: {
        addressLine1: '789 Pine Rd',
      },
    };

    const result = getProjectAddress(project as Project);

    expect(result).toBe('789 Pine Rd');
  });


  it('should return "No location specified" when no jobsite address is provided', () => {
    const project: Partial<Project> = {};

    const result = getProjectAddress(project as Project);

    expect(result).toBe('No location specified');
  });

  it('should use translation function when provided and no address available', () => {
    const project: Partial<Project> = {};
    const mockTranslate = jest.fn(() => 'Translated: No location');

    const result = getProjectAddress(project as Project, mockTranslate);

    expect(mockTranslate).toHaveBeenCalledWith('sharedComponents.common.noLocationSpecified');
    expect(result).toBe('Translated: No location');
  });

  it('should format address lines when multiple address lines are provided', () => {
    const project: Partial<Project> = {
      jobsiteAddress: {
        addressLine1: '321 Elm St',
        addressLine2: 'Suite 400',
        city: 'Boston',
        stateProvince: 'MA',
      },
    };

    const result = getProjectAddress(project as Project);

    expect(result).toBe('321 Elm St Suite 400, Boston, MA');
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

  it('should use translation function when provided and date is null', () => {
    const mockTranslate = jest.fn(() => 'Translated: N/A');
    const result = formatDateShortMonth(null, mockTranslate);

    expect(mockTranslate).toHaveBeenCalledWith('sharedComponents.common.na');
    expect(result).toBe('Translated: N/A');
  });

  it('should return "N/A" when date is undefined', () => {
    const result = formatDateShortMonth(undefined);

    expect(result).toBe('N/A');
  });

  it('should use translation function when provided and date is undefined', () => {
    const mockTranslate = jest.fn(() => 'Translated: N/A');
    const result = formatDateShortMonth(undefined, mockTranslate);

    expect(mockTranslate).toHaveBeenCalledWith('sharedComponents.common.na');
    expect(result).toBe('Translated: N/A');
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
