import { Project } from '@hcworkspace/fabui-design/projects/models';
import {
  formatDate,
  formatDateCompact,
  formatDateShortMonth,
  formatFilterCountAriaLabel,
  formatFilterCountDisplay,
  generateInitials,
  getProjectAddress,
  isPastDue,
} from './format-helpers';

describe('getProjectAddress', () => {
  it('should return formatted address when all shipping fields are provided', () => {
    const project: Partial<Project> = {
      shippingStreetAddress: '123 Main St',
      shippingCity: 'New York',
      shippingProvinceState: 'NY',
    };

    const result = getProjectAddress(project as Project);

    expect(result).toBe('123 Main St, New York, NY');
  });

  it('should return formatted address when only street address and city are provided', () => {
    const project: Partial<Project> = {
      shippingStreetAddress: '456 Oak Ave',
      shippingCity: 'Los Angeles',
    };

    const result = getProjectAddress(project as Project);

    expect(result).toBe('456 Oak Ave, Los Angeles');
  });

  it('should return formatted address when only city and state are provided', () => {
    const project: Partial<Project> = {
      shippingCity: 'Chicago',
      shippingProvinceState: 'IL',
    };

    const result = getProjectAddress(project as Project);

    expect(result).toBe('Chicago, IL');
  });

  it('should return formatted address when only street address is provided', () => {
    const project: Partial<Project> = {
      shippingStreetAddress: '789 Pine Rd',
    };

    const result = getProjectAddress(project as Project);

    expect(result).toBe('789 Pine Rd');
  });

  it('should return "No location specified" when no shipping fields or location are provided', () => {
    const project: Partial<Project> = {};

    const result = getProjectAddress(project as Project);

    expect(result).toBe('No location specified');
  });

  it('should prefer jobsiteAddress over flat shipping fields when present', () => {
    const project: Partial<Project> = {
      jobsiteAddress: {
        addressLine1: '99 Site Rd',
        city: 'Denver',
        stateProvince: 'CO',
      },
      shippingStreetAddress: '123 Main St',
      shippingCity: 'New York',
      shippingProvinceState: 'NY',
    };

    const result = getProjectAddress(project as Project);

    expect(result).toBe('99 Site Rd, Denver, CO');
  });

  it('should prioritize shipping fields over location when both are provided', () => {
    const project: Partial<Project> = {
      shippingStreetAddress: '321 Elm St',
      shippingCity: 'Boston',
      shippingProvinceState: 'MA',
      location: 'europe',
    };

    const result = getProjectAddress(project as Project);

    expect(result).toBe('321 Elm St, Boston, MA');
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

describe('formatDate', () => {
  it('should return empty string for null', () => {
    expect(formatDate(null)).toBe('');
  });

  it('should return empty string for undefined', () => {
    expect(formatDate(undefined)).toBe('');
  });

  it('should format a Date object', () => {
    const result = formatDate(new Date('2026-03-06'));
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  it('should format a date string', () => {
    const result = formatDate('2026-03-06');
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });
});

describe('formatDateCompact', () => {
  it('should return empty string for null', () => {
    expect(formatDateCompact(null)).toBe('');
  });

  it('should return empty string for undefined', () => {
    expect(formatDateCompact(undefined)).toBe('');
  });

  it('should format a Date object without year', () => {
    const result = formatDateCompact(new Date('2026-03-06'));
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  it('should format a date string without year', () => {
    const result = formatDateCompact('2026-03-06');
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });
});

describe('isPastDue', () => {
  it('should return false for null', () => {
    expect(isPastDue(null)).toBe(false);
  });

  it('should return false for undefined', () => {
    expect(isPastDue(undefined)).toBe(false);
  });

  it('should return true for a past date string', () => {
    expect(isPastDue('2000-01-01')).toBe(true);
  });

  it('should return false for a future date string', () => {
    expect(isPastDue('2099-01-01')).toBe(false);
  });

  it('should return true for a past Date object', () => {
    expect(isPastDue(new Date('2000-01-01'))).toBe(true);
  });

  it('should return false for a future Date object', () => {
    expect(isPastDue(new Date('2099-01-01'))).toBe(false);
  });
});

describe('formatFilterCountDisplay', () => {
  it('should return filtered/total when total is greater than zero', () => {
    expect(formatFilterCountDisplay(15, 15)).toBe('15/15');
    expect(formatFilterCountDisplay(3, 10)).toBe('3/10');
  });

  it('should return filtered only when total is zero', () => {
    expect(formatFilterCountDisplay(0, 0)).toBe('0');
    expect(formatFilterCountDisplay(5, 0)).toBe('5');
  });
});

describe('formatFilterCountAriaLabel', () => {
  it('should return full showing phrase when total is greater than zero', () => {
    expect(formatFilterCountAriaLabel(15, 15, 'work packages')).toBe(
      'Showing 15 of 15 work packages',
    );
  });

  it('should return filtered entity label when total is zero', () => {
    expect(formatFilterCountAriaLabel(0, 0, 'work packages')).toBe('0 work packages');
  });
});

describe('generateInitials', () => {
  it('should return two-letter initials for a two-word name', () => {
    expect(generateInitials('John Doe')).toBe('JD');
  });

  it('should use first and last word for multi-word names', () => {
    expect(generateInitials('John Michael Doe')).toBe('JD');
  });

  it('should return first two characters for a single word', () => {
    expect(generateInitials('Alice')).toBe('AL');
  });

  it('should uppercase the result', () => {
    expect(generateInitials('john doe')).toBe('JD');
  });
});
