import { FormatDateTimePipe } from './format-date-time.pipe';

describe('FormatDateTimePipe', () => {
  let pipe: FormatDateTimePipe;

  beforeEach(() => {
    pipe = new FormatDateTimePipe();
  });

  describe('datetime option', () => {
    it('accepts ISO date-time without milliseconds', () => {
      const value = '2024-03-15T10:20:30Z';
      const expected = new Date(value).toLocaleString();
      expect(pipe.transform(value, 'datetime')).toBe(expected);
    });

    it('accepts ISO date-time with 1-3 digit milliseconds', () => {
      const values = [
        '2024-03-15T10:20:30.1Z',
        '2024-03-15T10:20:30.12Z',
        '2024-03-15T10:20:30.123Z',
      ];

      values.forEach((value) => {
        const expected = new Date(value).toLocaleString();
        expect(pipe.transform(value, 'datetime')).toBe(expected);
      });
    });

    it('rejects ISO date-time missing Z or with 4+ digit milliseconds', () => {
      expect(pipe.transform('2024-03-15T10:20:30.123', 'datetime')).toBe('');
      expect(pipe.transform('2024-03-15T10:20:30.1234Z', 'datetime')).toBe('');
    });

    it('should format ISO date value when datetime option is provided', () => {
      // Arrange
      const value = '2024-03-15';
      const expected = new Date(2024, 2, 15).toLocaleString();

      // Act & Assert
      expect(pipe.transform(value, 'datetime')).toBe(expected);
    });

    it('should format ISO time value when datetime option is provided', () => {
      // Arrange
      const value = '10:20:30.125';
      const expected = new Date(1970, 0, 1, 10, 20, 30, 125).toLocaleString();

      // Act & Assert
      expect(pipe.transform(value, 'datetime')).toBe(expected);
    });
  });

  describe('date option', () => {
    it('formats ISO date', () => {
      const value = '2024-03-15';
      const expected = new Date(2024, 2, 15).toLocaleDateString();
      expect(pipe.transform(value, 'date')).toBe(expected);
    });

    it('formats ISO date-time values', () => {
      const value = '2024-03-15T10:20:30Z';
      const expected = new Date(value).toLocaleDateString();
      expect(pipe.transform(value, 'date')).toBe(expected);
    });

    it('should return empty string when ISO time value is provided with date option', () => {
      expect(pipe.transform('10:20:30.125', 'date')).toBe('');
    });
  });

  describe('time option', () => {
    it('formats ISO time', () => {
      const value = '10:20:30.125';
      const expected = new Date(1970, 0, 1, 10, 20, 30, 125).toLocaleTimeString();
      expect(pipe.transform(value, 'time')).toBe(expected);
    });

    it('formats ISO date-time values', () => {
      const value = '2024-03-15T10:20:30.250Z';
      const expected = new Date(value).toLocaleTimeString();
      expect(pipe.transform(value, 'time')).toBe(expected);
    });

    it('should return empty string when ISO date value is provided with time option', () => {
      expect(pipe.transform('2024-03-15', 'time')).toBe('');
    });
  });

  describe('invalid inputs', () => {
    it('returns empty string for nullish values', () => {
      expect(pipe.transform(undefined as any, 'date')).toBe('');
      expect(pipe.transform(null as any, 'time')).toBe('');
    });

    it('returns empty string for invalid values', () => {
      expect(pipe.transform('invalid', 'date')).toBe('');
      expect(pipe.transform('invalid', 'time')).toBe('');
      expect(pipe.transform('invalid', 'datetime')).toBe('');
    });
  });
});
