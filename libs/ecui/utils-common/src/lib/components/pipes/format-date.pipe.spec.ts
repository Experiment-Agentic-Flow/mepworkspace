import { FormatDatePipe } from './format-date.pipe';
import { FormatParse } from '../localization/formatparse';
import { FieldFormatDateMode } from '../field/fieldformat';

describe('FormatDatePipe', () => {
  let subject: FormatDatePipe;

  beforeEach(() => {
    jest.restoreAllMocks();
    subject = new FormatDatePipe();
  });

  describe('transform', () => {
    it('should be created when instantiated', () => {
      expect(subject).toBeDefined();
      expect(subject).toBeInstanceOf(FormatDatePipe);
    });

    it('should delegate to FormatParse.getFormattedDateText when transform is called', () => {
      const date = new Date('2024-06-15T12:00:00Z');
      const format = FieldFormatDateMode.ShortDate;
      const expected = 'Jun 15, 2024';
      jest.spyOn(FormatParse, 'getFormattedDateText').mockReturnValue(expected);

      const result = subject.transform(date, format);

      expect(FormatParse.getFormattedDateText).toHaveBeenCalledWith(date, format);
      expect(result).toBe(expected);
    });

    it('should use DefaultDateAndTime format when no format argument is provided', () => {
      const date = new Date('2024-06-15T12:00:00Z');
      const expected = 'Jun 15, 2024, 12:00 PM';
      jest.spyOn(FormatParse, 'getFormattedDateText').mockReturnValue(expected);

      const result = subject.transform(date);

      expect(FormatParse.getFormattedDateText).toHaveBeenCalledWith(date, FieldFormatDateMode.DefaultDateAndTime);
      expect(result).toBe(expected);
    });

    it('should return non-empty string when transform is called with a valid date', () => {
      const date = new Date('2024-01-01T00:00:00Z');

      const result = subject.transform(date);

      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });

    it('should return the value from FormatParse.getFormattedDateText when a custom format is provided', () => {
      const date = new Date('2023-03-20T08:30:00Z');
      const format = FieldFormatDateMode.ISODate;
      const expected = '2023-03-20T08:30:00.000Z';
      jest.spyOn(FormatParse, 'getFormattedDateText').mockReturnValue(expected);

      const result = subject.transform(date, format);

      expect(FormatParse.getFormattedDateText).toHaveBeenCalledWith(date, FieldFormatDateMode.ISODate);
      expect(result).toBe(expected);
    });
  });
});
