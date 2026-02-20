import { ModusWcDateFormatPipe } from './modus-wc-date.pipe';

describe('ModusWcDateFormatPipe', () => {
  let pipe: ModusWcDateFormatPipe;

  beforeEach(() => {
    pipe = new ModusWcDateFormatPipe();
  });

  describe('isISOString', () => {
    it('returns true for a valid ISO string', () => {
      const isoString = new Date('2024-10-05T08:30:15.000Z').toISOString();
      expect(pipe.isISOString(isoString)).toBe(true);
    });

    it('returns false for invalid strings', () => {
      expect(pipe.isISOString('2024-99-99')).toBe(false);
      expect(pipe.isISOString('')).toBe(false);
    });
  });

  describe('isoToPicker', () => {
    const isoValue = '2024-03-15T10:20:30.000Z';

    it('formats to dd-mm-yyyy', () => {
      expect(pipe.isoToPicker(isoValue, 'dd-mm-yyyy')).toBe('15-03-2024');
    });

    it('formats to dd/mm/yyyy', () => {
      expect(pipe.isoToPicker(isoValue, 'dd/mm/yyyy')).toBe('15/03/2024');
    });

    it('formats to yyyy/mm/dd', () => {
      expect(pipe.isoToPicker(isoValue, 'yyyy/mm/dd')).toBe('2024/03/15');
    });

    it('formats to yyyy-mm-dd', () => {
      expect(pipe.isoToPicker(isoValue, 'yyyy-mm-dd')).toBe('2024-03-15');
    });

    it('formats to mm-dd-yyyy', () => {
      expect(pipe.isoToPicker(isoValue, 'mm-dd-yyyy')).toBe('03-15-2024');
    });

    it('returns empty string for invalid iso strings', () => {
      expect(pipe.isoToPicker('not-a-date', 'dd-mm-yyyy')).toBe('');
    });

    it('returns empty string for unsupported formats', () => {
      expect(pipe.isoToPicker(isoValue, 'abc-def-ghij' as any)).toBe('');
    });
  });

  describe('pickerToIso', () => {
    it('converts dd-mm-yyyy to ISO string', () => {
      const result = pipe.pickerToIso('15-03-2024', 'dd-mm-yyyy');
      const expected = new Date(2024, 2, 15, 0, 0, 0, 0).toISOString();
      expect(result).toBe(expected);
    });

    it('converts dd/mm/yyyy to ISO string', () => {
      const result = pipe.pickerToIso('15/03/2024', 'dd/mm/yyyy');
      const expected = new Date(2024, 2, 15, 0, 0, 0, 0).toISOString();
      expect(result).toBe(expected);
    });

    it('converts yyyy/mm/dd to ISO string', () => {
      const result = pipe.pickerToIso('2024/03/15', 'yyyy/mm/dd');
      const expected = new Date(2024, 2, 15, 0, 0, 0, 0).toISOString();
      expect(result).toBe(expected);
    });

    it('converts yyyy-mm-dd to ISO string', () => {
      const result = pipe.pickerToIso('2024-03-15', 'yyyy-mm-dd');
      const expected = new Date(2024, 2, 15, 0, 0, 0, 0).toISOString();
      expect(result).toBe(expected);
    });

    it('returns empty string for invalid date parts', () => {
      expect(pipe.pickerToIso('31-02-2024', 'dd-mm-yyyy')).toBe('');
      expect(pipe.pickerToIso('15-13-2024', 'dd-mm-yyyy')).toBe('');
    });

    it('converts mm-dd-yyyy to ISO string', () => {
      const result = pipe.pickerToIso('03-15-2024', 'mm-dd-yyyy');
      const expected = new Date(2024, 2, 15, 0, 0, 0, 0).toISOString();
      expect(result).toBe(expected);
    });

    it('returns empty string for unsupported formats', () => {
      expect(pipe.pickerToIso('03-15-2024', 'abc-def-ghij' as any)).toBe('');
    });
  });

  describe('transform', () => {
    it('formats ISO string to picker format', () => {
      const isoValue = '2024-03-15T12:00:00.000Z';
      expect(pipe.transform(isoValue, 'dd-mm-yyyy', 'datepicker')).toBe('15-03-2024');
    });

    it('formats Date instance to picker format', () => {
      const date = new Date('2024-03-15T12:00:00.000Z');
      expect(pipe.transform(date, 'yyyy/mm/dd', 'datepicker')).toBe('2024/03/15');
    });

    it('returns empty string when picker option receives invalid ISO', () => {
      expect(pipe.transform('not-iso', 'dd-mm-yyyy', 'datepicker')).toBe('');
    });

    it('converts picker string to ISO when option is iso8601', () => {
      const result = pipe.transform('15-03-2024', 'dd-mm-yyyy', 'iso8601');
      const expected = new Date(2024, 2, 15, 0, 0, 0, 0).toISOString();
      expect(result).toBe(expected);
      expect(new Date(result).toISOString()).toBe(result);
    });

    it('returns empty string for non-string values when option is iso8601', () => {
      expect(pipe.transform(new Date(), 'dd-mm-yyyy', 'iso8601')).toBe('');
    });

    it('returns empty string for unsupported option', () => {
      expect(pipe.transform('15-03-2024', 'dd-mm-yyyy', 'invalid' as any)).toBe('');
    });
  });
});
