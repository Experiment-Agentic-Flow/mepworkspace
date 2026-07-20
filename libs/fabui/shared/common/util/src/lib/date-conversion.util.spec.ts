import { dateStringToUTC } from './date-conversion.util';

describe('dateStringToUTC', () => {
  describe('Valid date strings', () => {
    it('should convert a valid YYYY-MM-DD string to ISO UTC datetime', () => {
      const result = dateStringToUTC('2027-07-28');
      expect(result).toBeDefined();
      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    });

    it('should produce UTC midnight for the selected date regardless of timezone', () => {
      const result = dateStringToUTC('2027-07-28');
      // Result should always be UTC midnight for the selected date
      expect(result).toBe('2027-07-28T00:00:00.000Z');
      // Verify it parses correctly as a valid Date
      const parsed = new Date(result!);
      expect(parsed.getTime()).not.toBeNaN();
      // Verify it's midnight UTC
      expect(parsed.getUTCHours()).toBe(0);
      expect(parsed.getUTCMinutes()).toBe(0);
      expect(parsed.getUTCSeconds()).toBe(0);
      expect(parsed.getUTCMilliseconds()).toBe(0);
    });

    it('should handle leap year dates (valid)', () => {
      const result = dateStringToUTC('2024-02-29');
      expect(result).toBeDefined();
      expect(result).toMatch(/^2024-02-29T/);
    });

    it('should handle year boundary dates', () => {
      const jan1 = dateStringToUTC('2027-01-01');
      const dec31 = dateStringToUTC('2026-12-31');
      expect(jan1).toBeDefined();
      expect(dec31).toBeDefined();
    });

    it('should handle dates with single-digit months/days', () => {
      const result = dateStringToUTC('2027-01-05');
      expect(result).toBeDefined();
      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    });

    it('should handle dates with zero-padded months/days', () => {
      const result = dateStringToUTC('2027-07-28');
      expect(result).toBeDefined();
      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    });
  });

  describe('Invalid date strings (format validation)', () => {
    it('should return null for empty string', () => {
      expect(dateStringToUTC('')).toBeNull();
    });

    it('should return null for null input', () => {
      expect(dateStringToUTC(null as any)).toBeNull();
    });

    it('should return null for undefined input', () => {
      expect(dateStringToUTC(undefined as any)).toBeNull();
    });

    it('should return null for invalid format', () => {
      expect(dateStringToUTC('07/28/2027')).toBeNull();
      expect(dateStringToUTC('2027-07-28T12:00:00')).toBeNull();
      expect(dateStringToUTC('2027/07/28')).toBeNull();
      expect(dateStringToUTC('07-28-2027')).toBeNull();
    });

    it('should return null for non-numeric characters', () => {
      expect(dateStringToUTC('abcd-ef-gh')).toBeNull();
      expect(dateStringToUTC('2027-07-2x')).toBeNull();
    });
  });

  describe('ISO 8601 UTC format validation', () => {
    it('should return a properly formatted ISO 8601 UTC string', () => {
      const result = dateStringToUTC('2020-06-15');
      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    });

    it('should produce a string that can be parsed as a valid Date', () => {
      const result = dateStringToUTC('2020-06-15');
      const parsed = new Date(result!);
      expect(Number.isNaN(parsed.getTime())).toBe(false);
    });

    it('should always return UTC midnight regardless of user timezone', () => {
      const result = dateStringToUTC('2020-06-15');
      // The ISO string should always be midnight UTC on the selected date
      expect(result).toBe('2020-06-15T00:00:00.000Z');
      // Verify the UTC components match exactly
      const resultDate = new Date(result!);
      expect(resultDate.getUTCFullYear()).toBe(2020);
      expect(resultDate.getUTCMonth()).toBe(5); // June (0-indexed)
      expect(resultDate.getUTCDate()).toBe(15);
      expect(resultDate.getUTCHours()).toBe(0);
      expect(resultDate.getUTCMinutes()).toBe(0);
      expect(resultDate.getUTCSeconds()).toBe(0);
      // This ensures all users in any timezone get the same UTC midnight value
    });
  });
});
