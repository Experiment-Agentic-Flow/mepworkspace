import { DateTimeFormats } from './datetimeformats';
import { FormatParse } from './formatparse';

describe('DateTimeFormats', () => {
  let dtf: DateTimeFormats;

  beforeEach(() => {
    jest.resetAllMocks();
    dtf = new DateTimeFormats();
  });

  describe('wijmo format getters', () => {
    it('should return 12-hour US English formats when locale is en-US', () => {
      jest.spyOn(FormatParse, 'getLocale').mockReturnValue('en-US');

      expect(dtf.localeId.primary).toBe('en');
      expect(dtf.localeId.region).toBe('US');
      expect(dtf.use24HourTime).toBe(false);
      expect(dtf.wijmoDateControlFormatShort).toBe('M/d/yyyy');
      expect(dtf.wijmoDateControlFormat).toBe('M/d/yyyy');
      expect(dtf.wijmoTimeControlFormatShort).toBe('h:mm tt');
      expect(dtf.wijmoTimeControlFormat).toBe('h:mm:ss tt');
      expect(dtf.wijmoDateAndTimeControlFormatShort).toBe('M/d/yyyy h:mm tt');
      expect(dtf.wijmoDateAndTimeControlFormat).toBe('M/d/yyyy h:mm:ss tt');
    });

    it('should return 24-hour Dutch formats when locale is nl', () => {
      jest.spyOn(FormatParse, 'getLocale').mockReturnValue('nl');

      expect(dtf.localeId.primary).toBe('nl');
      expect(dtf.use24HourTime).toBe(true);
      expect(dtf.wijmoDateControlFormatShort).toBe('dd-MM-yyyy');
      expect(dtf.wijmoDateControlFormat).toBe('dd-MM-yyyy');
      expect(dtf.wijmoTimeControlFormatShort).toBe('HH:mm');
      expect(dtf.wijmoTimeControlFormat).toBe('HH:mm:ss');
      expect(dtf.wijmoDateAndTimeControlFormatShort).toBe('dd-MM-yyyy HH:mm');
      expect(dtf.wijmoDateAndTimeControlFormat).toBe('dd-MM-yyyy HH:mm:ss');
    });
  });

  describe('getLocale', () => {
    it('should delegate to FormatParse.getLocale when getLocale is called', () => {
      const localeSpy = jest.spyOn(FormatParse, 'getLocale').mockReturnValue('en-US');

      const result = dtf.getLocale();

      expect(localeSpy).toHaveBeenCalled();
      expect(result).toBe('en-US');
    });
  });
});
